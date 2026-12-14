/**
 * Round 2 backtest (2026-12-14): two setups chosen for a HIGH WIN RATE with a published basis, rules fixed before the run.
 * Research only, no orders. Same data and protocol as confluence-backtest.ts (Yahoo daily, today's liquid universe with
 * point-in-time liquidity, DEV <= 2022 / OOS >= 2023, 0.2% round trip, Newey-West t over days, random-entry control).
 *   npm run setups:backtest -- <universe.json> <cacheDir> [earningsDir] [out.json]
 *
 *  P  "Pullback in an uptrend" (Connors RSI(2) family): close > SMA200, RSI(2) < 10 at the close. Buy next open.
 *     Exit at the first close above SMA5, or after 10 days. No stop (as published); the worst trades are reported.
 *  PL same, but only relative-strength leaders (RS percentile >= 80): "a strong stock that dipped".
 *  E  "Earnings beat that held" (post-earnings drift, Bernard-Thomas): Nasdaq earnings calendar day d with EPS surprise
 *     > 0; from the close before d to the close of d+1 the stock is up >= 4%, with volume >= 2x its 50-day average on d or
 *     d+1. Buy the open of d+2 (safe for both before-open and after-close reports). Hold 20 days (also 60 reported).
 * Control: for every signal, a random liquid stock that is above its SMA200 on the same day, same entry and exit rule.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import {
  CFG, forwardRet, liquid, neweyWest, onCalendar, percentileRanks, prepare, rolling, rsRaw, rsiWilder, tradeStats, type Ind, type Series,
} from '../src/lib/confluence'

const [uniFile, cacheDir, earnDir, outFile = 'setups-backtest.json'] = process.argv.slice(2)
if (!uniFile || !cacheDir) throw new Error('usage: npm run setups:backtest -- <universe.json> <cacheDir> [earningsDir] [out.json]')
const OOS_FROM = '2023-01-01'
type Raw = { t: number[]; o: (number | null)[]; h: (number | null)[]; l: (number | null)[]; c: (number | null)[]; v: (number | null)[] }
const dayOf = (t: number) => new Date((t - 5 * 3600) * 1000).toISOString().slice(0, 10)
const load = (s: string): Raw | null => (existsSync(`${cacheDir}/${s}.json`) ? JSON.parse(readFileSync(`${cacheDir}/${s}.json`, 'utf8')) : null)
const toBars = (r: Raw) => r.t.map((t, k) => ({ day: dayOf(t), o: r.o[k] ?? NaN, h: r.h[k] ?? NaN, l: r.l[k] ?? NaN, c: r.c[k] ?? NaN, v: r.v[k] ?? 0 }))

const spyRaw = load('SPY')!
const days = [...new Set(spyRaw.t.map(dayOf))].sort()
const D = days.length
const spy = onCalendar(days, toBars(spyRaw))
const symbols = [...new Set((JSON.parse(readFileSync(uniFile, 'utf8')) as { symbol: string }[]).map((u) => u.symbol))].filter((s) => s !== 'SPY')

interface Sym { sym: string; s: Series; ind: Ind; sma5: Float64Array; rsi2: Float64Array }
const S: Sym[] = []
for (const sym of symbols) {
  const r = load(sym)
  if (!r?.t?.length) continue
  const s = onCalendar(days, toBars(r))
  S.push({ sym, s, ind: prepare(s), sma5: rolling(s.c, 5), rsi2: rsiWilder(s.c, 2) })
}
const idx = new Map(S.map((x, k) => [x.sym, k]))
console.log(`loaded ${S.length} names, ${days[0]} .. ${days[D - 1]}`)

// RS percentile per day among liquid names
const rsPct = S.map(() => new Float64Array(D).fill(NaN))
for (let i = 0; i < D; i++) percentileRanks(S.map(({ s, ind }) => (liquid(s, ind, i) ? rsRaw(s, i) : NaN))).forEach((p, k) => (rsPct[k][i] = p))
const sma200 = (x: Sym, i: number) => x.ind.sma200[i]
const upTrend = (x: Sym, i: number) => liquid(x.s, x.ind, i) && x.ind.age[i] >= CFG.minBars && Number.isFinite(sma200(x, i)) && x.s.c[i] > sma200(x, i)

interface Trade { i: number; retPct: number; r: number; days: number; spyPct: number }
/** Buy next open; exit at the first close above SMA5 or after maxDays (mean-reversion exit). */
function mrExit(x: Sym, i: number, maxDays = 10): Trade | null {
  const e = x.s.o[i + 1]
  if (!Number.isFinite(e) || e <= 0) return null
  for (let d = 1; d <= maxDays; d++) {
    const j = i + d
    if (j >= D || !Number.isFinite(x.s.c[j])) return null
    if (x.s.c[j] > x.sma5[j] || d === maxDays) {
      const sp = (100 * (spy.c[j] - spy.o[i + 1])) / spy.o[i + 1]
      return { i, retPct: (100 * (x.s.c[j] - e)) / e - CFG.costPct, r: 0, days: d, spyPct: sp }
    }
  }
  return null
}
function holdExit(x: Sym, i: number, h: number): Trade | null {
  const r = forwardRet(x.s, i, h)
  const b = forwardRet(spy, i, h)
  if (r === null || b === null) return null
  return { i, retPct: r, r: 0, days: h, spyPct: b + CFG.costPct }
}

