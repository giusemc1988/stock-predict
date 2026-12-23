/**
 * Cloudflare Worker practice cycle: runs on Cron every 5 minutes during market hours.
 * Reads state from KV, runs one scan cycle, writes state back.
 * Paper only: nothing here places an order.
 */
import { buyText, sellText, summaryText } from '../lib/telegramText'
import { signalUrl } from '../lib/signalLink'
import { recordLines, setupKeyOf, setupRecord } from '../lib/setupRecord'
import { buildDailyReport } from '../lib/dailyReport'
import type { Candle } from '../types'
import { INSTRUMENTS } from '../data/instruments'
import { DEFAULT_AI_RULES } from '../lib/aiRules'
import { SKILLS, skillTag } from '../lib/skills'
import { parseState } from '../lib/autoLearn'
import { shadowReport } from '../lib/shadowFilters'
import { kellyMultiplier } from '../lib/kelly'
import { kronosPct5, type KronosForecast } from '../lib/kronosView'
import { leadsReport, parseLeads } from '../lib/shadowLeads'
import type { JournalEntry } from '../lib/journal'
import { dayKey, emptyPractice, kindOf, nextBaseline, parsePractice, PENNY_MIN_PRICE, PENNY_PRICE, sessionEnd, type PracticeState } from '../lib/practice'
import { parseLiveScan, parseScannerFile, SCANNER_URL, TV_SCAN_BODY, TV_SCAN_URL } from '../lib/scannerList'
import { fetchIexSnapshots, rtTag } from '../lib/rtGap'
import { fetchAlpacaNewsDirect, type AlpacaNewsKeys } from '../lib/newsProvider'
import { cryptoMovers, scanCycle, scanMarkets, withOpenMarkets, type Mover, type ScanMarket } from '../lib/practiceScan'

/** Buy-and-hold yardstick for the scoreboard. */
const BASELINE = 'SPY'
const UA = { 'User-Agent': 'Mozilla/5.0 (arc-analyst practice)' }

const yahooTicker = (symbol: string) => (symbol.includes('/') ? `${symbol.split('/')[0]}-USD` : symbol)

export async function yahoo15m(symbol: string, retries = 3, backoffMs = 500): Promise<Candle[]> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooTicker(symbol))}?interval=15m&range=10d`
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(url, { headers: UA })
      if (!res.ok) {
        if (res.status === 429 && attempt < retries - 1) {
          // Rate limited: wait and retry
          await new Promise(r => setTimeout(r, backoffMs * Math.pow(2, attempt)))
          continue
        }
        throw new Error(`Yahoo ${res.status}`)
      }
      const json = (await res.json()) as {
        chart: { result?: { timestamp?: number[]; indicators: { quote: { open: (number | null)[]; high: (number | null)[]; low: (number | null)[]; close: (number | null)[]; volume: (number | null)[] }[] } }[] }
      }
      const r = json.chart.result?.[0]
      const q = r?.indicators.quote[0]
      if (!r?.timestamp || !q) throw new Error('Yahoo: no bars')
      const out: Candle[] = []
      r.timestamp.forEach((t, i) => {
        const [o, h, l, c] = [q.open[i], q.high[i], q.low[i], q.close[i]]
        if (o == null || h == null || l == null || c == null) return
        out.push({ time: t, open: o, high: h, low: l, close: c, volume: q.volume[i] ?? 0 })
      })
      return out
    } catch (e) {
      if (attempt === retries - 1) throw e
      await new Promise(r => setTimeout(r, backoffMs * Math.pow(2, attempt)))
    }
  }
  throw new Error('Yahoo: retries exhausted')
}

async function yahooMovers(top = 10, minPrice = 5): Promise<ScanMarket[]> {
  const plain = (s: string) => /^[A-Z]{1,5}$/.test(s)
  const screen = async (id: string) => {
    const res = await fetch(`https://query1.finance.yahoo.com/v1/finance/screener/predefined/saved?scrIds=${id}&count=${top * 3}`, { headers: UA })
    if (!res.ok) throw new Error(`Yahoo screener ${res.status}`)
    const json = (await res.json()) as { finance: { result?: { quotes?: { symbol: string; regularMarketPrice?: number; quoteType?: string; marketCap?: number }[] }[] } }
    return (json.finance.result?.[0]?.quotes ?? []).filter((q) => q.quoteType === 'EQUITY' && plain(q.symbol))
  }
  const [gainers, actives] = await Promise.all([screen('day_gainers').catch(() => []), screen('most_actives').catch(() => [])])
  const out: ScanMarket[] = []
  for (const q of gainers.filter((g) => (g.regularMarketPrice ?? 0) >= minPrice).slice(0, top)) out.push({ symbol: q.symbol, asset: 'stock', source: 'gainer', marketCap: q.marketCap ?? null })
  for (const q of actives.slice(0, top)) if (!out.some((m) => m.symbol === q.symbol)) out.push({ symbol: q.symbol, asset: 'stock', source: 'active', marketCap: q.marketCap ?? null })
  return out
}

