import assert from 'node:assert/strict'
import type { PracticeTrade } from '../src/lib/practice'
import { gradeOf, recordLines, RECORD_WINDOW, setupKeyOf, setupRecord } from '../src/lib/setupRecord'
import { buyText } from '../src/lib/telegramText'
import { parseSignal, signalUrl } from '../src/lib/signalLink'

const tr = (pnl: number, o: Partial<PracticeTrade> = {}) => ({ symbol: 'AAPL', kind: 'day', asset: 'stock', pnl, retPct: pnl / 10, info: { pick: { source: 'gainer' } }, ...o }) as unknown as PracticeTrade

// grade: under 30 trades is never strong, whatever the numbers
assert.equal(gradeOf(29, 5), 'new')
assert.equal(gradeOf(30, 1.31), 'strong')
assert.equal(gradeOf(30, 1.3), 'ok')
assert.equal(gradeOf(30, 0.99), 'weak')
assert.equal(gradeOf(40, null), 'strong')

// only the same kind + source + asset count; crypto is its own setup even with the same source
const key = setupKeyOf(tr(0))
assert.deepEqual(key, { kind: 'day', source: 'gainer', asset: 'stock' })
assert.equal(setupKeyOf(tr(0, { symbol: 'SOL/USDT', asset: undefined })).asset, 'crypto')
const trades = [...Array(20)].map(() => tr(20)).concat([...Array(20)].map(() => tr(-10)), [tr(500, { symbol: 'BTC/USDT', asset: 'crypto' }), tr(500, { kind: 'long' }), tr(500, { info: { pick: { source: 'active' } } } as Partial<PracticeTrade>)])
const r = setupRecord(trades, key)
assert.equal(r.n, 40)
assert.equal(r.winRate, 50)
assert.equal(r.pf, 2)
assert.equal(r.grade, 'strong')
assert.equal(r.avgRetPct, 0.5)

// only the last RECORD_WINDOW trades: an old good run can't hide a bad patch
const old = [...Array(RECORD_WINDOW)].map(() => tr(50)).concat([...Array(RECORD_WINDOW)].map((_, i) => tr(i % 2 ? 5 : -10)))
assert.equal(setupRecord(old, key).grade, 'weak')

assert.deepEqual(setupRecord([], key), { n: 0, winRate: null, pf: null, avgRetPct: null, grade: 'new' })

const lines = recordLines(key, r)
assert.equal(lines[0], '📊 Setup trong ngày · cổ phiếu · mã tăng mạnh: 40 lệnh, thắng 50%, PF 2, TB +0,5%/lệnh')
assert.ok(lines[1].startsWith('🏷️ ⭐ MẠNH'))
assert.ok(recordLines(key, setupRecord([], key))[0].endsWith('chưa có lệnh nào đóng'))

// buy text: star in the title only when strong, record lines before the reason
const at = Date.UTC(2026, 9, 16, 15, 30)
const msg = buyText({ symbol: 'NVDA', qty: 1, entry: 100, stop: 98, target: 104, reason: 'lý do', at, record: lines, strong: true })
assert.ok(msg.startsWith('🟢 MUA NVDA (trong ngày) ⭐\n'))
assert.ok(msg.indexOf('📊 Setup') < msg.indexOf('💬 lý do'))
assert.ok(!buyText({ symbol: 'NVDA', qty: 1, entry: 100, stop: 98, target: 104, reason: 'x', at, record: lines, strong: false }).includes('⭐\n'))

// the record rides in the chart link
const back = parseSignal(new URL(signalUrl({ symbol: 'NVDA', tf: '15m', entry: 100, stop: 98, target: 104, at: 1, record: { n: 40, winRate: 50, pf: 2, grade: 'strong' } })).search)!
assert.deepEqual(back.record, { n: 40, winRate: 50, pf: 2, grade: 'strong' })
assert.deepEqual(parseSignal(new URL(signalUrl({ symbol: 'NVDA', tf: '15m', entry: 100, stop: 98, target: 104, at: 1, record: { n: 3, winRate: 100, pf: null, grade: 'new' } })).search)!.record, { n: 3, winRate: 100, pf: null, grade: 'new' })
assert.equal(parseSignal('s=A&e=1&sl=0.9&tp=1.2&t=1&rec=1,2,3,evil')!.record, undefined)

console.log('setup record ok')
