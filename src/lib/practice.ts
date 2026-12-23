/**
 * Practice mode: the AI paper-trades small, on live data, while the app is open, even
 * though no method has proven an edge yet. Its own $10,000 practice account, separate
 * from your paper account and from the auto-learning scorecard. Every trade keeps the
 * reasons it was taken and how it ended, so the report can show what worked and what failed.
 * Paper only: nothing here reaches a broker.
 */
import type { Analysis, AssetClass, Candle } from '../types'
import { pushAudit, type AuditEntry } from './audit'
import { feeFor, fillPrice, type Costs } from './costs'
import { maxAgeSec, staleReason, type DataStamp } from './dataGuard'
import { reviewTrade, type TradeReview } from './review'
import { buildDailyReport, type DailyReport } from './dailyReport'
import { provenRuleBroken } from './playbook'
import { isMidday } from './shadowFilters'

export const PRACTICE_START = 100_000
/**
 * Position size is set by risk, not by a fixed dollar amount (v2.0.8): every trade risks about RISK_PCT of the
 * account if its stop is hit, so a $760 fund and a $10 stock lose a similar amount. Before this each trade
 * bought a flat 2% of the account, and the loss depended on how far the stop happened to sit
 * (SPY -0.47% lost $0.94, COMP -1.84% lost $3.66).
 */
export const RISK_PCT = 0.05
/** Biggest position as a multiple of the old flat size (sizePct), so a very tight stop cannot make a huge position. */
export const MAX_SIZE_MULT = 2.5
/** A stop closer than this % to the price sits inside normal noise and the spread: no entry. */
export const MIN_STOP_PCT = 0.4
/** A day trade that has neither stopped out nor hit target is closed after this many bars. */
export const MAX_BARS = 12
/** Long-term trades get stops and targets this many times wider than the analyst's day plan. */
export const LONG_WIDTH = 2
/** Day trades are closed this long before the market closes, and none open in the last LAST_ENTRY_MS. */
const CLOSE_BUFFER_MS = 5 * 60_000
const LAST_ENTRY_MS = 15 * 60_000
export const MAX_TRADES = 500
export const MAX_EVENTS = 200
/** Daily reports kept in the practice file. */
export const REPORT_DAYS = 30

export type ExitReason = 'target' | 'stop' | 'signal' | 'time' | 'close' | 'hold'
/** Day trades are in and out the same day; long-term trades are held for days. */
export type PracticeKind = 'day' | 'long'

export interface PracticeEntryInfo {
  verdict: Analysis['verdict']
  /** Analyst score, -1..1. */
  score: number
  grade: string | null
  tradeScore: number | null
  regime: string | null
  learner: 'BUY' | 'HOLD' | 'n/a'
  reason: string
  /** Why the stock picker chose this market (missing when it traded the open chart). */
  pick?: PracticePickInfo
  /** The price data behind the decision: feed, real-time/delayed/mock, and age. */
  data?: DataStamp
  /** Oldest data allowed at entry, seconds (for the trade review). */
  dataLimitSec?: number
  /** Approved skills that fed the decision. */
  skills?: string[]
  /** A stock under PENNY_PRICE when bought: smaller size and higher costs, reported apart. */
  penny?: boolean
  /** Recent news sentiment at entry: -1..1 (bullish to bearish). */
  newsSentiment?: number
  /** Shadow filters: what the proposed rules would have said. Recorded only, never blocks (src/lib/shadowFilters.ts). */
  shadow?: import('./shadowFilters').ShadowTag
  /** Real-time price check at entry (Alpaca IEX), record only (src/lib/rtGap.ts). */
  rt?: import('./rtGap').RtTag
}

export interface PracticePickInfo {
  place: number
  of: number
  source: 'watchlist' | 'gainer' | 'active' | 'loser'
  gainPct: number | null
  volVsAvg: number | null
  en: string
  vi: string
}

export interface PracticePosition {
  id: string
  symbol: string
  tf: string
  qty: number
  entry: number
  stop: number
  target: number
  openedAt: number // ms
  barTime: number // chart bar time (s) for the marker
  bars: number
  info: PracticeEntryInfo
  /** Missing on trades saved before v1.2.0: treated as day trades. */
  kind?: PracticeKind
  asset?: AssetClass
  /** Day trades: closed at this time (just before market close). Long-term: closed at this time if still open. */
  closeBy?: number
  /** One entry per market, timeframe and bar: a retried cycle can't buy twice. */
  key?: string
  /** Price when the AI decided; `entry` is the fill after spread and slippage. */
  signal?: number
  /** Costs in force when it opened, and the fee already paid. */
  cost?: Costs
  entryFee?: number
  /** Let winners run (v1.3.3): 1R = entry minus the first stop. At +1R the stop moves to the entry price,
   *  and while the price is above the entry the 12-bar time exit waits. Missing on older trades. */
  run?: { r: number; be?: boolean }
}

/** With the min-price rule on, stocks under this price are never bought. */
export const MIN_STOCK_PRICE = 10
/** Stocks under this price are penny stocks: wider spreads, thinner books, bigger swings. */
export const PENNY_PRICE = 5
/** Penny stocks under this price are never traded (too easy to halt, delist or gap). */
export const PENNY_MIN_PRICE = 1
/** Penny stocks need at least this average dollar volume per 15-minute bar (about $2.6M a day) so fills are realistic. */
export const PENNY_MIN_DOLLAR_VOL = 100_000
/** Penny stocks pay this many times the normal spread and slippage, and trade at this fraction of the normal size. */
export const PENNY_COST_MULT = 5
export const PENNY_SIZE_MULT = 0.5
export const isPenny = (asset: AssetClass | undefined, price: number) => asset === 'stock' && price < PENNY_PRICE

export const kindOf = (p: { kind?: PracticeKind }): PracticeKind => p.kind ?? 'day'

// ---------- market clock (US Eastern) ----------