let seed = 7
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
const pool: number[][] = Array.from({ length: D }, () => [])
S.forEach((x, k) => {
  for (let i = 0; i < D; i++) if (upTrend(x, i)) pool[i].push(k)
})

type Period = 'DEV' | 'OOS' | 'ALL'
const inP = (i: number, p: Period) => (p === 'ALL' ? true : p === 'DEV' ? days[i] < OOS_FROM : days[i] >= OOS_FROM)
const r2 = (x: number) => Math.round(x * 100) / 100

function evaluate(name: string, signals: { k: number; i: number }[], exit: (x: Sym, i: number) => Trade | null) {
  const picks: Trade[] = []
  const ctrl: Trade[] = []
  const diff: { i: number; d: number }[] = []
  for (const { k, i } of signals) {
    const t = exit(S[k], i)
    if (!t) continue
    picks.push(t)
    const p = pool[i]
    if (p.length) {
      const c = exit(S[p[Math.floor(rand() * p.length)]], i)
      if (c) {
        ctrl.push(c)
        diff.push({ i, d: t.retPct - c.retPct })
      }
    }
  }
  const out: any = { name }
  for (const per of ['DEV', 'OOS', 'ALL'] as Period[]) {
    const a = picks.filter((t) => inP(t.i, per))
    const c = ctrl.filter((t) => inP(t.i, per))
    const byDay = new Map<number, number[]>()
    for (const t of a) (byDay.get(t.i) ?? byDay.set(t.i, []).get(t.i)!).push(t.retPct - t.spyPct)
    const ds = [...byDay.keys()].sort((x, y) => x - y)
    const nw = neweyWest(ds.map((d) => byDay.get(d)!.reduce((s, v) => s + v, 0) / byDay.get(d)!.length), 10)
    const sorted = a.map((t) => t.retPct).sort((x, y) => x - y)
    const dd = new Map<number, number[]>()
    for (const x of diff) if (inP(x.i, per)) (dd.get(x.i) ?? dd.set(x.i, []).get(x.i)!).push(x.d)
    const dk = [...dd.keys()].sort((x, y) => x - y)
    const vc = neweyWest(dk.map((d) => dd.get(d)!.reduce((s, v) => s + v, 0) / dd.get(d)!.length), 10)
    out[per] = {
      picks: tradeStats(a), cost2x: tradeStats(a.map((t) => ({ ...t, retPct: t.retPct - CFG.costPct }))), control: tradeStats(c),
      exSpy: r2(nw.mean), tSpy: r2(nw.t), signalDays: ds.length, exCtrl: r2(vc.mean), tCtrl: r2(vc.t), worst1pct: sorted.length ? r2(sorted[Math.floor(sorted.length * 0.01)]) : 0,
    }
  }
  return out
}

