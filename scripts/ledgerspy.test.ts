import assert from 'node:assert/strict'
// @ts-expect-error plain .mjs helper shared with scripts/ledger.mjs
import { mergeBars, spyAt, spyCompare, spyMarkdown, yahooBars } from './ledgerSpy.mjs'

// bars: one per 15 minutes from t0 (seconds), SPY 100 -> 101 -> 102 -> 99
const t0 = 1_795_000_000
const bars = mergeBars([{ time: t0, close: 100 }, { time: t0 + 900, close: 101 }], [{ time: t0 + 1800, close: 102 }, { time: t0 + 2700, close: 99 }, { time: t0 + 900, close: 101 }, { time: t0 + 3600, close: null }])
assert.equal(bars.length, 4, 'merged, deduped, bad closes dropped')
assert.deepEqual(bars.map((b: { time: number }) => b.time), [t0, t0 + 900, t0 + 1800, t0 + 2700])

// price at a moment = close of the last bar that had ENDED: at t0+900 only bar t0 has ended
assert.equal(spyAt(bars, (t0 + 900) * 1000), 100)
assert.equal(spyAt(bars, (t0 + 1799) * 1000), 100)
assert.equal(spyAt(bars, (t0 + 1800) * 1000), 101)
assert.equal(spyAt(bars, (t0 + 100) * 1000), null, 'before any bar ended')
assert.equal(spyAt(bars, (t0 + 99_000) * 1000), 99, 'after the last bar: last close')

// two trades: A +1% while SPY +2% (100 -> 102), B -1% while SPY -2.94% (102 -> 99)
const ms = (s: number) => (t0 + s) * 1000
const trades = [
  { openedAt: ms(900), closedAt: ms(2700), retPct: 1, pnl: 10, qty: 10, entry: 100 },
  { openedAt: ms(2700), closedAt: ms(3600), retPct: -1, pnl: -10, qty: 10, entry: 100 },
  { openedAt: ms(-5000), closedAt: ms(900), retPct: 5, pnl: 50, qty: 1, entry: 100 }, // before SPY bars: not covered
]
const v = spyCompare(trades, bars, 10_000)
assert.equal(v.covered, 2)
assert.equal(v.of, 3)
assert.equal(v.avgSpyPct, +((2 + (99 / 102 - 1) * 100) / 2).toFixed(3))
assert.equal(v.avgExcessPct, +(((1 - 2) + (-1 - (99 / 102 - 1) * 100)) / 2).toFixed(3))
assert.equal(v.atlasUsd, 0)
assert.equal(v.sameMoneyInSpyUsd, +((1000 * 2) / 100 + (1000 * (99 / 102 - 1) * 100) / 100).toFixed(2))
assert.equal(v.accountPct, 0.5, 'whole account counts every trade: +$50 on $10k')
assert.equal(v.spyBuyHoldPct, null, 'first trade opened before the bars start')

// markdown: says so when nothing is covered; otherwise shows the excess line
assert.ok(spyMarkdown(spyCompare([], bars), spyCompare([], bars)).includes('No SPY bars'))
assert.ok(spyMarkdown(v, v).includes('Same money in SPY'))

// Yahoo chart JSON
const y = yahooBars({ chart: { result: [{ timestamp: [t0, t0 + 900], indicators: { quote: [{ close: [500, null] }] } }] } })
assert.deepEqual(y, [{ time: t0, close: 500 }])
assert.deepEqual(yahooBars(null), [])

console.log('ledgerspy ok')
