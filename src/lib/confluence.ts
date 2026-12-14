/**
 * Atlas confluence screener (v2.0.52), SHADOW ONLY: scores every liquid US stock on daily bars by how many independent
 * "winning chart" factors line up at the close, so a later step can buy the next open. Nothing here places an order or
 * changes the live practice bot; the nightly job only writes labels (public/confluence.json) and grades them later.
 *
 * Why daily bars: the live bot loses mostly to latency (Yahoo 15m bars ~15 min late, stop trades won 0%). A setup
 * decided at the close and entered at the next open does not care about a 15-minute delay.
 *
 * The 8 factors (each true/false at the close of day i, using only data up to day i). Thresholds were fixed from public
 * descriptions of the methods (Minervini trend template, O'Neil base breakout, Jegadeesh-Titman / George-Hwang
 * momentum and 52-week-high papers) BEFORE the backtest; they were not tuned on it.
 *   trend     close > SMA50 > SMA150 > SMA200 and SMA200 higher than 20 days ago
 *   rs        relative strength percentile >= 80 in the liquid universe (RS = .4*3M + .2*6M + .2*1Y + .2*1M, as leaders.ts)
 *   breakout  close above the highest high of the previous 20 days
 *   volume    volume >= 1.5x its 50-day average on an up day
 *   tight     volatility contraction before today: ATR10 / ATR50 (both ending yesterday) <= 0.75
 *   catalyst  PROXY (no free point-in-time earnings history): in the last 10 days a gap up >= 3% on >= 2x volume that
 *             closed above the prior close
 *   regime    SPY above its SMA50 and SMA200
 *   nearHigh  close within 10% of the 52-week high
 * Liquidity is a gate, not a factor (Atlas's own entry filters): price >= $5 and 20-day average $ volume >= $26M.
 */

export const FACTORS = ['trend', 'rs', 'breakout', 'volume', 'tight', 'catalyst', 'regime', 'nearHigh'] as const
export type Factor = (typeof FACTORS)[number]
export type Factors = Record<Factor, boolean>

export const CFG = {
  minPrice: 5,
  minDollarVol: 26e6,
  rsMin: 80,
  breakoutDays: 20,
  volMult: 1.5,
  tightMax: 0.75,
  gapMin: 0.03,
  gapVolMult: 2,
  catalystDays: 10,
  nearHigh: 0.9,
  /** Bars needed before a day can be scored (SMA200 20 days back, 1-year return). */
  minBars: 260,
  /** Round-trip cost used in every return (0.1% a side: fee + spread + slippage, a bit worse than Atlas's 7 bps). */
  costPct: 0.2,
  /** Trade rule used for win rate / profit factor: stop 2 x ATR14 under entry, exit on a close under SMA20, max 30 days. */
  stopAtr: 2,
  maxHold: 30,
}

/** Daily bars of one symbol on a shared calendar; NaN where the symbol has no bar. */
export interface Series {
  o: Float64Array
  h: Float64Array
  l: Float64Array
  c: Float64Array
  v: Float64Array
}

export interface Ind {
  sma20: Float64Array
  sma50: Float64Array
  sma150: Float64Array
  sma200: Float64Array
  atr10: Float64Array
  atr14: Float64Array
  atr50: Float64Array
  avgVol50: Float64Array
  adv20: Float64Array
  /** Bars seen so far (index of the bar within this symbol's own history). */
  age: Int32Array
}

const ok = (x: number) => Number.isFinite(x)

/** Simple moving average over the last n values; NaN unless all n are present. */
export function rolling(x: Float64Array, n: number): Float64Array {
  const out = new Float64Array(x.length).fill(NaN)
  let sum = 0
  let good = 0
  for (let i = 0; i < x.length; i++) {
    if (ok(x[i])) {
      sum += x[i]
      good++
    }
    if (i >= n) {
      const y = x[i - n]
      if (ok(y)) {
        sum -= y
        good--
      }
    }
    if (i >= n - 1 && good === n) out[i] = sum / n
  }
  return out
}

