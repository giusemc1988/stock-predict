/**
 * Atlas confluence screener, nightly SHADOW job (src/lib/confluence.ts). Writes public/confluence.json only:
 * tonight's list of liquid stocks with >= 5 of 8 factors, grades past lists 10 and 21 days later against SPY, and labels
 * Atlas's own closed stock trades with the factor count they had at the close before the trade. No order, no change to
 * the live bot.
 *   npm run confluence -- <leaders-raw.json> [practice.json]
 * leaders-raw.json is the TradingView file tv-leaders.py writes; practice.json is the latest KV backup (backups branch).
 * RS percentile comes from the TradingView performance columns (same formula as leaders.ts); the backtest computed it
 * from Yahoo bars instead. Only names above their 50-day average are fetched (a 5+ count needs that in practice).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { inUniverse, percentiles, rsScore, type TvRow } from '../src/lib/leaders'
import {
  REPORT, FACTORS, PULLBACK, buildList, factorsAt, gradeList, makeReport, onCalendar, parseReport, prepare, pullbackAt,
  pullbackExit, regimeOk, rsiWilder, type LedgerRow, type ListDay, type PullbackPick, type Series,
} from '../src/lib/confluence'

const OUT = 'public/confluence.json'
const [rawFile, practiceFile] = process.argv.slice(2)
if (!rawFile) throw new Error('usage: npm run confluence -- <leaders-raw.json> [practice.json]')

const UA = { 'User-Agent': 'Mozilla/5.0 (atlas confluence shadow)' }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const nyDay = (sec: number) => new Date((sec - 5 * 3600) * 1000).toISOString().slice(0, 10)
type Bar = { day: string; o: number; h: number; l: number; c: number; v: number }

async function yahoo(symbol: string): Promise<Bar[] | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=2y`
  for (let a = 0; a < 3; a++) {
    const res = await fetch(url, { headers: UA }).catch(() => null)
    if (res?.ok) {
      const r = ((await res.json()) as any).chart?.result?.[0]
      const q = r?.indicators?.quote?.[0]
      if (!r?.timestamp || !q) return null
      return (r.timestamp as number[]).map((t, k) => ({ day: nyDay(t), o: q.open[k] ?? NaN, h: q.high[k] ?? NaN, l: q.low[k] ?? NaN, c: q.close[k] ?? NaN, v: q.volume[k] ?? 0 }))
    }
    await sleep(1500 * (a + 1))
  }
  return null
}

const prev = existsSync(OUT) ? parseReport(JSON.parse(readFileSync(OUT, 'utf8'))) : null
const raw = (JSON.parse(readFileSync(rawFile, 'utf8')) as TvRow[]).filter(inUniverse)
if (raw.length < 1500) throw new Error(`only ${raw.length} liquid names in ${rawFile}; keeping the old file`)
const rsPct = new Map(percentiles(raw.map(rsScore)).map((p, i) => [raw[i].symbol, p]))
// names above SMA50 (confluence) plus RS leaders above SMA200 (pullback setup: a dip can take them under SMA50)
const tonight = raw
  .filter((r) => (r.sma50 != null && r.close > r.sma50) || (r.sma200 != null && r.close > r.sma200 && (rsPct.get(r.symbol) ?? 0) >= PULLBACK.rsMin))
  .map((r) => r.symbol)

// Atlas's closed stock trades not labelled yet
type Trade = { id: string; symbol: string; asset: string; openedAt: number; retPct: number }
let trades: Trade[] = []
if (practiceFile && existsSync(practiceFile)) {
  const pj = JSON.parse(readFileSync(practiceFile, 'utf8'))
  const st = typeof pj.state === 'string' ? JSON.parse(pj.state) : pj.state
  const done = new Set((prev?.ledger.rows ?? []).map((r) => r.id))
  trades = ((st?.trades ?? []) as Trade[]).filter((t) => t.asset === 'stock' && Number.isFinite(t.retPct) && !done.has(t.id) && /^[A-Z.]{1,6}$/.test(t.symbol))
}

const history: ListDay[] = (prev?.history ?? []).slice(-REPORT.keepDays)
const pbHistory: PullbackPick[] = (prev?.pullback?.history ?? []).filter((p) => p.day >= (history[0]?.day ?? '0000'))
const toGrade = [
  ...history.flatMap((d) => d.picks.filter((p) => p.r21 === undefined).map((p) => p.symbol)),
  ...pbHistory.filter((p) => p.retPct === undefined).map((p) => p.symbol),
]
const symbols = [...new Set(['SPY', ...tonight, ...toGrade, ...trades.map((t) => t.symbol)])]

const fetched = new Map<string, Bar[]>()
let failed = 0
for (let i = 0; i < symbols.length; i += 6) {
  await Promise.all(symbols.slice(i, i + 6).map(async (s) => {
    const b = await yahoo(s)
    if (b?.length) fetched.set(s, b)
    else failed++
  }))
  await sleep(250)
}
if (!fetched.has('SPY') || failed > symbols.length * 0.3) throw new Error(`${failed} of ${symbols.length} Yahoo fetches failed; keeping the old file`)

// shared calendar = SPY days; drop today's bar while the US session is still open
let days = fetched.get('SPY')!.map((b) => b.day)
const nowDay = new Date().toISOString().slice(0, 10)
if (days[days.length - 1] === nowDay && new Date().getUTCHours() < 21) days = days.slice(0, -1)
const series = new Map<string, Series>()
for (const [s, b] of fetched) series.set(s, onCalendar(days, b))
const spy = series.get('SPY')!
const spyInd = prepare(spy)
const D = days.length
const regime = regimeOk(spy, spyInd, D - 1)

// tonight's list
const scored: Parameters<typeof buildList>[1] = []
for (const sym of tonight) {
  const s = series.get(sym)
  if (!s) continue
  const ind = prepare(s)
  const f = factorsAt(s, ind, D - 1, rsPct.get(sym) ?? NaN, regime)
  if (f) scored.push({ symbol: sym, f, close: s.c[D - 1], atr: ind.atr14[D - 1], rs: rsPct.get(sym) ?? 0 })
}
const today = buildList(days[D - 1], scored)

// round 2 shadow setup: pullback in an RS leader (signals tonight, results of older signals once their exit fired)
const pbToday: PullbackPick[] = []
for (const sym of tonight) {
  const s = series.get(sym)
  if (!s) continue
  const rsi2 = rsiWilder(s.c, 2)
  if (pullbackAt(s, prepare(s), rsi2, D - 1, rsPct.get(sym) ?? NaN))
    pbToday.push({ symbol: sym, day: days[D - 1], close: Math.round(s.c[D - 1] * 100) / 100, rs: Math.round(rsPct.get(sym) ?? 0), rsi2: Math.round(rsi2[D - 1] * 10) / 10 })
}
const spyRsi2 = rsiWilder(spy.c, 2)[D - 1]
pbToday.sort((a, b) => b.rs - a.rs).forEach((p, k) => {
  p.spyDip = spyRsi2 < 30
  p.rsRank = k + 1
})
const pbAll = [...pbHistory.filter((p) => p.day !== days[D - 1]), ...pbToday].map((p) => {
  if (p.retPct !== undefined) return p
  const s = series.get(p.symbol)
  const i = days.indexOf(p.day)
  const x = s && i >= 0 ? pullbackExit(s, i) : null
  if (!x) return p
  const sp = ((spy.c[x.exitIdx] - spy.o[i + 1]) / spy.o[i + 1]) * 100
  return { ...p, retPct: x.retPct, days: x.days, vsSpy: Math.round((x.retPct - sp) * 100) / 100 }
})
const lists = history.filter((d) => d.day !== today.day)
lists.push(today)
const graded = lists.map((d) => gradeList(d, days, series, spy))

// ledger labels. RS for past days is not in the TradingView file: tonight's percentile stands in when the prior close is
// at most 5 trading days back (RS moves slowly); older trades (the first night's backfill) are scored without rs.
const ledger: LedgerRow[] = [...(prev?.ledger.rows ?? [])]
for (const t of trades) {
  const s = series.get(t.symbol)
  const td = new Date(t.openedAt - 5 * 3600e3).toISOString().slice(0, 10)
  const i = days.findIndex((d) => d >= td) - 1
  let n = -1
  let fs: (typeof FACTORS)[number][] = []
  if (s && i >= 0) {
    const f = factorsAt(s, prepare(s), i, i >= D - 6 ? (rsPct.get(t.symbol) ?? NaN) : NaN, regimeOk(spy, spyInd, i))
    if (f) {
      fs = FACTORS.filter((k) => f[k])
      n = fs.length
    }
  }
  ledger.push({ id: t.id, symbol: t.symbol, day: td, n, factors: fs, retPct: Math.round(t.retPct * 100) / 100, forward: td >= REPORT.forwardFrom })
}

const rep = makeReport(prev, today, graded, ledger, regime, new Date().toISOString(), { today: pbToday, history: pbAll })
writeFileSync(OUT, JSON.stringify(rep, null, 1))
console.log(`confluence: ${today.day} scored ${today.scored}, list ${today.picks.length}, counts ${today.counts.join('/')}, regime ${regime ? 'up' : 'down'}, graded10 ${rep.graded.h10.n}, pullbacks ${pbToday.length} (graded ${rep.pullback!.graded.n}), ledger ${ledger.length} (+${trades.length}), fetch failures ${failed}`)
