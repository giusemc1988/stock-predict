/**
 * Backtest of the confluence screener (src/lib/confluence.ts) on free Yahoo daily bars. Research only, no orders.
 *   npm run confluence:backtest -- <universe.json> <cacheDir> [out.json] [--fetch]
 * universe.json: [{ "symbol": "AAPL" }, ...] (the liquid names from TradingView's free screener, as tv-leaders.py).
 * cacheDir: one <SYMBOL>.json per name ({ t, o, h, l, c, v } arrays from Yahoo's chart API); --fetch fills missing ones.
 *
 * Honest limits, printed in the report too:
 *  - survivorship: the universe is today's liquid names, so delisted losers are missing. Every bucket is therefore also
 *    compared with the average of ALL liquid names on the same days (a random-entry control with the same bias).
 *  - liquidity is checked as it was on each day (price and $ volume then), so names that were tiny then are not scored.
 *  - catalyst is a price/volume proxy, not real earnings dates.
 *  - thresholds were fixed before this run; DEV = up to 2022-12-31, OOS = 2023-01-01 on, looked at once.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import {
  CFG, FACTORS, countOf, factorsAt, forwardRet, liquid, neweyWest, onCalendar, percentileRanks, prepare, regimeOk,
  rsRaw, tradeRule, tradeStats, type Factors, type Ind, type Series, type TradeResult,
} from '../src/lib/confluence'

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const FETCH = process.argv.includes('--fetch')
const [uniFile, cacheDir, outFile = 'confluence-backtest.json'] = args
if (!uniFile || !cacheDir) throw new Error('usage: npm run confluence:backtest -- <universe.json> <cacheDir> [out.json] [--fetch]')

const HOLD = Number(process.env.CONF_HOLD ?? 10)
const OOS_FROM = '2023-01-01'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
type Raw = { t: number[]; o: (number | null)[]; h: (number | null)[]; l: (number | null)[]; c: (number | null)[]; v: (number | null)[] }

async function fetchRaw(sym: string): Promise<Raw | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=11y&interval=1d`
  for (let a = 0; a < 3; a++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (atlas confluence backtest)' } }).catch(() => null)
    if (res?.ok) {
      const r = ((await res.json()) as any).chart?.result?.[0]
      const q = r?.indicators?.quote?.[0]
      if (!r?.timestamp || !q) return null
      return { t: r.timestamp, o: q.open, h: q.high, l: q.low, c: q.close, v: q.volume }
    }
    await sleep(1500 * (a + 1))
  }
  return null
}

const dayOf = (t: number) => new Date((t - 5 * 3600) * 1000).toISOString().slice(0, 10)
const symbols = [...new Set((JSON.parse(readFileSync(uniFile, 'utf8')) as { symbol: string }[]).map((u) => u.symbol))].filter((s) => s !== 'SPY')
mkdirSync(cacheDir, { recursive: true })
if (FETCH) {
  const need = ['SPY', ...symbols].filter((s) => !existsSync(`${cacheDir}/${s}.json`))
  for (let i = 0; i < need.length; i += 6) {
    await Promise.all(need.slice(i, i + 6).map(async (s) => {
      const r = await fetchRaw(s)
      if (r) writeFileSync(`${cacheDir}/${s}.json`, JSON.stringify(r))
    }))
  }
}

const load = (s: string): Raw | null => (existsSync(`${cacheDir}/${s}.json`) ? JSON.parse(readFileSync(`${cacheDir}/${s}.json`, 'utf8')) : null)
const spyRaw = load('SPY')
if (!spyRaw) throw new Error('SPY bars missing')
const days = [...new Set(spyRaw.t.map(dayOf))].sort()
const toBars = (r: Raw) => r.t.map((t, k) => ({ day: dayOf(t), o: r.o[k] ?? NaN, h: r.h[k] ?? NaN, l: r.l[k] ?? NaN, c: r.c[k] ?? NaN, v: r.v[k] ?? 0 }))
const spy = onCalendar(days, toBars(spyRaw))
const spyInd = prepare(spy)
const D = days.length

const S: { sym: string; s: Series; ind: Ind }[] = []
for (const sym of symbols) {
  const r = load(sym)
  if (!r?.t?.length) continue
  const s = onCalendar(days, toBars(r))
  S.push({ sym, s, ind: prepare(s) })
}
console.log(`loaded ${S.length} of ${symbols.length} names, ${D} days ${days[0]} .. ${days[D - 1]}`)

// pass 1: RS percentile among liquid names, day by day
const rsPct: Float64Array[] = S.map(() => new Float64Array(D).fill(NaN))
const rawByDay: number[][] = []
for (let i = 0; i < D; i++) {
  const raw = S.map(({ s, ind }) => (liquid(s, ind, i) ? rsRaw(s, i) : NaN))
  const p = percentileRanks(raw)
  p.forEach((x, k) => (rsPct[k][i] = x))
  rawByDay.push(raw.filter(Number.isFinite).sort((a, b) => a - b))
}

// pass 2: factors and outcomes for every liquid, scorable stock-day
interface Obs { i: number; k: number; f: Factors; n: number; fwd: number; spyFwd: number }
const obs: Obs[] = []
const spyFwd = new Float64Array(D).fill(NaN)
for (let i = 0; i + HOLD < D; i++) spyFwd[i] = forwardRet(spy, i, HOLD) ?? NaN
const regime = Array.from({ length: D }, (_, i) => regimeOk(spy, spyInd, i))
S.forEach(({ s, ind }, k) => {
  for (let i = 0; i + HOLD < D; i++) {
    const f = factorsAt(s, ind, i, rsPct[k][i], regime[i])
    if (!f) continue
    const fwd = forwardRet(s, i, HOLD)
    if (fwd === null || !Number.isFinite(spyFwd[i])) continue
    obs.push({ i, k, f, n: countOf(f), fwd, spyFwd: spyFwd[i] })
  }
})
console.log(`${obs.length} scored stock-days`)

// per-day universe average (random-entry control with the same survivorship bias)
const uniSum = new Float64Array(D)
const uniN = new Float64Array(D)
for (const o of obs) {
  uniSum[o.i] += o.fwd
  uniN[o.i]++
}

type Period = 'DEV' | 'OOS' | 'ALL'
const inP = (i: number, p: Period) => (p === 'ALL' ? true : p === 'DEV' ? days[i] < OOS_FROM : days[i] >= OOS_FROM)
const r2 = (x: number) => Math.round(x * 100) / 100

/** Bucket stats: per-day mean excess (vs SPY and vs the universe), Newey-West t over days, win rate and PF of raw 10-day returns. */
function bucket(sel: (o: Obs) => boolean, p: Period) {
  const sumE = new Map<number, [number, number, number]>() // day -> [sum excess spy, sum excess universe, n]
  let n = 0
  let win = 0
  let pos = 0
  let neg = 0
  let sum = 0
  for (const o of obs) {
    if (!inP(o.i, p) || !sel(o)) continue
    n++
    sum += o.fwd
    if (o.fwd > 0) {
      win++
      pos += o.fwd
    } else neg -= o.fwd
    const e = sumE.get(o.i) ?? [0, 0, 0]
    e[0] += o.fwd - o.spyFwd
    e[1] += o.fwd - uniSum[o.i] / uniN[o.i]
    e[2]++
    sumE.set(o.i, e)
  }
  const ds = [...sumE.keys()].sort((a, b) => a - b)
  const vsSpy = neweyWest(ds.map((d) => sumE.get(d)![0] / sumE.get(d)![2]), HOLD - 1)
  const vsUni = neweyWest(ds.map((d) => sumE.get(d)![1] / sumE.get(d)![2]), HOLD - 1)
  return {
    n, days: ds.length, winRate: n ? r2((100 * win) / n) : 0, pf: neg > 0 ? r2(pos / neg) : 0, avg10d: n ? r2(sum / n) : 0,
    exSpy: r2(vsSpy.mean), tSpy: r2(vsSpy.t), exUni: r2(vsUni.mean), tUni: r2(vsUni.t),
  }
}