const ET = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
function etParts(ms: number) {
  const o: Record<string, number> = {}
  for (const p of ET.formatToParts(new Date(ms))) if (p.type !== 'literal') o[p.type] = +p.value
  return o as { year: number; month: number; day: number; hour: number; minute: number; second: number }
}
/** The trading day a time belongs to, in US Eastern time (YYYY-MM-DD). */
export function dayKey(ms: number) {
  const e = etParts(ms)
  return `${e.year}-${String(e.month).padStart(2, '0')}-${String(e.day).padStart(2, '0')}`
}
/** When a day trade opened at `ms` must be out: 4:00 pm ET for stocks, midnight ET for crypto, less a 5 minute buffer. */
export function sessionEnd(asset: AssetClass, ms: number) {
  const e = etParts(ms)
  const offset = Date.UTC(e.year, e.month - 1, e.day, e.hour, e.minute, e.second) - Math.floor(ms / 1000) * 1000
  const end = asset === 'stock' ? Date.UTC(e.year, e.month - 1, e.day, 16, 0) : Date.UTC(e.year, e.month - 1, e.day + 1, 0, 0)
  return end - offset - CLOSE_BUFFER_MS
}

export interface PracticeTrade extends PracticePosition {
  exit: number
  closedAt: number
  exitBarTime: number
  exitReason: ExitReason
  pnl: number
  retPct: number
  /** P&L before fees, spread and slippage, and what those cost. */
  gross?: number
  costPaid?: number
  review?: TradeReview
}

export interface PracticeEvent {
  id: string
  time: number // ms
  kind: 'buy' | 'sell' | 'skip'
  symbol: string
  en: string
  vi: string
  pnl?: number
  trade?: PracticeKind
}

export interface PracticeState {
  v: 1
  realized: number
  peak: number
  open: PracticePosition[]
  trades: PracticeTrade[]
  events: PracticeEvent[]
  /** Equity after each closed trade, for the curve. */
  curve: { t: number; equity: number }[]
  /** Set by the server job (scripts/practice-cycle.ts): when it ran, what it picked, and bars it has seen. */
  server?: PracticeServerInfo
  /** Decision log, newest first. */
  audit?: AuditEntry[]
  /** End-of-day reports by trading day (YYYY-MM-DD), the last REPORT_DAYS kept. */
  reports?: Record<string, DailyReport>
  /** Buy-and-hold yardstick over the same time (the server keeps it up to date). */
  baseline?: Baseline
}

/** What $PRACTICE_START in one fund (SPY), bought when the account started and never sold, would be worth. */
export interface Baseline {
  symbol: string
  /** Price at the bar the account started in. */
  start: number
  startAt: number // ms
  last: number
  lastAt: number // ms
}

/** One row of a stock-picker scan, small enough to save. */
export interface PickRow {
  symbol: string
  source: 'watchlist' | 'gainer' | 'active' | 'loser'
  verdict: Analysis['verdict'] | null
  gainPct: number | null
  volVsAvg: number | null
  tradeScore: number | null
  place: number | null
}

export interface PracticeServerInfo {
  lastRun: number
  lastBars: Record<string, number>
  picks: PickRow[]
  failed: string[]
  /** Last price the server saw for each open position, for the open P&L. */
  prices?: Record<string, number>
}

export const emptyPractice = (): PracticeState => ({ v: 1, realized: 0, peak: PRACTICE_START, open: [], trades: [], events: [], curve: [{ t: Date.now(), equity: PRACTICE_START }] })

export function parsePractice(raw: unknown): PracticeState | null {
  const s = raw as PracticeState | null
  if (!s || s.v !== 1 || !Array.isArray(s.open) || !Array.isArray(s.trades) || !Array.isArray(s.events) || !Array.isArray(s.curve)) return null
  // v2.0.11: the account grew from $10,000 to $100,000. Old saved curve points and peak were on the $10k scale; lift them once.
  // (Idempotent: afterwards they are all above the $50k line, and the drawdown halt stops the account long before it falls that far.)
  const OLD_START = 10_000
  const lift = (x: number) => (x < PRACTICE_START / 2 ? x + (PRACTICE_START - OLD_START) : x)
  return { ...s, peak: lift(s.peak), curve: s.curve.map((c) => ({ ...c, equity: lift(c.equity) })) }
}

export const practiceEquity = (s: PracticeState) => PRACTICE_START + s.realized

/**
 * Moves the buy-and-hold yardstick forward with the latest bars. The start price is the close of the
 * bar the account started in (or the first bar we have, if the account is older than the bars).
 */
export function nextBaseline(prev: Baseline | undefined, symbol: string, bars: Candle[], startAt: number): Baseline | undefined {
  const last = bars[bars.length - 1]
  if (!last) return prev
  let start = prev && prev.symbol === symbol ? { price: prev.start, at: prev.startAt } : null
  if (!start) {
    const before = bars.filter((b) => b.time * 1000 <= startAt)
    const b = before[before.length - 1] ?? bars[0]
    start = { price: b.close, at: Math.max(startAt, b.time * 1000) }
  }
  return { symbol, start: start.price, startAt: start.at, last: last.close, lastAt: last.time * 1000 }
}

/** The scoreboard's numbers: closed and open P&L, and the account against buy-and-hold over the same time. */
export function scoreboardNumbers(s: PracticeState, priceOf: (symbol: string) => number = () => 0) {
  let unrealized = 0
  let priced = 0
  for (const p of s.open) {
    const live = priceOf(p.symbol)
    const price = live > 0 ? live : s.server?.prices?.[p.symbol] ?? 0
    if (price <= 0) continue
    unrealized += (price - p.entry) * p.qty
    priced++
  }
  const total = s.realized + unrealized
  const jarvisPct = (total / PRACTICE_START) * 100
  const b = s.baseline
  const basePct = b && b.start > 0 ? (b.last / b.start - 1) * 100 : null
  return {
    realized: s.realized,
    unrealized,
    open: s.open.length,
    /** Open positions with a price; when fewer than `open`, the open P&L leaves some out. */
    priced,
    total,
    jarvisPct,
    baseline: b ?? null,
    basePct,
    /** Neo minus buy-and-hold, in percentage points; positive means Neo is ahead. */
    edgePct: basePct == null ? null : jarvisPct - basePct,
  }
}
/** Calculate max drawdown from the equity curve: peak-to-trough. */
export function maxDrawdown(s: PracticeState): number {
  if (s.curve.length === 0) return 0
  let peak = s.curve[0]?.equity ?? PRACTICE_START
  let maxDD = 0
  for (const point of s.curve) {
    if (point.equity > peak) peak = point.equity
    const dd = (peak - point.equity) / peak
    if (dd > maxDD) maxDD = dd
  }
  return maxDD
}