export function prepare(s: Series): Ind {
  const len = s.c.length
  const tr = new Float64Array(len).fill(NaN)
  const dv = new Float64Array(len).fill(NaN)
  const age = new Int32Array(len).fill(-1)
  let seen = 0
  for (let i = 0; i < len; i++) {
    if (!ok(s.c[i])) continue
    age[i] = seen++
    dv[i] = s.c[i] * s.v[i]
    const pc = i > 0 ? s.c[i - 1] : NaN
    tr[i] = ok(pc) ? Math.max(s.h[i] - s.l[i], Math.abs(s.h[i] - pc), Math.abs(s.l[i] - pc)) : s.h[i] - s.l[i]
  }
  return {
    sma20: rolling(s.c, 20),
    sma50: rolling(s.c, 50),
    sma150: rolling(s.c, 150),
    sma200: rolling(s.c, 200),
    atr10: rolling(tr, 10),
    atr14: rolling(tr, 14),
    atr50: rolling(tr, 50),
    avgVol50: rolling(s.v, 50),
    adv20: rolling(dv, 20),
    age,
  }
}

const maxOf = (x: Float64Array, from: number, to: number) => {
  let m = -Infinity
  for (let k = Math.max(0, from); k <= to; k++) if (ok(x[k]) && x[k] > m) m = x[k]
  return m
}
const ret = (c: Float64Array, i: number, n: number) => (i - n >= 0 && ok(c[i - n]) && c[i - n] > 0 ? (100 * (c[i] - c[i - n])) / c[i - n] : NaN)

/** Raw relative-strength score (same weights as leaders.ts rsScore), NaN when the history is too short. */
export function rsRaw(s: Series, i: number): number {
  const r21 = ret(s.c, i, 21)
  const r63 = ret(s.c, i, 63)
  const r126 = ret(s.c, i, 126)
  const r252 = ret(s.c, i, 252)
  if (![r21, r63, r126, r252].every(ok)) return NaN
  return 0.4 * r63 + 0.2 * r126 + 0.2 * r252 + 0.2 * r21
}

/** Atlas's entry filters at day i (price and dollar volume as they were then, not today). */
export function liquid(s: Series, ind: Ind, i: number): boolean {
  return ok(s.c[i]) && s.c[i] >= CFG.minPrice && ok(ind.adv20[i]) && ind.adv20[i] >= CFG.minDollarVol
}

/** SPY above its 50 and 200-day averages at day i. */
export function regimeOk(spy: Series, spyInd: Ind, i: number): boolean {
  return ok(spy.c[i]) && spy.c[i] > spyInd.sma50[i] && spy.c[i] > spyInd.sma200[i]
}

/**
 * The 8 factors at the close of day i, or null when the day cannot be scored (no bar, too little history, not liquid).
 * rsPct is the RS percentile 0-100 of this symbol among liquid names that day (NaN when unknown).
 */
export function factorsAt(s: Series, ind: Ind, i: number, rsPct: number, regime: boolean): Factors | null {
  if (i < 1 || ind.age[i] < CFG.minBars || !liquid(s, ind, i) || !ok(s.c[i - 1])) return null
  const c = s.c[i]
  const trend =
    c > ind.sma50[i] && ind.sma50[i] > ind.sma150[i] && ind.sma150[i] > ind.sma200[i] && i >= 20 && ind.sma200[i] > ind.sma200[i - 20]
  const breakout = c > maxOf(s.h, i - CFG.breakoutDays, i - 1)
  const volume = ok(ind.avgVol50[i - 1]) && s.v[i] >= CFG.volMult * ind.avgVol50[i - 1] && c > s.c[i - 1]
  const tight = ok(ind.atr10[i - 1]) && ok(ind.atr50[i - 1]) && ind.atr50[i - 1] > 0 && ind.atr10[i - 1] / ind.atr50[i - 1] <= CFG.tightMax
  let catalyst = false
  for (let j = Math.max(1, i - CFG.catalystDays + 1); j <= i && !catalyst; j++) {
    const pc = s.c[j - 1]
    const av = ind.avgVol50[j - 1]
    catalyst = ok(pc) && ok(av) && ok(s.o[j]) && s.o[j] >= pc * (1 + CFG.gapMin) && s.v[j] >= CFG.gapVolMult * av && s.c[j] > pc
  }
  const nearHigh = c >= CFG.nearHigh * maxOf(s.h, i - 251, i)
  return { trend, rs: ok(rsPct) && rsPct >= CFG.rsMin, breakout, volume, tight, catalyst, regime, nearHigh }
}