const periods: Period[] = ['DEV', 'OOS', 'ALL']
const report: any = {
  generated: new Date().toISOString(),
  universe: S.length,
  range: [days[0], days[D - 1]],
  hold: HOLD,
  costPct: CFG.costPct,
  oosFrom: OOS_FROM,
  scoredDays: obs.length,
  byCount: {},
  byFactor: {},
  byYear: {},
}
for (const p of periods) {
  report.byCount[p] = [] as any[]
  report.byCount[p].push({ bucket: 'all', ...bucket(() => true, p) })
  for (let c = 0; c <= FACTORS.length; c++) report.byCount[p].push({ bucket: `=${c}`, ...bucket((o) => o.n === c, p) })
  for (const c of [4, 5, 6, 7]) report.byCount[p].push({ bucket: `>=${c}`, ...bucket((o) => o.n >= c, p) })
  report.byFactor[p] = FACTORS.map((f) => ({ factor: f, on: bucket((o) => o.f[f], p), off: bucket((o) => !o.f[f], p) }))
}
const years = [...new Set(days.map((d) => d.slice(0, 4)))]
for (const y of years) {
  const sel = (c: number) => (o: Obs) => days[o.i].startsWith(y) && o.n >= c
  report.byYear[y] = { all: bucket(sel(0), 'ALL'), ge5: bucket(sel(5), 'ALL'), ge6: bucket(sel(6), 'ALL') }
}