/** Calculate expectancy per trade: (winRate * avgWin) - ((1 - winRate) * abs(avgLoss)). */
export function expectancy(rep: ReturnType<typeof practiceReport>): number | null {
  if (rep.winRate === null || rep.avgWin === null || rep.avgLoss === null) return null
  const avgLossAbs = Math.abs(rep.avgLoss)
  return rep.winRate * rep.avgWin - (1 - rep.winRate) * avgLossAbs
}

/** Net P&L of the practice trades closed on this trading day (US Eastern). */
export const todayRealized = (s: PracticeState, day: string) => s.trades.filter((t) => dayKey(t.closedAt) === day).reduce((x, t) => x + t.pnl, 0)

const fmt = (p: number) => (p >= 1000 ? p.toLocaleString('en-US', { maximumFractionDigits: 2 }) : p.toPrecision(5))
const usd = (x: number) => `$${x.toFixed(2)}`
const money = (x: number) => `${x >= 0 ? '+' : '−'}$${Math.abs(x).toFixed(2)}`
let seq = 0
const newId = (now: number) => `${now.toString(36)}${(seq++).toString(36)}`

function pushEvent(s: PracticeState, e: Omit<PracticeEvent, 'id'>) {
  s.events.unshift({ ...e, id: newId(e.time) })
  if (s.events.length > MAX_EVENTS) s.events.length = MAX_EVENTS
}

export interface EntryContext {
  symbol: string
  tf: string
  price: number
  barTime: number
  analysis: Analysis | null
  learner: 'BUY' | 'HOLD' | 'n/a'
  asset: AssetClass
  /** Quick in-and-out trades per day (0 or dayOn false = none). */
  dayOn: boolean
  dayTrades: number
  /** Long-term trades opened per day, held up to holdDays. */
  longOn: boolean
  longTrades: number
  holdDays: number
  pick?: PracticePickInfo
  /** When day trades must be out, if not the market's own close (the server closes all of them with the stock market). */
  dayEnd?: number
  /** % of practice equity per trade. */
  sizePct: number
  gatesOn: boolean
  maxDrawdownPct: number
  maxTradesPerDay: number
  killSwitch: boolean
  now: number
  /** Hard limits (independent of gatesOn): drawdown halt, open positions, total exposure. Default on. */
  hardLimitsOn?: boolean
  maxOpenPositions?: number
  maxExposurePct?: number
  /** Data behind the decision; with dataGuardOn, simulated or stale data blocks the entry. */
  data?: DataStamp
  tfSec?: number
  dataGuardOn?: boolean
  maxDataAgeMin?: number
  /** Fees, spread and slippage, or null/missing for none. */
  costs?: Costs | null
  /** Record the decision in the log (default on). */
  audit?: boolean
  /** Allow stocks under PENNY_PRICE (from $1 up, with enough dollar volume). */
  pennyOn?: boolean
  /** Average dollar volume per bar over recent bars, for the penny-stock liquidity check. */
  dollarVol?: number | null
  /** Lift the per-day trade caps (day trades, and the orders-per-day gate): trade every BUY the rules allow. */
  unlimited?: boolean
  /** Stop new buys for the rest of the day once today's closed trades lost this % of the account (0/missing = off). */
  dayLossLimitPct?: number
  /** Drawdown brake multiplier: 1.0 (normal), 0.5 (-3% to -6%), 0.25 (-6% to -15%), 0 (-15%+). */
  drawdownBrakeMultiplier?: number
  /** Kelly sizing multiplier: conservative 0.25x Kelly based on closed trade history. */
  kellyMultiplier?: number
  skills?: string[]
  /** Neo playbook gate: a buy that breaks a rule proven on past practice trades is skipped. */
  playbookGate?: boolean
  /** Trades that follow a rule needed before it can be proven, and the win-rate margin (0..1). */
  playbookMin?: number
  playbookMargin?: number
  /** News sentiment at entry: -1 (bearish) to +1 (bullish), from recent headlines. Optional; null if not fetched. */
  newsSentiment?: number | null
  /** The entry quality gate's reason to refuse this BUY (liquidity, flat chart, penny or tiny company); see practiceQuality.ts. */
  qualityBlock?: { check: string; en: string; vi: string } | null
  /** Account % risked per trade at the stop (default RISK_PCT) and the biggest position as a multiple of sizePct (default MAX_SIZE_MULT). */
  riskPct?: number
  maxSizeMult?: number
  /** This market's 15m volume vs its average, and where the pick came from (scanner source). */
  volVsAvg?: number | null
  source?: string
  /** Block buys with volume under MIN_VOL_MULT x normal (missing volume passes). */
  volFilter?: boolean
  /** Higher volume floor than MIN_VOL_MULT (e.g. 1.5), applied with volFilter. */
  minVolMult?: number
  /** Skip buys whose planned stop is closer than this % (e.g. 2), on top of MIN_STOP_PCT. */
  minStopPct?: number
  /** Block day trades whose pick came from the watchlist. */
  noWatchlistDay?: boolean
  /** Block day trades opened 11:00-14:59 New York time (ledger: 274 trades, PF about 0.6; 09:00-10:59 ET PF 1.27). */
  noMiddayDay?: boolean
  /** Breakeven stop at +1R and no time exit while in profit. */
  letWinnersRun?: boolean
  /** Never buy a stock under MIN_STOCK_PRICE. */
  minPrice10?: boolean
  /** Halve the size in high volatility. */
  volatilityHalf?: boolean
  /** Halve the size of a setup (kind + scanner source) whose last SETUP_BRAKE_N closed trades have a profit factor under SETUP_BRAKE_PF. */
  setupBrake?: boolean
  /** Size multiplier for long-term trades (0.5 = half size). */
  longSizeMult?: number
}