export const countOf = (f: Factors) => FACTORS.reduce((n, k) => n + (f[k] ? 1 : 0), 0)

/** Percentile 0-100 of each value among the finite values (NaN stays NaN; ties share the lower rank). */
export function percentileRanks(xs: number[]): number[] {
  const sorted = xs.filter(ok).sort((a, b) => a - b)
  const n = sorted.length
  return xs.map((x) => {
    if (!ok(x)) return NaN
    let lo = 0
    let hi = n
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (sorted[mid] < x) lo = mid + 1
      else hi = mid
    }
    return n > 1 ? (100 * lo) / (n - 1) : 100
  })
}

/** Buy the next open, sell the close h days after the signal; % after cost. Null when a bar is missing. */
export function forwardRet(s: Series, i: number, h: number): number | null {
  const e = s.o[i + 1]
  const x = s.c[i + h]
  if (!ok(e) || !ok(x) || e <= 0) return null
  return (100 * (x - e)) / e - CFG.costPct
}

export interface TradeResult {
  retPct: number
  /** Result in units of the planned risk (entry to stop). */
  r: number
  days: number
  reason: 'stop' | 'trail' | 'time' | 'data'
}

/**
 * The trade rule used for win rate and profit factor: buy the next open, stop 2 x ATR14 under it (a gap under the stop
 * fills at the open), exit at the first close under SMA20, or after 30 days. A day that touches the stop is a stop.
 */
export function tradeRule(s: Series, ind: Ind, i: number): TradeResult | null {
  const e = s.o[i + 1]
  const atr = ind.atr14[i]
  if (!ok(e) || e <= 0 || !ok(atr) || atr <= 0) return null
  const stop = e - CFG.stopAtr * atr
  const riskPct = (100 * (e - stop)) / e
  const done = (px: number, days: number, reason: TradeResult['reason']): TradeResult => {
    const retPct = (100 * (px - e)) / e - CFG.costPct
    return { retPct, r: retPct / riskPct, days, reason }
  }
  let last = e
  for (let d = 1; d <= CFG.maxHold; d++) {
    const j = i + d
    if (j >= s.c.length || !ok(s.c[j])) return d > 1 ? done(last, d - 1, 'data') : null
    if (d > 1 && s.o[j] <= stop) return done(s.o[j], d, 'stop')
    if (s.l[j] <= stop) return done(stop, d, 'stop')
    if (ok(ind.sma20[j]) && s.c[j] < ind.sma20[j]) return done(s.c[j], d, 'trail')
    last = s.c[j]
  }
  return done(last, CFG.maxHold, 'time')
}

/** Build a Series from bars sorted by time, placed on a calendar of day keys (YYYY-MM-DD). */
export function onCalendar(
  days: string[],
  bars: { day: string; o: number; h: number; l: number; c: number; v: number }[],
): Series {
  const n = days.length
  const at = new Map(days.map((d, k) => [d, k]))
  const mk = () => new Float64Array(n).fill(NaN)
  const s: Series = { o: mk(), h: mk(), l: mk(), c: mk(), v: mk() }
  for (const b of bars) {
    const k = at.get(b.day)
    if (k === undefined || !(b.c > 0)) continue
    s.o[k] = b.o > 0 ? b.o : b.c
    s.h[k] = b.h
    s.l[k] = b.l
    s.c[k] = b.c
    s.v[k] = b.v ?? 0
  }
  return s
}