// strategy test: actionable days = breakout today with count >= K; at most 5 new names a day (highest count, then RS);
// trade rule from confluence.ts; control = same rule on random liquid scored days (same count of trades per day).
function strategy(K: number, p: Period, seed = 1) {
  const byDay = new Map<number, Obs[]>()
  for (const o of obs) if (o.f.breakout && o.n >= K && inP(o.i, p)) (byDay.get(o.i) ?? byDay.set(o.i, []).get(o.i)!).push(o)
  const allByDay = new Map<number, Obs[]>()
  for (const o of obs) if (inP(o.i, p)) (allByDay.get(o.i) ?? allByDay.set(o.i, []).get(o.i)!).push(o)
  let rnd = seed
  const rand = () => ((rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648)
  const picks: TradeResult[] = []
  const ctrl: TradeResult[] = []
  const exSpy: number[] = []
  for (const [i, list] of byDay) {
    list.sort((a, b) => b.n - a.n || rsPct[b.k][i] - rsPct[a.k][i])
    for (const o of list.slice(0, 5)) {
      const t = tradeRule(S[o.k].s, S[o.k].ind, i)
      if (!t) continue
      picks.push(t)
      const sx = spy.c[Math.min(i + t.days, D - 1)]
      const se = spy.o[i + 1]
      if (Number.isFinite(sx) && Number.isFinite(se)) exSpy.push(t.retPct - (100 * (sx - se)) / se)
      const pool = allByDay.get(i)!
      const r = pool[Math.floor(rand() * pool.length)]
      const c = tradeRule(S[r.k].s, S[r.k].ind, i)
      if (c) ctrl.push(c)
    }
  }
  const twice = (ts: TradeResult[]) => tradeStats(ts.map((t) => ({ ...t, retPct: t.retPct - CFG.costPct })))
  return { K, picks: tradeStats(picks), picks2xCost: twice(picks), control: tradeStats(ctrl), avgExcessVsSpy: exSpy.length ? r2(exSpy.reduce((a, b) => a + b, 0) / exSpy.length) : 0 }
}
report.strategy = {}
for (const p of periods) report.strategy[p] = [3, 4, 5, 6, 7].map((K) => strategy(K, p))

// walk-forward: each year from 2019, pick K in {4..7} with the best expectancy (n >= 50) on all earlier years, then trade it that year
const wf: any[] = []
for (const y of years.filter((y) => y >= '2019')) {
  let best = 5
  let bestE = -Infinity
  for (const K of [4, 5, 6, 7]) {
    const train = (() => {
      const sel = obs.filter((o) => o.f.breakout && o.n >= K && days[o.i] < `${y}-01-01`)
      const byDay = new Map<number, Obs[]>()
      for (const o of sel) (byDay.get(o.i) ?? byDay.set(o.i, []).get(o.i)!).push(o)
      const ts: TradeResult[] = []
      for (const [i, list] of byDay) {
        list.sort((a, b) => b.n - a.n || rsPct[b.k][i] - rsPct[a.k][i])
        for (const o of list.slice(0, 5)) {
          const t = tradeRule(S[o.k].s, S[o.k].ind, i)
          if (t) ts.push(t)
        }
      }
      return tradeStats(ts)
    })()
    if (train.n >= 50 && train.expectancy > bestE) {
      bestE = train.expectancy
      best = K
    }
  }
  const sel = obs.filter((o) => o.f.breakout && o.n >= best && days[o.i].startsWith(y))
  const byDay = new Map<number, Obs[]>()
  for (const o of sel) (byDay.get(o.i) ?? byDay.set(o.i, []).get(o.i)!).push(o)
  const ts: TradeResult[] = []
  for (const [i, list] of byDay) {
    list.sort((a, b) => b.n - a.n || rsPct[b.k][i] - rsPct[a.k][i])
    for (const o of list.slice(0, 5)) {
      const t = tradeRule(S[o.k].s, S[o.k].ind, i)
      if (t) ts.push(t)
    }
  }
  wf.push({ year: y, chosenK: best, test: tradeStats(ts) })
}
report.walkForward = wf

// Atlas's own closed stock trades (practice.json backup): confluence at the close BEFORE the trade day vs the trade result
const ledgerArg = process.argv.find((a) => a.startsWith('--ledger='))
if (ledgerArg) {
  const pj = JSON.parse(readFileSync(ledgerArg.slice(9), 'utf8'))
  const st = typeof pj.state === 'string' ? JSON.parse(pj.state) : pj.state
  const trades = (st.trades as any[]).filter((t) => t.asset === 'stock' && Number.isFinite(t.retPct))
  const nyDay = (ms: number) => new Date(ms - 5 * 3600e3).toISOString().slice(0, 10)
  const cache = new Map<string, { s: Series; ind: Ind } | null>()
  const rows: { n: number; f: Factors | null; ret: number }[] = []
  for (const t of trades) {
    if (!cache.has(t.symbol)) {
      let r = load(t.symbol)
      if (!r && FETCH) {
        r = await fetchRaw(t.symbol)
        if (r) writeFileSync(`${cacheDir}/${t.symbol}.json`, JSON.stringify(r))
      }
      if (r?.t?.length) {
        const s = onCalendar(days, toBars(r))
        cache.set(t.symbol, { s, ind: prepare(s) })
      } else cache.set(t.symbol, null)
    }
    const x = cache.get(t.symbol)
    const td = nyDay(t.openedAt)
    let i = days.findIndex((d) => d >= td) - 1
    if (i < 0) i = D - 1
    let f: Factors | null = null
    if (x) {
      const raw = rsRaw(x.s, i)
      const arr = rawByDay[i]
      let lo = 0
      while (lo < arr.length && arr[lo] < raw) lo++
      const pct = Number.isFinite(raw) && arr.length > 1 ? (100 * lo) / (arr.length - 1) : NaN
      f = factorsAt(x.s, x.ind, i, pct, regime[i])
    }
    rows.push({ n: f ? countOf(f) : -1, f, ret: t.retPct })
  }
  const st2 = (rs: typeof rows) => tradeStats(rs.map((r) => ({ retPct: r.ret, r: 0, days: 0 })))
  report.ledger = {
    trades: rows.length,
    unscored: st2(rows.filter((r) => r.n < 0)),
    byCount: [0, 1, 2, 3, 4, 5, 6].map((c) => ({ bucket: c === 6 ? '>=6' : `=${c}`, ...st2(rows.filter((r) => (c === 6 ? r.n >= 6 : r.n === c))) })),
    ge4: st2(rows.filter((r) => r.n >= 4)),
    lt4: st2(rows.filter((r) => r.n >= 0 && r.n < 4)),
    byFactor: FACTORS.map((k) => ({ factor: k, on: st2(rows.filter((r) => r.f?.[k])), off: st2(rows.filter((r) => r.f && !r.f[k])) })),
  }
  console.log('\n== Atlas ledger (closed long stock trades; count at the close before the trade day)')
  console.log(JSON.stringify(report.ledger, null, 0))
}

writeFileSync(outFile, JSON.stringify(report, null, 1))
const line = (b: any) => `n=${b.n} WR ${b.winRate}% PF ${b.pf} avg10d ${b.avg10d}% exSPY ${b.exSpy}% (t ${b.tSpy}) exUni ${b.exUni}% (t ${b.tUni})`
for (const p of periods) {
  console.log(`\n== ${p} by confluence count (10-day hold, next open, ${CFG.costPct}% cost)`)
  for (const r of report.byCount[p]) console.log(`${r.bucket.padEnd(4)} ${line(r)}`)
  console.log(`-- by factor (on | off)`)
  for (const r of report.byFactor[p]) console.log(`${r.factor.padEnd(9)} ON ${line(r.on)}\n          OFF ${line(r.off)}`)
  console.log(`-- strategy (breakout + count>=K, top 5/day, stop 2ATR, exit close<SMA20, max 30d)`)
  for (const r of report.strategy[p]) console.log(`K>=${r.K} picks ${JSON.stringify(r.picks)} | 2x cost exp ${r.picks2xCost.expectancy} | control ${JSON.stringify(r.control)} | exSPY ${r.avgExcessVsSpy}`)
}
console.log('\n== walk-forward')
for (const w of wf) console.log(`${w.year} K>=${w.chosenK} ${JSON.stringify(w.test)}`)
console.log('\n== by year (count>=5 / >=6 exUni)')
for (const y of years) console.log(`${y} all n=${report.byYear[y].all.n} | >=5 n=${report.byYear[y].ge5.n} exUni ${report.byYear[y].ge5.exUni} (t ${report.byYear[y].ge5.tUni}) | >=6 n=${report.byYear[y].ge6.n} exUni ${report.byYear[y].ge6.exUni} WR ${report.byYear[y].ge6.winRate}`)