/** Setup brake: a setup (kind + source) with this many recent closed trades and a profit factor under the limit trades at half size until it recovers. */
export const SETUP_BRAKE_N = 30
export const SETUP_BRAKE_PF = 0.8
export function setupBrakeMult(trades: PracticeTrade[], kind: string, source: string | undefined): number {
  const recent = trades.filter((t) => t.kind === kind && (t.info?.pick?.source ?? 'unknown') === (source ?? 'unknown')).slice(-SETUP_BRAKE_N)
  if (recent.length < SETUP_BRAKE_N) return 1
  let gw = 0
  let gl = 0
  for (const t of recent) t.pnl > 0 ? (gw += t.pnl) : (gl -= t.pnl)
  return gl > 0 && gw / gl < SETUP_BRAKE_PF ? 0.5 : 1
}

/** Buys need at least this much of the market's normal 15m volume when volFilter is on. */
export const MIN_VOL_MULT = 1

/** Called once per closed bar on the open chart: maybe enter, and age or signal-exit open trades. */
export function onBarClose(prev: PracticeState, ctx: EntryContext): PracticeState {
  const s: PracticeState = structuredClone(prev)
  const a = ctx.analysis
  // age open day trades on this market; exit on a SELL call or after MAX_BARS. Long-term trades ride.
  for (const p of [...s.open]) {
    if (p.symbol !== ctx.symbol || p.tf !== ctx.tf || kindOf(p) !== 'day') continue
    p.bars++
    if (a?.verdict === 'SELL') close(s, p, ctx.price, 'signal', ctx.barTime, ctx.now)
    else if (p.bars >= MAX_BARS && !(p.run && ctx.price > p.entry)) close(s, p, ctx.price, 'time', ctx.barTime, ctx.now)
  }
  if (!a || a.verdict !== 'BUY') return s
  // a retried cycle sees the same bar again: never a second entry for it
  const key = `${ctx.symbol}|${ctx.tf}|${ctx.barTime}`
  if (s.open.some((p) => p.key === key) || s.trades.some((t) => t.key === key)) return s
  const passed: string[] = []
  const log = (accepted: boolean, en: string, vi: string, blockedBy?: string) => {
    if (ctx.audit === false) return
    s.audit ??= []
    pushAudit(s.audit, {
      time: ctx.now,
      symbol: ctx.symbol,
      side: 'buy',
      account: 'practice',
      accepted,
      en,
      vi,
      price: ctx.price,
      barTime: ctx.barTime,
      ...(ctx.data ? { data: ctx.data } : {}),
      verdict: a.verdict,
      tradeScore: a.tradeScore?.score ?? null,
      passed: [...passed],
      ...(blockedBy ? { blockedBy } : {}),
      ...(ctx.skills ? { skills: ctx.skills } : {}),
    })
  }

  // which slot this BUY fills: the day's long-term trade first, then the quick day trades
  const today = dayKey(ctx.now)
  const openedToday = (k: PracticeKind) => [...s.trades, ...s.open].filter((t) => kindOf(t) === k && dayKey(t.openedAt) === today).length
  const holding = (k: PracticeKind) => s.open.some((p) => p.symbol === ctx.symbol && kindOf(p) === k)
  const dayEnd = ctx.dayEnd ?? sessionEnd(ctx.asset, ctx.now)
  let kind: PracticeKind
  if (ctx.longOn && openedToday('long') < ctx.longTrades && !holding('long')) kind = 'long'
  else if (ctx.dayOn && (ctx.unlimited || openedToday('day') < ctx.dayTrades) && !holding('day') && ctx.now < dayEnd - LAST_ENTRY_MS) kind = 'day'
  else {
    log(false, `No BUY on ${ctx.symbol}: today's trade slots are used or it is already held`, `Không MUA ${ctx.symbol}: đã dùng hết lượt hôm nay hoặc đang giữ mã này`, 'Slots')
    return s
  }

  const skip = (check: string, why: string, whyVi: string) => {
    pushEvent(s, { time: ctx.now, kind: 'skip', symbol: ctx.symbol, en: `Skipped a BUY on ${ctx.symbol}: ${why}`, vi: `Bỏ qua lệnh MUA ${ctx.symbol}: ${whyVi}` })
    log(false, `Rejected a BUY on ${ctx.symbol}: ${why}`, `Từ chối lệnh MUA ${ctx.symbol}: ${whyVi}`, check)
    return s
  }
  const pass = (check: string) => passed.push(check)
  // the kill switch and the hard limits apply whatever the other gates say; the AI can't change them
  if (ctx.killSwitch) return skip('Kill switch', 'kill switch is on', 'công tắc dừng khẩn cấp đang bật')
  pass('Kill switch')
  if (ctx.qualityBlock) return skip(ctx.qualityBlock.check, ctx.qualityBlock.en, ctx.qualityBlock.vi)
  pass('Quality')
  if (ctx.volFilter) {
    const need = Math.max(MIN_VOL_MULT, ctx.minVolMult ?? 0)
    if (ctx.volVsAvg != null && ctx.volVsAvg < need)
      return skip('Volume', `volume is only ${ctx.volVsAvg.toFixed(2)}x normal (need ${need}x)`, `khối lượng chỉ bằng ${ctx.volVsAvg.toFixed(2)} lần bình thường (cần ${need} lần)`)
    pass('Volume')
  }
  if (ctx.noWatchlistDay && kind === 'day' && ctx.source === 'watchlist')
    return skip('Watchlist day trade', 'day trades from the watchlist are off (they kept losing)', 'lệnh trong ngày từ danh sách theo dõi đang tắt (nhóm này thua nhiều)')
  if (ctx.noMiddayDay && kind === 'day' && ctx.asset === 'stock' && isMidday(ctx.now))
    return skip('Midday', 'day trades between 11:00 and 15:00 New York time are off (the quiet hours kept losing)', 'lệnh trong ngày từ 11:00 đến 15:00 giờ New York đang tắt (giờ yên ắng thua nhiều)')
  if (ctx.minPrice10 && ctx.asset === 'stock' && ctx.price < MIN_STOCK_PRICE)
    return skip('Penny stock', `${fmt(ctx.price)} is under $${MIN_STOCK_PRICE}: cheap stocks slip past their stop`, `${fmt(ctx.price)} dưới $${MIN_STOCK_PRICE}: mã rẻ hay trượt qua cắt lỗ`)
  const penny = isPenny(ctx.asset, ctx.price)
  if (penny) {
    if (!ctx.pennyOn) return skip('Penny stock', `${fmt(ctx.price)} is under $${PENNY_PRICE} and penny stocks are off`, `${fmt(ctx.price)} dưới $${PENNY_PRICE} và cổ phiếu penny đang tắt`)
    if (ctx.price < PENNY_MIN_PRICE) return skip('Penny stock', `under $${PENNY_MIN_PRICE}: too risky even for practice`, `dưới $${PENNY_MIN_PRICE}: quá rủi ro kể cả khi luyện tập`)
    if (!(ctx.dollarVol != null && ctx.dollarVol >= PENNY_MIN_DOLLAR_VOL))
      return skip('Penny stock', `too thinly traded (${ctx.dollarVol == null ? 'no volume data' : `$${Math.round(ctx.dollarVol / 1000)}k`} per bar, need $${PENNY_MIN_DOLLAR_VOL / 1000}k)`, `giao dịch quá ít (${ctx.dollarVol == null ? 'không có dữ liệu khối lượng' : `$${Math.round(ctx.dollarVol / 1000)}k`} mỗi nến, cần $${PENNY_MIN_DOLLAR_VOL / 1000}k)`)
    pass('Penny stock')
  }
  if (ctx.dataGuardOn && ctx.data) {
    const stale = staleReason(ctx.data, ctx.tfSec ?? 0, ctx.maxDataAgeMin ?? 30)
    if (stale) return skip('Data', stale.en, stale.vi)
    pass('Data')
  }
  const eq = practiceEquity(s)
  if (ctx.dayLossLimitPct && ctx.dayLossLimitPct > 0) {
    const lostToday = -todayRealized(s, today)
    const limit = (eq + lostToday) * (ctx.dayLossLimitPct / 100)
    if (lostToday >= limit)
      return skip('Daily loss limit', `lost ${usd(lostToday)} today (limit ${ctx.dayLossLimitPct}% = ${usd(limit)}); no new buys until tomorrow`, `đã lỗ ${usd(lostToday)} hôm nay (giới hạn ${ctx.dayLossLimitPct}% = ${usd(limit)}); không mua thêm đến ngày mai`)
    pass('Daily loss limit')
  }
  const hard = ctx.hardLimitsOn ?? true
  if (hard) {
    if (eq < s.peak * (1 - ctx.maxDrawdownPct / 100)) return skip('Drawdown', `practice account is down ${ctx.maxDrawdownPct}%+ from its peak`, `tài khoản luyện tập giảm hơn ${ctx.maxDrawdownPct}% từ đỉnh`)
    pass('Drawdown')
    if (ctx.maxOpenPositions != null && s.open.length >= ctx.maxOpenPositions)
      return skip('Open positions', `${s.open.length} trades are open (limit ${ctx.maxOpenPositions})`, `đang mở ${s.open.length} lệnh (giới hạn ${ctx.maxOpenPositions})`)
    pass('Open positions')
  }
  const todays = s.trades.filter((t) => dayKey(t.openedAt) === today).length + s.open.length
  if (ctx.gatesOn && !ctx.unlimited && todays >= ctx.maxTradesPerDay) return skip('Trades today', `${ctx.maxTradesPerDay} trades today already`, `đã đủ ${ctx.maxTradesPerDay} lệnh hôm nay`)
  const regime = a.tradeScore?.regime ?? null
  if (ctx.gatesOn && regime === 'extreme') return skip('Volatility', 'price swings are extreme', 'giá dao động quá mạnh')
  if (ctx.gatesOn) pass('Risk gates')
  const dayPlan = a.exitPlan ?? (a.plan ? { stop: a.plan.stop, target: a.plan.target } : null)
  if (!dayPlan || !(dayPlan.stop < ctx.price) || !(dayPlan.target > ctx.price)) return skip('Exit plan', 'no valid stop and target', 'không có cắt lỗ và chốt lời hợp lệ')
  const w = kind === 'long' ? LONG_WIDTH : 1
  const plan = { stop: ctx.price - (ctx.price - dayPlan.stop) * w, target: ctx.price + (dayPlan.target - ctx.price) * w }
  if (!(plan.stop > 0)) return skip('Exit plan', 'no valid stop and target', 'không có cắt lỗ và chốt lời hợp lệ')
  const stopPct = ((ctx.price - plan.stop) / ctx.price) * 100
  if (stopPct < MIN_STOP_PCT) return skip('Stop too tight', `stop is only ${stopPct.toFixed(2)}% away (need ${MIN_STOP_PCT}%): normal noise would hit it`, `cắt lỗ chỉ cách ${stopPct.toFixed(2)}% (cần ${MIN_STOP_PCT}%): dao động bình thường cũng chạm`)
  if (ctx.minStopPct && stopPct < ctx.minStopPct) return skip('Stop too tight', `stop is only ${stopPct.toFixed(2)}% away (need ${ctx.minStopPct}%): live trades with a tighter stop kept losing`, `cắt lỗ chỉ cách ${stopPct.toFixed(2)}% (cần ${ctx.minStopPct}%): lệnh thật có cắt lỗ sát thường thua`)
  pass('Exit plan')

  // small, fixed practice size; halved in high volatility; reduced by drawdown brakes and Kelly sizing
  const volatilityMult = regime === 'high' && ctx.volatilityHalf !== false ? 0.5 : 1
  const brakeMult = ctx.drawdownBrakeMultiplier ?? 1
  const kellyMult = ctx.kellyMultiplier ?? 1
  // size so that hitting the stop loses riskPct of the account, never more than maxSizeMult x the flat size
  const longMult = kind === 'long' ? (ctx.longSizeMult ?? 1) : 1
  const setupMult = ctx.setupBrake ? setupBrakeMult(s.trades, kind, ctx.source) : 1
  const sizeMult = volatilityMult * brakeMult * kellyMult * longMult * setupMult * (penny ? PENNY_SIZE_MULT : 1)
  const capPct = (ctx.sizePct / 100) * (ctx.maxSizeMult ?? MAX_SIZE_MULT)
  const pct = Math.min((ctx.riskPct ?? RISK_PCT) / 100 / (stopPct / 100), capPct) * sizeMult
  const costs = penny && ctx.costs ? { ...ctx.costs, spreadBps: ctx.costs.spreadBps * PENNY_COST_MULT, slippageBps: ctx.costs.slippageBps * PENNY_COST_MULT } : ctx.costs
  const qty = (eq * pct) / ctx.price
  if (!(qty > 0)) return s
  if (hard && ctx.maxExposurePct != null) {
    const exposure = s.open.reduce((x, p) => x + p.qty * p.entry, 0) + qty * ctx.price
    if (exposure > eq * (ctx.maxExposurePct / 100))
      return skip('Exposure', `open trades would hold ${Math.round((exposure / eq) * 100)}% of the account (limit ${ctx.maxExposurePct}%)`, `các lệnh mở sẽ chiếm ${Math.round((exposure / eq) * 100)}% tài khoản (giới hạn ${ctx.maxExposurePct}%)`)
    pass('Exposure')
  }
  const fill = fillPrice(ctx.price, 'buy', costs)
  const entryFee = feeFor(fill * qty, costs)
  const info: PracticeEntryInfo = {
    verdict: a.verdict,
    score: +a.score.toFixed(3),
    grade: a.tradeScore?.grade ?? null,
    tradeScore: a.tradeScore?.score ?? null,
    regime,
    learner: ctx.learner,
    reason: a.headline,
    ...(ctx.pick ? { pick: ctx.pick } : {}),
    ...(ctx.data ? { data: ctx.data, dataLimitSec: maxAgeSec(ctx.tfSec ?? 0, ctx.maxDataAgeMin ?? 30) } : {}),
    ...(ctx.skills ? { skills: ctx.skills } : {}),
    ...(penny ? { penny: true } : {}),
    ...(ctx.newsSentiment != null ? { newsSentiment: +ctx.newsSentiment.toFixed(3) } : {}),
  }
  const closeBy = kind === 'day' ? dayEnd : ctx.now + ctx.holdDays * 86_400_000
  const pos: PracticePosition = {
    id: newId(ctx.now),
    symbol: ctx.symbol,
    tf: ctx.tf,
    qty,
    entry: fill,
    stop: plan.stop,
    target: plan.target,
    openedAt: ctx.now,
    barTime: ctx.barTime,
    bars: 0,
    info,
    kind,
    asset: ctx.asset,
    closeBy,
    key,
    signal: ctx.price,
    ...(costs ? { cost: costs, entryFee } : {}),
    ...(ctx.letWinnersRun && fill > plan.stop ? { run: { r: fill - plan.stop } } : {}),
  }
  if (ctx.playbookGate) {
    const rule = provenRuleBroken(pos, s.trades, { minFollowed: ctx.playbookMin ?? 30, margin: ctx.playbookMargin ?? 0.03 })
    if (rule) return skip('Playbook', `breaks the proven playbook rule "${rule.en.name}"`, `vi phạm quy tắc sổ tay đã chứng minh "${rule.vi.name}"`)
    pass('Playbook')
  }
  s.open.push(pos)
  log(true, `Bought ${+qty.toPrecision(4)} ${ctx.symbol} at ${fmt(fill)} (${kind === 'day' ? 'day trade' : 'long-term'})`, `Mua ${+qty.toPrecision(4)} ${ctx.symbol} giá ${fmt(fill)} (${kind === 'day' ? 'trong ngày' : 'dài hạn'})`)
  const g = info.grade ? `, Trade Score ${info.grade}` : ''
  const label = kind === 'day' ? { en: 'Day trade', vi: 'Lệnh trong ngày' } : { en: `Long-term trade (up to ${ctx.holdDays} days)`, vi: `Lệnh dài hạn (tối đa ${ctx.holdDays} ngày)` }
  pushEvent(s, {
    time: ctx.now,
    kind: 'buy',
    symbol: ctx.symbol,
    trade: kind,
    en: `${label.en}: bought ${+qty.toPrecision(4)} ${ctx.symbol} at ${fmt(fill)} ($${(qty * ctx.price).toFixed(0)}). AI BUY${g}. Stop ${fmt(plan.stop)}, target ${fmt(plan.target)}.${ctx.pick ? ` Picked: ${ctx.pick.en}.` : ''}`,
    vi: `${label.vi}: mua ${+qty.toPrecision(4)} ${ctx.symbol} giá ${fmt(fill)} ($${(qty * ctx.price).toFixed(0)}). AI MUA${g}. Cắt lỗ ${fmt(plan.stop)}, chốt lời ${fmt(plan.target)}.${ctx.pick ? ` Lý do chọn: ${ctx.pick.vi}.` : ''}`,
  })
  return s
}