const results: any[] = []
// P and PL
const sigP: { k: number; i: number }[] = []
const sigPL: { k: number; i: number }[] = []
S.forEach((x, k) => {
  for (let i = 0; i + 11 < D; i++) {
    if (!upTrend(x, i) || !(x.rsi2[i] < 10)) continue
    sigP.push({ k, i })
    if (rsPct[k][i] >= 80) sigPL.push({ k, i })
  }
})
results.push(evaluate('P pullback in uptrend (RSI2<10, exit close>SMA5, max 10d)', sigP, (x, i) => mrExit(x, i)))
results.push(evaluate('PL pullback in RS leader (RS>=80)', sigPL, (x, i) => mrExit(x, i)))

// robustness of PL (not used to pick anything): neighbours of the two thresholds, market regime, and year by year
if (process.argv.includes('--robust')) {
  const spyInd = prepare(spy)
  const grid: any[] = []
  for (const [rmax, rsMin] of [[5, 80], [15, 80], [10, 70], [10, 90], [10, 80]] as const) {
    const sig: { k: number; i: number }[] = []
    S.forEach((x, k) => {
      for (let i = 0; i + 11 < D; i++) if (upTrend(x, i) && x.rsi2[i] < rmax && rsPct[k][i] >= rsMin) sig.push({ k, i })
    })
    const e = evaluate(`PL rsi2<${rmax} rs>=${rsMin}`, sig, (x, i) => mrExit(x, i))
    grid.push(e)
    if (rmax === 10 && rsMin === 80) {
      const up = sig.filter(({ i }) => spy.c[i] > spyInd.sma200[i])
      const dn = sig.filter(({ i }) => !(spy.c[i] > spyInd.sma200[i]))
      grid.push(evaluate('PL with SPY > SMA200', up, (x, i) => mrExit(x, i)))
      grid.push(evaluate('PL with SPY < SMA200', dn, (x, i) => mrExit(x, i)))
      for (const y of [...new Set(days.map((d) => d.slice(0, 4)))].filter((y) => y >= '2017')) {
        const ys = sig.filter(({ i }) => days[i].startsWith(y))
        const r = evaluate(`PL ${y}`, ys, (x, i) => mrExit(x, i))
        console.log(`${y}: n ${r.ALL.picks.n} WR ${r.ALL.picks.winRate}% exp ${r.ALL.picks.expectancy}% vs control ${r.ALL.exCtrl}% (t ${r.ALL.tCtrl}) vs SPY ${r.ALL.exSpy}%`)
      }
    }
  }
  results.push(...grid)
}

