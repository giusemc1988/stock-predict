import assert from 'node:assert/strict'
import { APP_URL, parseSignal, rewardRisk, signalStatus, signalUrl } from '../src/lib/signalLink'

const buy = { symbol: 'SOL/USDT', tf: '15m', entry: 106.05240613708496, stop: 104.83050041689454, target: 108.36900557490233, at: 1792085400, kind: 'day' as const }
const url = signalUrl(buy)
assert.ok(url.startsWith(`${APP_URL}/signal.html?`))
assert.ok(url.includes('s=SOL%2FUSDT') && url.includes('e=106.052') && url.includes('t=1792085400') && !url.includes('x='))
const back = parseSignal(url.split('?')[1])!
assert.equal(back.symbol, 'SOL/USDT')
assert.equal(back.entry, 106.052)
assert.equal(back.stop, 104.831)
assert.equal(back.kind, 'day')
assert.equal(back.exit, undefined)

// closed trade round-trips exit, its bar time and reason
const closed = parseSignal(new URL(signalUrl({ ...buy, exit: 105.9, exitAt: 1792096200, exitReason: 'stop' })).search)!
assert.equal(closed.exit, 105.9)
assert.equal(closed.exitAt, 1792096200)
assert.equal(closed.exitReason, 'stop')

// tiny coins keep their digits
assert.equal(parseSignal(new URL(signalUrl({ ...buy, symbol: 'PEPE/USDT', entry: 0.0000123456789, stop: 0.00001, target: 0.000015 })).search)!.entry, 0.0000123457)

// bad links are refused, not drawn wrong
assert.equal(parseSignal('s=AAPL&e=1&sl=0.9'), null)
assert.equal(parseSignal('s=<script>&e=1&sl=0.9&tp=1.2&t=1'), null)
assert.equal(parseSignal('s=AAPL&e=abc&sl=0.9&tp=1.2&t=1'), null)
assert.equal(parseSignal('s=AAPL&e=1&sl=0.9&tp=1.2&t=1&xr=<b>&x=1&xt=2')!.exitReason, undefined)

assert.equal(rewardRisk({ entry: 100, stop: 98, target: 104 }), 2)
assert.equal(rewardRisk({ entry: 100, stop: 100, target: 104 }), null)

// status on bars: only bars after the buy count; SL wins a bar that touched both
const s = { symbol: 'AAPL', tf: '15m', entry: 100, stop: 98, target: 104, at: 1000 }
const bar = (time: number, low: number, high: number, close = 100) => ({ time, low, high, close })
assert.deepEqual(signalStatus(s, [bar(1000, 90, 110), bar(1900, 99, 105)]), { kind: 'hitTarget', at: 1900 })
assert.deepEqual(signalStatus(s, [bar(1900, 97, 105)]), { kind: 'hitStop', at: 1900 })
assert.deepEqual(signalStatus(s, [bar(1900, 99, 101, 101)]), { kind: 'open', last: 101, retPct: 1 })
assert.deepEqual(signalStatus(s, []), { kind: 'noData' })
assert.equal(signalStatus({ ...s, exit: 103, exitAt: 2000 }, []).kind, 'closed')

console.log('signal link ok')