/** Bars since the last check, oldest first: closes trades whose stop or target the bar's low or high reached,
 *  at the stop or target price (the stop first when one bar reaches both). Returns null when nothing changed. */
export function onBars(prev: PracticeState, symbol: string, bars: Candle[], now: number): PracticeState | null {
  if (!prev.open.some((p) => p.symbol === symbol)) return null
  let s: PracticeState | null = null
  for (const b of bars) {
    const cur: PracticeState = s ?? prev
    const mine = cur.open.filter((p) => p.symbol === symbol && b.time > p.barTime)
    const hits = mine.filter((p) => b.low <= p.stop || b.high >= p.target)
    // inside a bar the order of high and low is unknown: the stop is checked first, then the breakeven move
    const lifts = mine.filter((p) => !hits.includes(p) && reachedOneR(p, b.high))
    if (!hits.length && !lifts.length) continue
    const next: PracticeState = s ?? structuredClone(prev)
    for (const h of hits) {
      const p = next.open.find((x) => x.id === h.id)!
      // a bar that opens below the stop gapped through it: a real stop order fills at that open, not at the stop
      if (b.low <= p.stop) close(next, p, Math.min(b.open, p.stop), 'stop', b.time, now)
      else close(next, p, p.target, 'target', b.time, now)
    }
    for (const l of lifts) toBreakeven(next.open.find((x) => x.id === l.id)!)
    s = next
  }
  return s
}