// ---------- statistics ----------

/** Mean and Newey-West t-stat of a time series (overlapping holds make neighbouring days correlated). */
export function neweyWest(xs: number[], lags: number): { mean: number; t: number; n: number } {
  const n = xs.length
  if (n < 3) return { mean: n ? xs.reduce((a, b) => a + b, 0) / n : 0, t: 0, n }
  const m = xs.reduce((a, b) => a + b, 0) / n
  const d = xs.map((x) => x - m)
  let s = d.reduce((a, b) => a + b * b, 0) / n
  for (let L = 1; L <= Math.min(lags, n - 1); L++) {
    let g = 0
    for (let k = L; k < n; k++) g += d[k] * d[k - L]
    s += 2 * (1 - L / (lags + 1)) * (g / n)
  }
  const se = Math.sqrt(Math.max(s, 0) / n)
  return { mean: m, t: se > 0 ? m / se : 0, n }
}

export interface TradeStats {
  n: number
  winRate: number
  profitFactor: number
  /** Average % per trade after cost. */
  expectancy: number
  avgR: number
  avgDays: number
}

export function tradeStats(ts: { retPct: number; r: number; days: number }[]): TradeStats {
  const n = ts.length
  if (!n) return { n: 0, winRate: 0, profitFactor: 0, expectancy: 0, avgR: 0, avgDays: 0 }
  let win = 0
  let pos = 0
  let neg = 0
  let sum = 0
  let sr = 0
  let sd = 0
  for (const t of ts) {
    if (t.retPct > 0) {
      win++
      pos += t.retPct
    } else neg -= t.retPct
    sum += t.retPct
    sr += t.r
    sd += t.days
  }
  const r2 = (x: number) => Math.round(x * 100) / 100
  return { n, winRate: r2((100 * win) / n), profitFactor: neg > 0 ? r2(pos / neg) : pos > 0 ? 99 : 0, expectancy: r2(sum / n), avgR: r2(sr / n), avgDays: r2(sd / n) }
}

// ---------- nightly shadow report (public/confluence.json) ----------

export const REPORT = {
  /** A name goes on tonight's list with at least this many factors. */
  listMin: 5,
  listTop: 40,
  /** Trading days of lists kept for grading. */
  keepDays: 90,
  /** Atlas trades opened on or after this day are the forward (out-of-sample) test; earlier ones were seen while building. */
  forwardFrom: '2026-12-15',
  /** The ledger split that looked good in-sample (count >= 4 at the prior close), checked again forward. */
  ledgerSplit: 4,
}

export interface Pick {
  symbol: string
  n: number
  factors: Factor[]
  close: number
  /** Stop the trade rule would use: 2 x ATR14 under tonight's close. */
  stop: number
  rs: number
  /** Graded later: % after cost, next open to the close 10 / 21 trading days on, and the same minus SPY. */
  r10?: number
  x10?: number
  r21?: number
  x21?: number
}
export interface ListDay {
  day: string
  /** How many liquid names were scored, and how many had each factor count 0..8. */
  scored: number
  counts: number[]
  picks: Pick[]
}
export interface LedgerRow {
  id: string
  symbol: string
  day: string
  /** Factor count at the close before the trade day; -1 when the name could not be scored (new or illiquid). */
  n: number
  factors: Factor[]
  retPct: number
  forward: boolean
}
export interface ConfluenceReport {
  generated: string
  asOf: string | null
  shadowOnly: true
  regime: boolean
  today: ListDay | null
  history: ListDay[]
  graded: { h10: TradeStats & { avgVsSpy: number }; h21: TradeStats & { avgVsSpy: number } }
  ledger: { rows: LedgerRow[]; forward: { hi: TradeStats; lo: TradeStats }; inSample: { hi: TradeStats; lo: TradeStats } }
  /** Round 2 shadow setup: tonight's pullback signals, past ones with results, and their score. */
  pullback?: { today: PullbackPick[]; history: PullbackPick[]; graded: TradeStats & { avgVsSpy: number } }
}

