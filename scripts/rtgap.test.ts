import assert from 'node:assert/strict'
import { fetchIexSnapshots, rtTag } from '../src/lib/rtGap'

const now = Date.parse('2026-12-14T15:00:00Z')
const snap = { latestTrade: { p: 10.3, t: '2026-12-14T14:59:30Z' } }
assert.deepEqual(rtTag(10, snap, now, now - 900_000), { px: 10.3, tradeAgeSec: 30, gapPct: 3, barAgeSec: 900 })
assert.equal(rtTag(10, null, now, null), null, 'no snapshot')
assert.equal(rtTag(0, snap, now, null), null, 'bad entry')
assert.equal(rtTag(10, { latestTrade: { p: 0, t: 'x' } }, now, null), null, 'bad trade')
assert.equal(rtTag(10, snap, now, null)?.barAgeSec, null)

let url = ''
const ok = (async (u: string) => ((url = u), { ok: true, json: async () => ({ AAA: snap }) })) as unknown as typeof fetch
assert.deepEqual(await fetchIexSnapshots(['AAA', 'AAA', 'BTC/USDT'], { keyId: 'k', secret: 's' }, ok), { AAA: snap })
assert.ok(url.includes('symbols=AAA&') && url.includes('feed=iex') && !url.includes('BTC'), 'one call, stocks only, iex feed')
let calls = 0
const count = (async () => (calls++, { ok: true, json: async () => ({}) })) as unknown as typeof fetch
assert.deepEqual(await fetchIexSnapshots([], { keyId: 'k', secret: 's' }, count), {})
assert.deepEqual(await fetchIexSnapshots(['A'], { keyId: '', secret: '' }, count), {})
assert.equal(calls, 0, 'no call without symbols or key')
const bad = (async () => ({ ok: false })) as unknown as typeof fetch
assert.deepEqual(await fetchIexSnapshots(['A'], { keyId: 'k', secret: 's' }, bad), {})
const boom = (async () => { throw new Error('net') }) as unknown as typeof fetch
assert.deepEqual(await fetchIexSnapshots(['A'], { keyId: 'k', secret: 's' }, boom), {})
console.log('rtgap tests passed')