/** A let-winners-run trade whose price reached entry + 1R and whose stop is still under the entry. */
const reachedOneR = (p: PracticePosition, price: number) => !!p.run && !p.run.be && price >= p.entry + p.run.r && p.stop < p.entry
function toBreakeven(p: PracticePosition) {
  p.stop = p.entry
  p.run = { ...p.run!, be: true }
}

const exitFor = (p: PracticePosition, price: number, now: number): ExitReason | null =>
  price >= p.target ? 'target' : price <= p.stop ? 'stop' : p.closeBy != null && now >= p.closeBy ? (kindOf(p) === 'day' ? 'close' : 'hold') : null

/** Called on every live price and once a minute: closes trades at stop, target, market close (day trades)
 *  or the end of the holding period (long-term). Returns null when nothing changed. */
export function onPrice(prev: PracticeState, symbol: string, price: number, barTime: number, now: number): PracticeState | null {
  const hits = prev.open.filter((p) => p.symbol === symbol && exitFor(p, price, now))
  const lifts = prev.open.filter((p) => p.symbol === symbol && !hits.includes(p) && reachedOneR(p, price))
  if (!hits.length && !lifts.length) return null
  const s: PracticeState = structuredClone(prev)
  for (const h of hits) {
    const p = s.open.find((x) => x.id === h.id)!
    close(s, p, price, exitFor(p, price, now)!, barTime, now)
  }
  for (const l of lifts) toBreakeven(s.open.find((x) => x.id === l.id)!)
  return s
}

