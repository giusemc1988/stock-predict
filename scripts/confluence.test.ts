import assert from 'node:assert/strict'
import {
  CFG, FACTORS, buildList, countOf, factorsAt, forwardRet, gradeList, ledgerSummary, makeReport, neweyWest, onCalendar,
  parseReport, percentileRanks, prepare, pullbackAt, pullbackExit, pullbackStats, regimeOk, rolling, rsRaw, rsiWilder, tradeRule,
  tradeStats, type Factors, type LedgerRow,
} from '../src/lib/confluence'

const days = Array.from({ length: 400 }, (_, i) => new Date(Date.UTC(2024, 0, 1) + i * 864e5).toISOString().slice(0, 10))
/** A steady uptrend with flat volume, then whatever `tail` says for the last bars. */
function series(close: (i: number) => number, vol: (i: number) => number = () => 1e6, range = 0.02) {
  return onCalendar(days, days.map((day, i) => ({ day, o: close(i) * 0.999, h: close(i) * (1 + range / 2), l: close(i) * (1 - range / 2), c: close(i), v: vol(i) })))
}

// rolling average: NaN until the window is full, NaN across a gap
const r = rolling(Float64Array.from([1, 2, 3, NaN, 5, 6, 7]), 3)
assert.ok(Number.isNaN(r[1]))
assert.equal(r[2], 2)
assert.ok(Number.isNaN(r[4]), 'gap inside the window')
assert.equal(r[6], 6)

// percentiles ignore NaN
assert.deepEqual(percentileRanks([3, NaN, 1, 2]).map((x) => (Number.isNaN(x) ? 'x' : x)), [100, 'x', 0, 50])

// uptrend at $50, $50M a day: liquid, trend, near high; no breakout volume
const up = series((i) => 20 + i * 0.1)
const upInd = prepare(up)
const last = days.length - 1
const f = factorsAt(up, upInd, last, 95, true)!
assert.ok(f, 'scorable')
assert.equal(f.trend, true)
assert.equal(f.rs, true)
assert.equal(f.regime, true)
assert.equal(f.nearHigh, true)
assert.equal(f.volume, false, 'flat volume')
assert.equal(f.catalyst, false)
assert.equal(f.breakout, false, 'close never clears the prior highs (1% over each close)')
assert.equal(countOf(f), 4)
assert.equal(factorsAt(up, upInd, last, 50, false)!.rs, false, 'RS 50 is not a leader')
assert.ok(rsRaw(up, last) > 0)

// gates: too little history, too cheap, too thin
assert.equal(factorsAt(up, upInd, 200, 95, true), null, 'under 260 bars')
const cheap = series(() => 4)
assert.equal(factorsAt(cheap, prepare(cheap), last, 95, true), null, 'under $5')
const thin = series((i) => 20 + i * 0.1, () => 1000)
assert.equal(factorsAt(thin, prepare(thin), last, 95, true), null, 'under $26M a day')

// volume + catalyst: a 5% gap up on 3x volume 3 days ago, and 2x volume on an up day today
const gap = series((i) => (i >= last - 3 ? 60 : 50) + (i === last ? 1 : 0), (i) => (i === last - 3 ? 3e6 : i === last ? 2e6 : 1e6))
gap.o[last - 3] = 52.6
const gf = factorsAt(gap, prepare(gap), last, 95, true)!
assert.equal(gf.catalyst, true)
assert.equal(gf.volume, true)
assert.equal(gf.breakout, true, 'close 61 over the 20-day high 60.6')

// volatility contraction: wide ranges, then 10 quiet days
const vcp = onCalendar(days, days.map((day, i) => {
  const c = 50 + i * 0.05
  const w = i >= last - 10 ? 0.005 : 0.06
  return { day, o: c, h: c * (1 + w), l: c * (1 - w), c, v: 1e6 }
}))
assert.equal(factorsAt(vcp, prepare(vcp), last, 95, true)!.tight, true)
assert.equal(factorsAt(up, upInd, last, 95, true)!.tight, false, 'same range all along')

// regime from SPY
assert.equal(regimeOk(up, upInd, last), true)
const down = series((i) => 100 - i * 0.1)
assert.equal(regimeOk(down, prepare(down), last), false)

// forward return: next open to close h days later, minus cost
const fr = forwardRet(up, 300, 10)!
const want = (100 * (up.c[310] - up.o[301])) / up.o[301] - CFG.costPct
assert.ok(Math.abs(fr - want) < 1e-9)
assert.equal(forwardRet(up, last, 10), null, 'no future bars')

// trade rule: steady uptrend runs to the time limit; a crash stops out at the stop (or the open when it gaps under)
const t1 = tradeRule(up, upInd, 300)!
assert.equal(t1.reason, 'time')
assert.equal(t1.days, CFG.maxHold)
assert.ok(t1.retPct > 0)
const crash = series((i) => (i <= 301 ? 50 : 30))
const t2 = tradeRule(crash, prepare(crash), 300)!
assert.equal(t2.reason, 'stop')
assert.ok(t2.retPct < -30, 'gapped under the stop: filled at the open')