// round 3 (--variants): try to beat SPY, not just random stocks. The list below was written before the run; the winner is
// chosen on DEV only (best average vs SPY, n >= 1000), then its OOS line is read once.
if (process.argv.includes('--variants')) {
  const spyInd = prepare(spy)
  const atrStopExit = (x: Sym, i: number, mult: number): Trade | null => {
    const e = x.s.o[i + 1]
    const atr = x.ind.atr14[i]
    if (!Number.isFinite(e) || e <= 0 || !Number.isFinite(atr)) return null
    const stop = e - mult * atr
    for (let d = 1; d <= 10; d++) {
      const j = i + d
      if (j >= D || !Number.isFinite(x.s.c[j])) return null
      let px = NaN
      if (d > 1 && x.s.o[j] <= stop) px = x.s.o[j]
      else if (x.s.l[j] <= stop) px = stop
      else if (x.s.c[j] > x.sma5[j] || d === 10) px = x.s.c[j]
      if (Number.isFinite(px)) return { i, retPct: (100 * (px - e)) / e - CFG.costPct, r: 0, days: d, spyPct: (100 * (spy.c[j] - spy.o[i + 1])) / spy.o[i + 1] }
    }
    return null
  }
  const highExit = (x: Sym, i: number): Trade | null => {
    const e = x.s.o[i + 1]
    if (!Number.isFinite(e) || e <= 0) return null
    for (let d = 1; d <= 10; d++) {
      const j = i + d
      if (j >= D || !Number.isFinite(x.s.c[j])) return null
      if (x.s.c[j] > x.s.h[j - 1] || d === 10) return { i, retPct: (100 * (x.s.c[j] - e)) / e - CFG.costPct, r: 0, days: d, spyPct: (100 * (spy.c[j] - spy.o[i + 1])) / spy.o[i + 1] }
    }
    return null
  }
  const base = (rmax: number, rsMin: number, extra: (x: Sym, i: number) => boolean = () => true) => {
    const sig: { k: number; i: number }[] = []
    S.forEach((x, k) => {
      for (let i = 0; i + 11 < D; i++) if (upTrend(x, i) && x.rsi2[i] < rmax && rsPct[k][i] >= rsMin && extra(x, i)) sig.push({ k, i })
    })
    return sig
  }
  const topN = (sig: { k: number; i: number }[], n: number, key: (k: number, i: number) => number) => {
    const by = new Map<number, { k: number; i: number }[]>()
    for (const g of sig) (by.get(g.i) ?? by.set(g.i, []).get(g.i)!).push(g)
    return [...by.values()].flatMap((l) => l.sort((a, b) => key(a.k, a.i) - key(b.k, b.i)).slice(0, n))
  }
  const pl = base(10, 80)
  const variants: [string, { k: number; i: number }[], (x: Sym, i: number) => Trade | null][] = [
    ['V0 PL as is', pl, (x, i) => mrExit(x, i)],
    ['V1 + SPY above SMA200', base(10, 80, (_x, i) => spy.c[i] > spyInd.sma200[i]), (x, i) => mrExit(x, i)],
    ['V2 + stop 3 x ATR14', pl, (x, i) => atrStopExit(x, i, 3)],
    ['V3 exit on close above yesterday high', pl, highExit],
    ['V4 stricter: RSI2<5 and RS>=90', base(5, 90), (x, i) => mrExit(x, i)],
    ['V5 top 3 a day by lowest RSI2', topN(pl, 3, (k, i) => S[k].rsi2[i]), (x, i) => mrExit(x, i)],
    ['V6 top 3 a day by highest RS', topN(pl, 3, (k, i) => -rsPct[k][i]), (x, i) => mrExit(x, i)],
    ['V7 + still above SMA50', base(10, 80, (x, i) => x.s.c[i] > x.ind.sma50[i]), (x, i) => mrExit(x, i)],
    ['V8 + SPY itself down (SPY RSI2 < 30)', (() => { const r = rsiWilder(spy.c, 2); return base(10, 80, (_x, i) => r[i] < 30) })(), (x, i) => mrExit(x, i)],
  ]
  const vr = variants.map(([n, sig, ex]) => evaluate(n, sig, ex))
  const pickable = vr.filter((v) => v.DEV.picks.n >= 1000)
  const best = pickable.sort((a, b) => b.DEV.exSpy - a.DEV.exSpy)[0]
  console.log(`\nchosen on DEV (best vs SPY): ${best.name}`)
  results.push(...vr, { chosen: best.name })
}