const REASON: Record<ExitReason, { en: string; vi: string }> = {
  target: { en: 'hit target', vi: 'chạm chốt lời' },
  stop: { en: 'hit stop', vi: 'chạm cắt lỗ' },
  signal: { en: 'AI turned SELL', vi: 'AI chuyển sang BÁN' },
  time: { en: `no move in ${MAX_BARS} bars`, vi: `không chạy sau ${MAX_BARS} nến` },
  close: { en: 'closed before market close', vi: 'đóng trước giờ đóng cửa' },
  hold: { en: 'holding period ended', vi: 'hết thời gian giữ' },
}

function close(s: PracticeState, p: PracticePosition, mark: number, why: ExitReason, barTime: number, now: number) {
  s.open = s.open.filter((x) => x.id !== p.id)
  // a target is a resting limit order: it fills at its price and pays only the fee
  const price = fillPrice(mark, 'sell', p.cost, why === 'target')
  const fees = (p.entryFee ?? 0) + feeFor(price * p.qty, p.cost)
  const pnl = (price - p.entry) * p.qty - fees
  const gross = (mark - (p.signal ?? p.entry)) * p.qty
  // a breakeven trade keeps its first stop on record so stop width, R and reviews stay comparable
  const stop0 = p.run?.be ? p.entry - p.run.r : p.stop
  const t: PracticeTrade = {
    ...p,
    stop: stop0,
    exit: price,
    closedAt: now,
    exitBarTime: barTime,
    exitReason: why,
    pnl: +pnl.toFixed(2),
    retPct: (pnl / (p.entry * p.qty)) * 100,
    ...(p.cost ? { gross: +gross.toFixed(2), costPaid: +(gross - pnl).toFixed(2) } : {}),
  }
  t.review = reviewTrade({ signal: p.signal ?? p.entry, stop: stop0, target: p.target, tradeScore: p.info.tradeScore, learner: p.info.learner, data: p.info.data, dataLimitSec: p.info.dataLimitSec, pnl: t.pnl })
  s.trades.push(t)
  if (s.trades.length > MAX_TRADES) s.trades.shift()
  s.realized += pnl
  s.peak = Math.max(s.peak, practiceEquity(s))
  s.curve.push({ t: now, equity: +practiceEquity(s).toFixed(2) })
  if (s.curve.length > MAX_TRADES) s.curve.shift()
  if (s.audit)
    pushAudit(s.audit, {
      time: now,
      symbol: p.symbol,
      side: 'sell',
      account: 'practice',
      accepted: true,
      en: `Sold ${p.symbol} at ${fmt(price)}: ${REASON[why].en}, ${money(pnl)}`,
      vi: `Bán ${p.symbol} giá ${fmt(price)}: ${REASON[why].vi}, ${money(pnl)}`,
      price,
      barTime,
    })
  const day = dayKey(now)
  s.reports = { ...s.reports, [day]: buildDailyReport(s, day) }
  const days = Object.keys(s.reports).sort()
  for (const d of days.slice(0, -REPORT_DAYS)) delete s.reports[d]
  pushEvent(s, {
    time: now,
    kind: 'sell',
    symbol: p.symbol,
    pnl: t.pnl,
    trade: kindOf(p),
    en: `${kindOf(p) === 'day' ? 'Day trade' : 'Long-term trade'}: sold ${p.symbol} at ${fmt(price)}: ${REASON[why].en}. ${money(pnl)} (${t.retPct >= 0 ? '+' : ''}${t.retPct.toFixed(2)}%).`,
    vi: `${kindOf(p) === 'day' ? 'Lệnh trong ngày' : 'Lệnh dài hạn'}: bán ${p.symbol} giá ${fmt(price)}: ${REASON[why].vi}. ${money(pnl)} (${t.retPct >= 0 ? '+' : ''}${t.retPct.toFixed(2)}%).`,
  })
}

export const exitReasonLabel = REASON

// ---------- report ----------

