import assert from 'node:assert/strict'
import { DEFAULT_AI_RULES, RULE_FIELDS } from '../src/lib/aiRules'
import { parseTrend, TREND_COST, trendStep, trendText, trendWeight } from '../src/lib/cryptoTrend'
import { cryptoTrendGuarded, cryptoTrendStep } from '../src/worker/cryptoTrend'
import type { WorkerEnv } from '../src/worker/practiceCycle'

assert.equal(DEFAULT_AI_RULES.cryptoTrendSignal, true)
assert.ok(RULE_FIELDS.some((f) => f.key === 'cryptoTrendSignal' && f.en !== f.vi))

const up = Array.from({ length: 200 }, (_, i) => 100 + i)
assert.equal(trendWeight(up), 0.5)
assert.equal(trendWeight([...up].reverse()), 0)
assert.equal(trendWeight(up.slice(1)), null)
assert.equal(trendWeight([...up.slice(0, -1), NaN]), null)
// above two of the four averages: half of the coin's share
assert.equal(trendWeight([...Array(150).fill(200), ...Array(49).fill(100), 130]), 0.25)

// accounting: fee on the traded amount only, nothing traded when weights stay
const a = trendStep(null, '2027-01-04', { BTC: 100, ETH: 10 }, { BTC: 0.5, ETH: 0 })
assert.ok(a.changed && Math.abs(a.state.equity - (1000 - 500 * TREND_COST)) < 1e-9)
const b = trendStep(a.state, '2027-01-05', { BTC: 110, ETH: 10 }, { BTC: 0.5, ETH: 0 })
assert.ok(!b.changed && Math.abs(b.state.equity - (a.state.equity + 50)) < 1e-9 && b.state.changes === 1)
const c = trendStep(b.state, '2027-01-06', { BTC: 110, ETH: 10 }, { BTC: 0, ETH: 0 })
assert.ok(Math.abs(c.state.units.BTC) < 1e-12 && Math.abs(c.state.equity - (b.state.equity - 550 * TREND_COST)) < 1e-9)
assert.ok(Math.abs(b.state.holdEquity - 500 * (1 - TREND_COST) * 2.1) < 1e-9)
assert.ok(trendText(c.state, b.state.weights, { BTC: 110, ETH: 10 }).startsWith('🔴 GIẢM'))
assert.equal(parseTrend('{bad'), null)

// runner: once a day, unfinished bar never used for the signal, failed Telegram retried, bad state never overwritten
const DAY = 86_400_000
const now = Date.UTC(2027, 0, 4, 20, 1)
const today = Math.floor(now / DAY) * DAY
let calls = 0
let shift = 0
const f = (async () => {
  calls++
  return Response.json(Array.from({ length: 210 }, (_, i) => [today - (209 - i + shift) * DAY, '1', '1', '1', String(i === 209 ? 1 : 100 + i)]))
}) as unknown as typeof fetch
const kv = new Map<string, string>([['telegramConfig', '{"token":"t","chatId":"c"}']])
const env = { PRACTICE: { get: async (k: string) => kv.get(k) ?? null, put: async (k: string, v: string) => void kv.set(k, v), delete: async (k: string) => void kv.delete(k) } } as WorkerEnv
const sent: string[] = []
let ok = false
const send = async (t: string) => (sent.push(t), ok)
const rules = { cryptoTrendSignal: true, telegramNotifications: true }
await cryptoTrendStep(env, now, rules, f, send)
assert.equal(parseTrend(kv.get('crypto:trend')!)!.weights.BTC, 0.5) // today's crash to 1 is not a finished close
assert.ok(parseTrend(kv.get('crypto:trend')!)!.unsent && calls === 2)
ok = true
await cryptoTrendStep(env, now + 300_000, rules, f, send)
await cryptoTrendStep(env, now + 600_000, rules, f, send)
assert.ok(sent.length === 2 && calls === 2 && !parseTrend(kv.get('crypto:trend')!)!.unsent)
shift = 1
await assert.rejects(cryptoTrendStep(env, now + DAY, rules, f, send), /not current/)
kv.set('crypto:trend', '{bad')
await cryptoTrendGuarded(env, now, DEFAULT_AI_RULES)
assert.equal(kv.get('crypto:trend'), '{bad')
assert.ok(kv.get('cryptoTrendLast')!.includes('unreadable'))
assert.equal(await cryptoTrendStep(env, now, { ...rules, cryptoTrendSignal: false }, f, send), null)
console.log('crypto trend ok')