// --portfolio: the whole account, the real bar. $100k; idle money sits in SPY; up to 10 slots of 10% for pullback-leader
// signals (V3 exit); when there are more signals than free slots, a seeded random pick (no ranking was chosen on the test).
// Stock trades pay 0.1% a side. Compared with 100% SPY and with the same sleeve fed random uptrend stocks.
if (process.argv.includes('--portfolio')) {
  const exitV3 = (x: Sym, i: number) => {
    for (let d = 1; d <= 10; d++) {
      const j = i + d
      if (j >= D || !Number.isFinite(x.s.c[j])) return j - 1
      if (x.s.c[j] > x.s.h[j - 1] || d === 10) return j
    }
    return i + 10
  }
  const sigByDay: number[][] = Array.from({ length: D }, () => [])
  S.forEach((x, k) => {
    for (let i = 0; i + 1 < D; i++) if (upTrend(x, i) && x.rsi2[i] < 10 && rsPct[k][i] >= 80) sigByDay[i].push(k)
  })
  const trades: { useRandom: boolean; i: number; k: number; ret: number }[] = []
  function run(useRandom: boolean, slots = 10, seed0 = 11) {
    let sd = seed0
    const rnd = () => ((sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648)
    const start = days.findIndex((d) => d >= '2017-01-01')
    let cash = 0
    let spyShares = 100000 / spy.c[start]
    const pos: { k: number; sh: number; exit: number; last: number; px: number }[] = []
    const eq: number[] = []
    for (let i = start; i < D; i++) {
      // entries decided at yesterday's close fill at today's open
      if (i > start) {
        const free = slots - pos.length
        let cand = useRandom ? [] as number[] : [...sigByDay[i - 1]]
        if (useRandom) for (let n = 0; n < sigByDay[i - 1].length; n++) { const p = pool[i - 1]; if (p.length) cand.push(p[Math.floor(rnd() * p.length)]) }
        cand = cand.filter((k) => !pos.some((p) => p.k === k) && Number.isFinite(S[k].s.o[i]))
        for (let n = 0; n < free && cand.length; n++) {
          const k = cand.splice(Math.floor(rnd() * cand.length), 1)[0]
          const value = spyShares * spy.o[i] + cash + pos.reduce((a, p) => a + p.sh * (Number.isFinite(S[p.k].s.o[i]) ? S[p.k].s.o[i] : p.last), 0)
          const amt = value / slots
          const fromSpy = Math.min(amt, spyShares * spy.o[i] + cash)
          spyShares -= Math.max(0, fromSpy - cash) / spy.o[i]
          cash = Math.max(0, cash - fromSpy)
          const px = S[k].s.o[i] * 1.001
          pos.push({ k, sh: fromSpy / px, exit: exitV3(S[k], i - 1), last: S[k].s.o[i], px })
        }
      }
      // exits at today's close go back into SPY
      for (let n = pos.length - 1; n >= 0; n--) {
        const p = pos[n]
        const c = S[p.k].s.c[i]
        if (Number.isFinite(c)) p.last = c
        if (i >= p.exit) {
          trades.push({ useRandom, i, k: p.k, ret: (100 * (p.last * 0.999 - p.px)) / p.px })
          spyShares += (p.sh * p.last * 0.999) / spy.c[i]
          pos.splice(n, 1)
        }
      }
      eq.push(spyShares * spy.c[i] + cash + pos.reduce((a, p) => a + p.sh * p.last, 0))
    }
    return { start, eq }
  }
  const stats = (eq: number[], from: number, to: number) => {
    const r: number[] = []
    for (let i = from + 1; i <= to; i++) r.push(eq[i] / eq[i - 1] - 1)
    const m = r.reduce((a, b) => a + b, 0) / r.length
    const sdv = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / r.length)
    let peak = -Infinity
    let dd = 0
    for (let i = from; i <= to; i++) {
      peak = Math.max(peak, eq[i])
      dd = Math.min(dd, eq[i] / peak - 1)
    }
    const yrs = (to - from) / 252
    return { cagr: r2(100 * ((eq[to] / eq[from]) ** (1 / yrs) - 1)), sharpe: r2((m / sdv) * Math.sqrt(252)), maxDD: r2(100 * dd) }
  }
  const a = run(false)
  const b = run(true)
  const tr = trades
  for (const u of [false, true]) {
    const t = tr.filter((x) => x.useRandom === u)
    const srt = t.map((x) => x.ret).sort((p, q) => p - q)
    console.log(`trades ${u ? 'random' : 'pullback'}: n ${t.length} mean ${r2(srt.reduce((p, q) => p + q, 0) / t.length)} WR ${r2((100 * srt.filter((x) => x > 0).length) / t.length)} worst ${srt.slice(0, 5).map(r2)} best ${srt.slice(-5).map(r2)}`)
    const worst = t.sort((p, q) => p.ret - q.ret).slice(0, 5).map((x) => `${S[x.k].sym}@${days[x.i]}`)
    console.log(worst.join(' '))
  }
  const spyEq = a.eq.map((_, n) => spy.c[a.start + n])
  const oos = days.findIndex((d) => d >= OOS_FROM) - a.start
  const L = a.eq.length - 1
  for (const [name, from, to] of [['DEV 2017-2022', 0, oos - 1], ['OOS 2023-2026', oos - 1, L], ['ALL 2017-2026', 0, L]] as const) {
    console.log(`${name}: SPY ${JSON.stringify(stats(spyEq, from, to))} | SPY + pullback slots ${JSON.stringify(stats(a.eq, from, to))} | SPY + random-stock slots ${JSON.stringify(stats(b.eq, from, to))}`)
  }
  // yearly excess
  const ys = [...new Set(days.slice(a.start).map((d) => d.slice(0, 4)))]
  console.log(ys.map((y) => {
    const idx = days.slice(a.start).map((d, n) => (d.startsWith(y) ? n : -1)).filter((n) => n >= 0)
    const f = Math.max(0, idx[0] - 1)
    const t = idx[idx.length - 1]
    return `${y}: pullback ${r2(100 * (a.eq[t] / a.eq[f] - 1))}% vs SPY ${r2(100 * (spyEq[t] / spyEq[f] - 1))}% vs random ${r2(100 * (b.eq[t] / b.eq[f] - 1))}%`
  }).join('\n'))
}