export interface GroupRow {
  key: string
  n: number
  winRate: number
  avgPnl: number
}

function groupBy(trades: PracticeTrade[], keyOf: (t: PracticeTrade) => string): GroupRow[] {
  const m = new Map<string, PracticeTrade[]>()
  for (const t of trades) m.set(keyOf(t), [...(m.get(keyOf(t)) ?? []), t])
  return [...m.entries()]
    .map(([key, ts]) => ({ key, n: ts.length, winRate: ts.filter((t) => t.pnl > 0).length / ts.length, avgPnl: ts.reduce((a, t) => a + t.pnl, 0) / ts.length }))
    .sort((a, b) => b.n - a.n)
}

export function practiceReport(s: PracticeState, kind?: PracticeKind) {
  const tr = kind ? s.trades.filter((t) => kindOf(t) === kind) : s.trades
  const wins = tr.filter((t) => t.pnl > 0)
  const losses = tr.filter((t) => t.pnl <= 0)
  const sum = (xs: PracticeTrade[]) => xs.reduce((a, t) => a + t.pnl, 0)
  return {
    n: tr.length,
    winRate: tr.length ? wins.length / tr.length : null,
    pnl: kind ? sum(tr) : s.realized,
    avgWin: wins.length ? sum(wins) / wins.length : null,
    avgLoss: losses.length ? sum(losses) / losses.length : null,
    profitFactor: losses.length && sum(losses) !== 0 ? sum(wins) / Math.abs(sum(losses)) : null,
    byGrade: groupBy(tr, (t) => t.info.grade ?? 'n/a'),
    byKind: groupBy(tr, (t) => kindOf(t)),
    byPenny: groupBy(tr, (t) => (t.info.penny ? 'penny' : 'regular')),
    bySource: groupBy(tr, (t) => t.info.pick?.source ?? 'chart'),
    byExit: groupBy(tr, (t) => t.exitReason),
    byRegime: groupBy(tr, (t) => t.info.regime ?? 'n/a'),
    byLearner: groupBy(tr, (t) => t.info.learner),
    bySymbol: groupBy(tr, (t) => t.symbol),
  }
}

/** Plain-language lessons from groups with at least `minN` trades. Honest when there is too little data. */
export function lessons(s: PracticeState, minN = 5): { en: string; vi: string }[] {
  const r = practiceReport(s)
  const out: { en: string; vi: string }[] = []
  if (r.n < 30)
    out.push({
      en: `Only ${r.n} practice trades so far. Under 30 the numbers below are mostly luck.`,
      vi: `Mới có ${r.n} lệnh luyện tập. Dưới 30 lệnh, các con số dưới đây phần lớn là may rủi.`,
    })
  const pct = (x: number) => `${Math.round(x * 100)}%`
  const best = (rows: GroupRow[]) => rows.filter((g) => g.n >= minN).sort((a, b) => b.winRate - a.winRate)
  const g = best(r.byGrade)
  if (g.length >= 2)
    out.push({
      en: `Trade Score ${g[0].key} trades won ${pct(g[0].winRate)} (${g[0].n}); ${g[g.length - 1].key} won ${pct(g[g.length - 1].winRate)} (${g[g.length - 1].n}).`,
      vi: `Lệnh Điểm Giao dịch ${g[0].key} thắng ${pct(g[0].winRate)} (${g[0].n}); ${g[g.length - 1].key} thắng ${pct(g[g.length - 1].winRate)} (${g[g.length - 1].n}).`,
    })
  const day = r.byKind.find((x) => x.key === 'day')
  const long = r.byKind.find((x) => x.key === 'long')
  if (day && long)
    out.push({
      en: `Day trades won ${pct(day.winRate)} of ${day.n} (avg ${money(day.avgPnl)}); long-term trades won ${pct(long.winRate)} of ${long.n} (avg ${money(long.avgPnl)}).`,
      vi: `Lệnh trong ngày thắng ${pct(day.winRate)} của ${day.n} (TB ${money(day.avgPnl)}); lệnh dài hạn thắng ${pct(long.winRate)} của ${long.n} (TB ${money(long.avgPnl)}).`,
    })
  const stops = r.byExit.find((x) => x.key === 'stop')
  const targets = r.byExit.find((x) => x.key === 'target')
  if (r.n >= minN)
    out.push({
      en: `${stops?.n ?? 0} trades hit the stop and ${targets?.n ?? 0} hit the target${r.n - (stops?.n ?? 0) - (targets?.n ?? 0) ? '; the rest closed on a SELL call, on time, or at market close' : ''}.`,
      vi: `${stops?.n ?? 0} lệnh chạm cắt lỗ và ${targets?.n ?? 0} lệnh chạm chốt lời${r.n - (stops?.n ?? 0) - (targets?.n ?? 0) ? '; còn lại đóng do lệnh BÁN, hết giờ, hoặc trước giờ đóng cửa' : ''}.`,
    })
  const l = best(r.byLearner)
  const agree = l.find((x) => x.key === 'BUY')
  const disagree = l.find((x) => x.key === 'HOLD')
  if (agree && disagree)
    out.push({
      en: `When the learner agreed, trades won ${pct(agree.winRate)} (${agree.n}); when it said HOLD, ${pct(disagree.winRate)} (${disagree.n}).`,
      vi: `Khi bộ học đồng ý, lệnh thắng ${pct(agree.winRate)} (${agree.n}); khi nó nói GIỮ, ${pct(disagree.winRate)} (${disagree.n}).`,
    })
  const v = best(r.byRegime)
  if (v.length >= 2)
    out.push({
      en: `Best in ${v[0].key} volatility (${pct(v[0].winRate)} of ${v[0].n}), worst in ${v[v.length - 1].key} (${pct(v[v.length - 1].winRate)} of ${v[v.length - 1].n}).`,
      vi: `Tốt nhất khi biến động ${v[0].key} (${pct(v[0].winRate)} của ${v[0].n}), kém nhất khi ${v[v.length - 1].key} (${pct(v[v.length - 1].winRate)} của ${v[v.length - 1].n}).`,
    })
  return out
}