const round2 = (x: number) => Math.round(x * 100) / 100

/** Tonight's list from the scored names (best first: more factors, then higher RS). */
export function buildList(day: string, scored: { symbol: string; f: Factors; close: number; atr: number; rs: number }[]): ListDay {
  const counts = new Array(FACTORS.length + 1).fill(0)
  for (const x of scored) counts[countOf(x.f)]++
  const picks = scored
    .map((x) => ({ x, n: countOf(x.f) }))
    .filter((p) => p.n >= REPORT.listMin)
    .sort((a, b) => b.n - a.n || b.x.rs - a.x.rs || a.x.symbol.localeCompare(b.x.symbol))
    .slice(0, REPORT.listTop)
    .map(({ x, n }) => ({
      symbol: x.symbol, n, factors: FACTORS.filter((k) => x.f[k]), close: round2(x.close),
      stop: round2(x.close - CFG.stopAtr * x.atr), rs: Math.round(x.rs),
    }))
  return { day, scored: scored.length, counts, picks }
}

/** Fill r10/x10 and r21/x21 for picks whose holding window has passed (bars on the shared calendar `days`). */
export function gradeList(list: ListDay, days: string[], bars: Map<string, Series>, spy: Series): ListDay {
  const i = days.indexOf(list.day)
  if (i < 0) return list
  const picks = list.picks.map((p) => {
    const s = bars.get(p.symbol)
    if (!s) return p
    const out = { ...p }
    for (const h of [10, 21] as const) {
      if (out[`r${h}`] !== undefined || i + h >= days.length) continue
      const r = forwardRet(s, i, h)
      const b = forwardRet(spy, i, h)
      if (r === null || b === null) continue
      out[`r${h}`] = round2(r)
      out[`x${h}`] = round2(r - b)
    }
    return out
  })
  return { ...list, picks }
}

function gradedStats(history: ListDay[], h: 10 | 21) {
  const ps = history.flatMap((d) => d.picks).filter((p) => p[`r${h}`] !== undefined)
  const st = tradeStats(ps.map((p) => ({ retPct: p[`r${h}`]!, r: 0, days: h })))
  const avgVsSpy = ps.length ? round2(ps.reduce((a, p) => a + p[`x${h}`]!, 0) / ps.length) : 0
  return { ...st, avgVsSpy }
}

export function ledgerSummary(rows: LedgerRow[]) {
  const pick = (fw: boolean, hi: boolean) =>
    tradeStats(rows.filter((r) => r.forward === fw && r.n >= 0 && (r.n >= REPORT.ledgerSplit) === hi).map((r) => ({ retPct: r.retPct, r: 0, days: 0 })))
  return { forward: { hi: pick(true, true), lo: pick(true, false) }, inSample: { hi: pick(false, true), lo: pick(false, false) } }
}

export function makeReport(
  prev: ConfluenceReport | null, today: ListDay | null, history: ListDay[], ledger: LedgerRow[], regime: boolean, generated: string,
  pullback?: { today: PullbackPick[]; history: PullbackPick[] },
): ConfluenceReport {
  return {
    ...(pullback ? { pullback: { ...pullback, graded: pullbackStats(pullback.history) } } : {}),
    generated,
    asOf: today?.day ?? prev?.asOf ?? null,
    shadowOnly: true,
    regime,
    today,
    history,
    graded: { h10: gradedStats(history, 10), h21: gradedStats(history, 21) },
    ledger: { rows: ledger, ...ledgerSummary(ledger) },
  }
}

/** The saved file, or null when it is missing or broken. */
export function parseReport(raw: unknown): ConfluenceReport | null {
  const f = raw as Partial<ConfluenceReport> | null
  if (!f || typeof f.generated !== 'string' || !Array.isArray(f.history) || !f.ledger || !Array.isArray(f.ledger.rows)) return null
  return f as ConfluenceReport
}