// E: earnings beat that held
if (earnDir && existsSync(earnDir)) {
  const files = readdirSync(earnDir).filter((f) => f.endsWith('.json')).sort()
  const dayIdx = new Map(days.map((d, i) => [d, i]))
  const sigE: { k: number; i: number }[] = []
  let events = 0
  for (const f of files) {
    const d = f.slice(0, 10)
    const i0 = dayIdx.get(d)
    if (i0 === undefined || i0 < 1 || i0 + 62 >= D) continue
    for (const row of JSON.parse(readFileSync(`${earnDir}/${f}`, 'utf8')) as { symbol: string; surprise: string | null }[]) {
      const k = idx.get(row.symbol)
      if (k === undefined) continue
      events++
      const surprise = Number(String(row.surprise ?? '').replace(/[^0-9.-]/g, ''))
      if (!(surprise > 0)) continue
      const x = S[k]
      const i1 = i0 + 1
      if (!liquid(x.s, x.ind, i0 - 1) || x.ind.age[i1] < 60) continue
      const pc = x.s.c[i0 - 1]
      const move = (x.s.c[i1] - pc) / pc
      const av = x.ind.avgVol50[i0 - 1]
      if (!(move >= 0.04) || !(Math.max(x.s.v[i0], x.s.v[i1]) >= 2 * av)) continue
      sigE.push({ k, i: i1 })
    }
  }
  console.log(`earnings rows matched to the universe: ${events}, signals ${sigE.length}`)
  results.push(evaluate('E earnings beat held, hold 20d', sigE, (x, i) => holdExit(x, i, 20)))
  results.push(evaluate('E earnings beat held, hold 60d', sigE, (x, i) => holdExit(x, i, 60)))
}

writeFileSync(outFile, JSON.stringify({ generated: new Date().toISOString(), range: [days[0], days[D - 1]], oosFrom: OOS_FROM, results }, null, 1))
for (const r of results) {
  console.log(`\n== ${r.name}`)
  for (const p of ['DEV', 'OOS', 'ALL']) {
    const x = r[p]
    console.log(`${p}: n ${x.picks.n} WR ${x.picks.winRate}% PF ${x.picks.profitFactor} exp ${x.picks.expectancy}% days ${x.picks.avgDays} | 2x cost exp ${x.cost2x.expectancy} | vs SPY ${x.exSpy}% (t ${x.tSpy}) | vs control ${x.exCtrl}% (t ${x.tCtrl}) | control WR ${x.control.winRate}% PF ${x.control.profitFactor} exp ${x.control.expectancy}% | worst 1% ${x.worst1pct}%`)
  }
}