/** The TradingView candidate list (GitHub Actions writes it every 15 minutes); null when missing or stale. */
async function tradingviewMovers(now: number): Promise<Mover[] | null> {
  // live call first (GitHub's scheduler skipped most runs on 2 Nov); the saved file and then Yahoo are the fallbacks
  try {
    const live = await fetch(TV_SCAN_URL, { method: 'POST', headers: { ...UA, 'Content-Type': 'application/json' }, body: JSON.stringify(TV_SCAN_BODY), signal: AbortSignal.timeout(8000) })
    if (live.ok) {
      const m = parseLiveScan(await live.json(), now)
      if (m) return m
    }
  } catch {
    /* fall through to the saved file */
  }
  const res = await fetch(`${SCANNER_URL}?t=${Math.floor(now / 60_000)}`, { headers: UA })
  if (!res.ok) return null
  return parseScannerFile(await res.json(), now)
}

async function coingeckoMovers(top = 8): Promise<Mover[]> {
  const res = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=volume_desc&per_page=100&page=1', { headers: UA })
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`)
  const rows = (await res.json()) as { symbol: string; name: string; total_volume: number | null; price_change_percentage_24h: number | null }[]
  const STABLE = /^(usdt|usdc|dai|fdusd|tusd|usde|usdp|pyusd|busd|usds|usd1|eurc|xaut|paxg)$/
  const all = rows
    .filter((r) => !STABLE.test(r.symbol) && !/wrapped|staked|bridged/i.test(r.name) && (r.total_volume ?? 0) >= 2_000_000 && r.price_change_percentage_24h != null)
    .map((r) => ({ symbol: `${r.symbol.toUpperCase()}/USDT`, change: r.price_change_percentage_24h ?? 0, volume: r.total_volume ?? 0 }))
  const by = (f: (r: (typeof all)[number]) => number) => [...all].sort((a, b) => f(b) - f(a))
  return cryptoMovers({ gainers: by((r) => r.change), volume: by((r) => r.volume) }, top)
}

// why a Telegram send failed this run; shown in cronLast so a missing alert is visible (a failed send never stops the cycle)
let telegramErrors: string[] = []

export async function sendTelegram(text: string, token: string, chatId: string): Promise<boolean> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
    if (!res.ok) {
      console.log(`Telegram send failed: ${res.status}`)
      telegramErrors.push(`HTTP ${res.status}`)
      return false
    }
    return true
  } catch (e) {
    console.log('Telegram error:', e)
    telegramErrors.push(e instanceof Error ? e.message : 'network error')
    return false
  }
}

export interface WorkerEnv {
  PRACTICE: { get(key: string): Promise<string | null>; put(key: string, value: string): Promise<void>; delete(key: string): Promise<void> }
  /** Static site files: the learner journal built by the auto-learn GitHub Action ships as /auto-learning.json. */
  ASSETS?: { fetch: (r: Request) => Promise<Response> }
  /** Hub settings; the shadow L4 lead reads the Alpaca paper data key (`brainkey:alpaca_paper`) from it. */
  SETTINGS?: { get(key: string): Promise<string | null> }
  /** Worker secrets used by /api/news; the cron falls back to them when the hub has no saved paper key. */
  ALPACA_API_KEY_ID?: string
  ALPACA_API_SECRET_KEY?: string
}

/** Alpaca data key for server-side news: the hub's saved paper key first (same one the L4 shadow uses), then Worker secrets. */
export async function newsKeys(env: WorkerEnv): Promise<AlpacaNewsKeys | null> {
  try {
    const raw = await env.SETTINGS?.get('brainkey:alpaca_paper')
    const k = raw ? (JSON.parse(raw) as Partial<AlpacaNewsKeys>) : null
    if (k?.keyId && k.secret) return { keyId: k.keyId, secret: k.secret }
  } catch {
    /* fall through to Worker secrets */
  }
  return env.ALPACA_API_KEY_ID && env.ALPACA_API_SECRET_KEY ? { keyId: env.ALPACA_API_KEY_ID, secret: env.ALPACA_API_SECRET_KEY } : null
}

async function getCachedBars(env: WorkerEnv, key: string): Promise<Candle[] | null> {
  try {
    const cached = await env.PRACTICE.get(key)
    return cached ? JSON.parse(cached) : null
  } catch {
    return null
  }
}

// the cache is only a fallback for a failed Yahoo fetch, so it is rewritten at most once an hour (KV free tier: 1,000 writes a day)
const BARS_CACHE_REFRESH_SEC = 60 * 60 // bar times from Yahoo are in seconds

async function setCachedBars(env: WorkerEnv, key: string, bars: Candle[]): Promise<void> {
  try {
    const old = await getCachedBars(env, key)
    const oldAt = old?.[old.length - 1]?.time
    const newAt = bars[bars.length - 1]?.time
    if (oldAt != null && newAt != null && newAt - oldAt < BARS_CACHE_REFRESH_SEC) return
    await env.PRACTICE.put(key, JSON.stringify(bars))
  } catch {
    // KV write failed, continue without cache
  }
}

export interface TradeAlert {
  id: string
  symbol: string
  side: 'BUY'
  entry: number
  stop: number
  target: number
  qty: number
  reason: string
  openedAt: number
  ruleName?: string
}

/**
 * Calculate rolling win rate from the most recent closed trades.
 * Returns null if insufficient data, otherwise 0-1 (e.g., 0.4 = 40%).
 */
function rollingWinRate(trades: { pnl: number }[], sampleSize = 20): number | null {
  if (trades.length < sampleSize) return null
  const recent = trades.slice(-sampleSize)
  const wins = recent.filter((t) => t.pnl > 0).length
  return wins / recent.length
}

/**
 * Calculate drawdown brake multiplier based on today's total P&L.
 * Returns: 1.0 (normal), 0.5 (-3% to -6%), 0.25 (-6% to -15%), 0 (-15%+).
 */
function drawdownBrakeMultiplier(state: PracticeState, now: number): number {
  const equity = PRACTICE_START + state.realized

  // Calculate today's P&L: realized from closed trades + unrealized from open positions
  const today = new Date(now).toLocaleDateString('en-CA') // YYYY-MM-DD format
  const todayRealized = state.trades.filter((t) => {
    const tradeDay = new Date(t.closedAt).toLocaleDateString('en-CA')
    return tradeDay === today
  }).reduce((sum, t) => sum + t.pnl, 0)

  // Unrealized P&L on open positions (use server prices if available)
  let unrealized = 0
  for (const p of state.open) {
    const price = state.server?.prices?.[p.symbol] ?? p.entry
    unrealized += (price - p.entry) * p.qty
  }

  const todayPnl = todayRealized + unrealized
  const todayReturnPct = (todayPnl / equity) * 100

  // Apply drawdown brakes
  if (todayReturnPct <= -15) return 0     // Stop trading
  if (todayReturnPct <= -6) return 0.25   // Quarter size
  if (todayReturnPct <= -3) return 0.5    // Half size
  return 1                                 // Normal size
}

const PRACTICE_START = 10_000
/** Summary goes out on the first run at least this long after the stock session ends (15:55 ET), so every day trade is closed. */
const SUMMARY_DELAY_MS = 10 * 60_000

async function sendDailySummary(env: WorkerEnv, s: PracticeState, now: number, cfg: { token: string; chatId: string }, learning: string, brakes: string) {
  if (now < sessionEnd('stock', now) + SUMMARY_DELAY_MS) return
  const day = dayKey(now)
  if ((await env.PRACTICE.get('telegramSummaryDay').catch(() => null)) === day) return
  const report = buildDailyReport(s, day)
  // market holiday: nothing traded, nothing to say (mark the day so it is not rebuilt every 5 minutes)
  if (!report.trades && !report.opened) {
    await env.PRACTICE.put('telegramSummaryDay', day)
    return
  }
  const trades = s.trades.filter((t) => dayKey(t.closedAt) === day)
  // the shadow leads finish over several ticks after this one, so these lines are as of their last finished day (read only)
  let shadowLeads: string[] | undefined
  if (DEFAULT_AI_RULES.shadowLeads)
    try {
      const l = parseLeads(JSON.parse((await env.PRACTICE.get('shadow:leads')) ?? 'null'))
      if (l) shadowLeads = leadsReport(l).vi
    } catch {
      /* no shadow lines */
    }
  // marked only after Telegram accepted it, so a failed send is retried on the next run (before, the day was marked first and a failure lost the summary for good)
  const sent = await sendTelegram(summaryText({ day, report, trades, equity: PRACTICE_START + s.realized, totalRetPct: (s.realized / PRACTICE_START) * 100, learning, brakes, shadow: shadowReport(s.trades).vi, shadowKronos: shadowReport(s.trades).kronosVi, shadowLeads }), cfg.token, cfg.chatId)
  if (sent) await env.PRACTICE.put('telegramSummaryDay', day)
}

/**
 * The saved account. Starts a new one only on a true first run. A failed read, a broken value or a missing `state` on a
 * server that has already run stops the cycle instead: starting fresh there would overwrite the whole trade history.
 */
export async function loadState(env: WorkerEnv): Promise<PracticeState> {
  const stored = await env.PRACTICE.get('state')
  if (stored) {
    const s = parsePractice(JSON.parse(stored))
    if (!s) throw new Error('practice state is not readable: stopped so the history is not overwritten')
    return s
  }
  if (await env.PRACTICE.get('cronLast')) throw new Error('practice state is missing but the server has run before: stopped so a new account does not replace it')
  return emptyPractice()
}

export async function practiceCycle(env: WorkerEnv): Promise<{ state: PracticeState; message: string; alerts?: TradeAlert[] }> {
  telegramErrors = []

  const prev = await loadState(env)

  let journal: JournalEntry[] = []
  try {
    const stored = await env.PRACTICE.get('journal')
    if (stored) journal = parseState(JSON.parse(stored))?.journal ?? []
  } catch {
    /* no learner yet */
  }
  // Nothing writes a KV journal, so the server learner never had data (audit 2026-11-01). Use the
  // journal the auto-learn Action publishes with the site. Read-only, no KV write.
  if (!journal.length && env.ASSETS) {
    try {
      const res = await env.ASSETS.fetch(new Request('https://assets.local/auto-learning.json'))
      if (res.ok) journal = parseState(await res.json())?.journal ?? []
    } catch {
      /* no published journal */
    }
  }

  // Kronos's 5-day forecasts ship with the site as /kronos-shadow.json: read-only, only tags buys ("Kronos objects")
  let kronosPct: Record<string, number> = {}
  if (env.ASSETS) {
    try {
      const res = await env.ASSETS.fetch(new Request('https://assets.local/kronos-shadow.json'))
      if (res.ok) kronosPct = kronosPct5(((await res.json()) as { forecasts?: KronosForecast[] }).forecasts ?? [])
    } catch {
      /* no Kronos file: buys are tagged n/a */
    }
  }

  // the nightly Leaders top 100 (public/leaders.json): their buys get the day's slots first
  let leaders: string[] = []
  if (env.ASSETS) {
    try {
      const res = await env.ASSETS.fetch(new Request('https://assets.local/leaders.json'))
      if (res.ok) leaders = ((await res.json()) as { leaders?: { symbol: string }[] }).leaders?.map((l) => l.symbol) ?? []
    } catch {
      /* no Leaders file: pick order stays as it is */
    }
  }

  const rules = DEFAULT_AI_RULES
  const now = Date.now()
  const markets: ScanMarket[] = scanMarkets(
    INSTRUMENTS,
    rules.practiceMovers ? (await tradingviewMovers(now).catch(() => null)) ?? (await yahooMovers(10, rules.practicePenny ? PENNY_MIN_PRICE : PENNY_PRICE).catch(() => [])).map((m) => ({ symbol: m.symbol, source: m.source as Mover['source'], marketCap: m.marketCap ?? null })) : [],
    rules.practiceCryptoMovers ? await coingeckoMovers().catch(() => []) : [],
  )

  // the buy-and-hold yardstick for the scoreboard: fetch with retry + caching
  let spy: Candle[] = []
  try {
    spy = await yahoo15m(BASELINE)
    // Cache successful fetch for fallback
    await setCachedBars(env, `spy_bars_${BASELINE}`, spy)
  } catch (e) {
    console.log(`Yahoo SPY fetch failed, trying cache: ${e}`)
    // Use cached bars if fresh fetch failed
    const cached = await getCachedBars(env, `spy_bars_${BASELINE}`)
    spy = cached ?? []
  }

  // Pause learning if rolling win rate falls below 40% (unproven edge)
  const wr = rollingWinRate(prev.trades)
  const pauseLearning = wr != null && wr < 0.4

  // Drawdown brakes: reduce position size based on daily loss
  const brakeMult = drawdownBrakeMultiplier(prev, now)

  // Kelly sizing (src/lib/kelly.ts): half size while the last 100 trades show no edge
  const kellyMult = kellyMultiplier(prev.trades)

  // Daily Telegram summary goes out BEFORE the scan. A cron run may make only 50 subrequests (Workers free plan) and the scan
  // (Yahoo bars + one Alpaca news call per stock, added in 2.0.48) used all 50 after the close, so the summary's own send
  // failed silently on 1 and 2 Dec. By now every trade of the day is closed (the run before this one forced the exits),
  // so the state loaded above is complete.
  let telegramConfig: { token: string; chatId: string } | null = null
  try {
    const stored = await env.PRACTICE.get('telegramConfig')
    if (stored) telegramConfig = JSON.parse(stored)
  } catch {
    /* no telegram config */
  }
  if (telegramConfig?.token && telegramConfig?.chatId) {
    const learning = pauseLearning ? `tạm dừng (WR ${Math.round(wr! * 100)}%)` : wr != null ? `đang chạy (WR ${Math.round(wr * 100)}%)` : 'chưa đủ dữ liệu'
    const brakes = brakeMult === 1 ? 'bình thường' : brakeMult === 0.5 ? 'giảm 1/2 (-3%)' : brakeMult === 0.25 ? 'giảm 3/4 (-6%)' : 'DỪNG (-15%)'
    await sendDailySummary(env, prev, now, telegramConfig, learning, brakes)
  }

  const nk = await newsKeys(env)
  const r = await scanCycle({
    markets: withOpenMarkets(markets, prev),
    fetchBars: (m) => yahoo15m(m.symbol),
    fetchNews: async (sym) => (nk ? fetchAlpacaNewsDirect(sym, nk) : []),
    rules,
    journal,
    killSwitch: false,
    maxTradesPerDay: rules.maxTradesPerDay,
    lastBars: prev.server?.lastBars ?? {},
    now,
    dayEnd: sessionEnd('stock', now),
    sourceFor: () => 'Yahoo Finance',
    skills: SKILLS.map(skillTag),
    pauseLearning,
    drawdownBrakeMultiplier: brakeMult,
    kellyMultiplier: kellyMult,
    kronosPct,
    leaders,
  })

  if (Object.keys(r.prices).length === 0) {
    return { state: prev, message: `No market data (${r.failed.join(', ')})` }
  }

  const next = r.apply(prev)
  const prices: Record<string, number> = {}
  for (const p of next.open) if (r.prices[p.symbol] > 0) prices[p.symbol] = r.prices[p.symbol]
  next.server = { lastRun: now, lastBars: r.lastBars, picks: r.picks, failed: r.failed, prices }
  next.baseline = nextBaseline(prev.baseline, BASELINE, spy, prev.curve[0]?.t ?? now)

  const top = r.candidates.filter((c) => c.place != null).slice(0, 3).map((c) => `${c.place}. ${c.symbol}`)

  // Find new trades by comparing open positions before and after
  const prevSymbols = new Set(prev.open.map((p) => p.id))
  const newTrades = next.open.filter((p) => !prevSymbols.has(p.id))

  // record only: one real-time (IEX) price check for the stocks just bought, to measure how late the 15-minute Yahoo data is.
  // A single subrequest, and only on runs that open a stock (the run is capped at 50).
  const rtStocks = newTrades.filter((p) => !p.symbol.includes('/'))
  if (nk && rtStocks.length) {
    const snaps = await fetchIexSnapshots(rtStocks.map((p) => p.symbol), nk)
    for (const p of rtStocks) {
      const lastBar = r.lastBars[p.symbol]
      const tag = rtTag(p.entry, snaps[p.symbol], now, typeof lastBar === 'number' ? (lastBar + 900) * 1000 : null)
      if (tag) p.info = { ...(p.info ?? {}), rt: tag } as typeof p.info
    }
  }
  const alerts: TradeAlert[] = newTrades.map((trade) => ({
    id: trade.id,
    symbol: trade.symbol,
    qty: trade.qty,
    side: 'BUY' as const,
    entry: trade.entry,
    stop: trade.stop,
    target: trade.target,
    reason: trade.info?.reason ?? 'AI signal',
    openedAt: trade.openedAt,
    ruleName: trade.info?.pick?.en ?? undefined,
  }))

  // Send Telegram alerts if configured (telegramConfig is read before the scan, see the daily summary above)
  if (telegramConfig?.token && telegramConfig?.chatId) {
    for (const p of newTrades) {
      // the setup's real record (closed paper trades of the same kind, source and asset), shown so the signal can be judged
      const key = setupKeyOf(p)
      const rec = rules.telegramSetupRecord ? setupRecord(next.trades, key) : null
      await sendTelegram(
        buyText({ symbol: p.symbol, qty: p.qty, entry: p.entry, stop: p.stop, target: p.target, reason: p.info?.pick?.vi ?? p.info?.reason ?? 'AI signal', at: p.openedAt, kind: kindOf(p), record: rec ? recordLines(key, rec) : undefined, strong: rec?.grade === 'strong', chart: rules.telegramChartLink ? signalUrl({ symbol: p.symbol, tf: p.tf, entry: p.entry, stop: p.stop, target: p.target, at: p.barTime, kind: kindOf(p), record: rec ? { n: rec.n, winRate: rec.winRate, pf: rec.pf, grade: rec.grade } : undefined }) : undefined }),
        telegramConfig.token,
        telegramConfig.chatId,
      )
    }
    const seenClosed = new Set(prev.trades.map((t) => t.id))
    for (const t of next.trades.filter((x) => !seenClosed.has(x.id))) await sendTelegram(sellText({ symbol: t.symbol, qty: t.qty, entry: t.entry, exit: t.exit, pnl: t.pnl, retPct: t.retPct, reason: t.exitReason, at: t.closedAt, chart: rules.telegramChartLink ? signalUrl({ symbol: t.symbol, tf: t.tf, entry: t.entry, stop: t.run?.be ? t.entry - t.run.r : t.stop, target: t.target, at: t.barTime, exit: t.exit, exitAt: t.exitBarTime, exitReason: t.exitReason, kind: kindOf(t) }) : undefined }), telegramConfig.token, telegramConfig.chatId)
  }

  // written every run (about 108 KV writes a day; the free tier allows 1,000, so keep per-run writes to this and cronLast) so the last scan time, open P&L and the yardstick stay fresh
  await env.PRACTICE.put('state', JSON.stringify(next))

  // Save alerts to KV if there are any
  if (alerts.length > 0) {
    try {
      const existing = await env.PRACTICE.get('alerts')
      const allAlerts = existing ? JSON.parse(existing) : []
      const merged = [...allAlerts, ...alerts]
      // Keep only recent alerts (last 50)
      await env.PRACTICE.put('alerts', JSON.stringify(merged.slice(-50)))
    } catch {
      // If alerts storage fails, still continue
      console.log('Alert storage failed, continuing anyway')
    }
  }

  const learningStatus = pauseLearning ? `PAUSED (WR ${(wr! * 100).toFixed(0)}% < 40%)` : wr != null ? `active (WR ${(wr * 100).toFixed(0)}%)` : 'n/a'
  const brakeStatus = brakeMult === 1 ? 'normal' : brakeMult === 0.5 ? 'HALF (-3%)' : brakeMult === 0.25 ? 'QUARTER (-6%)' : 'STOPPED (-15%)'
  const kellyStatus = kellyMult < 1 ? `size x${kellyMult.toFixed(2)} (Kelly)` : 'Kelly n/a'
  const msg = `scanned ${r.candidates.length} markets (${r.failed.length} failed); best: ${top.join(', ') || 'none'}; open ${next.open.length}, closed ${next.trades.length}, realized ${next.realized.toFixed(2)}; learning ${learningStatus}; brakes ${brakeStatus}; sizing ${kellyStatus}; news ${nk ? `${r.news?.found ?? 0}/${r.news?.checked ?? 0}` : 'no key'}`
  const tg = telegramErrors.length ? `; Telegram failed ${telegramErrors.length}x (${[...new Set(telegramErrors)].join(', ')})` : ''
  return { state: next, message: msg + tg, alerts }
}