// ---------- round 2: "pullback in a leader" (shadow) ----------
/**
 * The only setup of round 2 (atlas/CONFLUENCE.md) that beat random entries in both halves of the 11-year test:
 * a liquid stock above its SMA200 with RS percentile >= 80 closes with RSI(2) < 10. Buy the next open; sell at the first
 * close above the previous day's high, or after 10 days. No stop (as published; the worst 1% of trades lost about 20%).
 * The exit is round 3's variant V3, picked on 2016-2022 only out of 9 listed variants (best average vs SPY there).
 * Backtest (2.0.54 exit): win rate 67.0%, PF 1.35, +0.59% a trade after 0.2% cost, +0.31% over a random liquid uptrend
 * stock (t 3.4), +0.10% over SPY in the same days (t 1.05, not proven). Shadow: listed and graded, never bought.
 * Two labels are recorded for a forward check only (they looked best on 2023-2026, so they were NOT chosen):
 * spyDip (SPY RSI(2) < 30 the same night) and rsRank (1 = highest RS among that night's signals).
 */
export const PULLBACK = { rsiMax: 10, rsMin: 80, maxDays: 10 }

/** Wilder RSI over n bars, NaN until warm (and again after a gap). */
export function rsiWilder(c: Float64Array, n: number): Float64Array {
  const out = new Float64Array(c.length).fill(NaN)
  let up = 0
  let dn = 0
  let warm = 0
  for (let i = 1; i < c.length; i++) {
    if (!ok(c[i]) || !ok(c[i - 1])) {
      warm = 0
      continue
    }
    const ch = c[i] - c[i - 1]
    const u = Math.max(ch, 0)
    const d = Math.max(-ch, 0)
    if (warm < n) {
      up = warm === 0 ? u : up + u
      dn = warm === 0 ? d : dn + d
      if (++warm < n) continue
      up /= n
      dn /= n
    } else {
      up = (up * (n - 1) + u) / n
      dn = (dn * (n - 1) + d) / n
    }
    out[i] = dn === 0 ? 100 : 100 - 100 / (1 + up / dn)
  }
  return out
}

export function pullbackAt(s: Series, ind: Ind, rsi2: Float64Array, i: number, rsPct: number): boolean {
  return (
    ind.age[i] >= CFG.minBars && liquid(s, ind, i) && ok(ind.sma200[i]) && s.c[i] > ind.sma200[i] &&
    rsi2[i] < PULLBACK.rsiMax && ok(rsPct) && rsPct >= PULLBACK.rsMin
  )
}

/** Result of a pullback signal at day i: buy next open, sell the first close above the previous day's high or after 10 days; null while open. */
export function pullbackExit(s: Series, i: number): { retPct: number; days: number; exitIdx: number } | null {
  const e = s.o[i + 1]
  if (!ok(e) || e <= 0) return null
  for (let d = 1; d <= PULLBACK.maxDays; d++) {
    const j = i + d
    if (j >= s.c.length || !ok(s.c[j])) return null
    if (s.c[j] > s.h[j - 1] || d === PULLBACK.maxDays) return { retPct: round2((100 * (s.c[j] - e)) / e - CFG.costPct), days: d, exitIdx: j }
  }
  return null
}

export interface PullbackPick {
  symbol: string
  day: string
  close: number
  rs: number
  rsi2: number
  /** Forward-check labels: SPY RSI(2) < 30 that night; rank by RS among that night's signals (1 = strongest). */
  spyDip?: boolean
  rsRank?: number
  /** Filled once the exit rule has fired. */
  retPct?: number
  days?: number
  vsSpy?: number
}

export function pullbackStats(ps: PullbackPick[]) {
  const done = ps.filter((p) => p.retPct !== undefined)
  const st = tradeStats(done.map((p) => ({ retPct: p.retPct!, r: 0, days: p.days ?? 0 })))
  return { ...st, avgVsSpy: done.length ? round2(done.reduce((a, p) => a + (p.vsSpy ?? 0), 0) / done.length) : 0 }
}