// statistics
assert.deepEqual(tradeStats([{ retPct: 2, r: 1, days: 1 }, { retPct: -1, r: -0.5, days: 3 }]), { n: 2, winRate: 50, profitFactor: 2, expectancy: 0.5, avgR: 0.25, avgDays: 2 })
const nw = neweyWest([1, 1, 1, 1], 2)
assert.equal(nw.mean, 1)
assert.ok(Math.abs(neweyWest([1, -1, 1, -1, 1, -1], 0).mean) < 1e-12)

// nightly list: >= 5 factors only, best first, grading later against SPY
const all = (n: number): Factors => Object.fromEntries(FACTORS.map((k, i) => [k, i < n])) as Factors
const list = buildList(days[300], [
  { symbol: 'AAA', f: all(5), close: 50, atr: 1, rs: 90 },
  { symbol: 'BBB', f: all(7), close: 20, atr: 0.5, rs: 80 },
  { symbol: 'CCC', f: all(3), close: 10, atr: 0.2, rs: 99 },
])
assert.deepEqual(list.picks.map((p) => p.symbol), ['BBB', 'AAA'])
assert.equal(list.picks[1].stop, 48)
assert.equal(list.counts[3] + list.counts[5] + list.counts[7], 3)
const spy = series((i) => 400 + i * 0.1)
const g = gradeList(list, days, new Map([['AAA', up], ['BBB', up]]), spy)
assert.ok(g.picks[0].r10 !== undefined && g.picks[0].r21 !== undefined)
assert.ok(Math.abs(g.picks[0].x10! - (g.picks[0].r10! - forwardRet(spy, 300, 10)!)) < 0.011)
const late = buildList(days[last - 2], [{ symbol: 'AAA', f: all(6), close: 50, atr: 1, rs: 90 }])
assert.equal(gradeList(late, days, new Map([['AAA', up]]), spy).picks[0].r10, undefined, 'too early to grade')

// ledger split: forward and in-sample kept apart, unscored rows left out
const row = (n: number, retPct: number, forward: boolean): LedgerRow => ({ id: `${n}${retPct}${forward}`, symbol: 'X', day: '2026-12-15', n, factors: [], retPct, forward })
const ls = ledgerSummary([row(5, 2, true), row(1, -1, true), row(-1, -5, true), row(4, 1, false)])
assert.equal(ls.forward.hi.n, 1)
assert.equal(ls.forward.lo.n, 1)
assert.equal(ls.inSample.hi.n, 1)
const rep = makeReport(null, g, [g], [row(5, 2, true)], true, '2026-12-14T00:00:00Z')
assert.equal(rep.shadowOnly, true)
assert.equal(rep.graded.h10.n, 2)
assert.deepEqual(parseReport(JSON.parse(JSON.stringify(rep))), JSON.parse(JSON.stringify(rep)))
assert.equal(parseReport({ generated: 'x' }), null)

// RSI(2): all up = 100, all down = 0, NaN before warm
const rUp = rsiWilder(Float64Array.from([1, 2, 3, 4]), 2)
assert.ok(Number.isNaN(rUp[1]))
assert.equal(rUp[3], 100)
assert.equal(rsiWilder(Float64Array.from([4, 3, 2, 1]), 2)[3], 0)

// pullback: uptrend leader, two down days at the end -> signal; then a bounce above SMA5 closes it
const dip = series((i) => (i >= last - 1 ? 20 + (last - 3) * 0.1 - (i - (last - 2)) * 1.5 : 20 + i * 0.1))
const dipInd = prepare(dip)
const dipRsi = rsiWilder(dip.c, 2)
assert.ok(dipRsi[last] < 10)
assert.equal(pullbackAt(dip, dipInd, dipRsi, last, 90), true)
assert.equal(pullbackAt(dip, dipInd, dipRsi, last, 50), false, 'not a leader')
assert.equal(pullbackAt(up, upInd, rsiWilder(up.c, 2), last, 90), false, 'no dip')
assert.equal(pullbackExit(dip, last), null, 'still open: no bars after the signal')
const v = series((i) => (i === 300 ? 40 : i === 301 ? 39 : i >= 302 ? 50 : 50))
const vx = pullbackExit(v, 300)!
assert.equal(vx.days, 2, 'first close above the previous high two days later')
assert.ok(vx.retPct > 0)
assert.deepEqual(pullbackStats([{ symbol: 'A', day: 'd', close: 1, rs: 90, rsi2: 5, retPct: 1, days: 2, vsSpy: 0.5 }, { symbol: 'B', day: 'd', close: 1, rs: 90, rsi2: 5 }]).n, 1)

console.log('confluence tests passed')
