import { emptyPractice, type PracticeState } from '../src/lib/practice'
import { mergeHistory, RESTORE_FLAG, restoreHistory } from '../src/worker/restoreHistory'
import assert from 'node:assert/strict'
import { DEFAULT_AI_RULES, RULE_FIELDS } from '../src/lib/aiRules'
import { parseTrend, TREND_COST, trendStep, trendText, trendWeight } from '../src/lib/cryptoTrend'
import { cryptoTrendGuarded, cryptoTrendStep } from '../src/worker/cryptoTrend'
import { loadState, type WorkerEnv } from '../src/worker/practiceCycle'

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
// like Yahoo: the daily feed has no value for yesterday, the hourly feed does
const f = (async (url: string) => {
  calls++
  const [step, n] = url.includes('interval=1d') ? [DAY, 366] : [3_600_000, 5 * 24]
  const end = (step === DAY ? today : now - (now % step)) - shift * DAY
  const ts = Array.from({ length: n }, (_, i) => end - (n - 1 - i) * step)
  const close = ts.map((t) => (step === DAY && t === today - DAY ? null : t >= today ? 1 : 1000 + (t - today) / DAY))
  return Response.json({ chart: { result: [{ timestamp: ts.map((t) => t / 1000), indicators: { quote: [{ close }] } }] } })
}) as unknown as typeof fetch
const kv = new Map<string, string>([['telegramConfig', '{"token":"t","chatId":"c"}']])
const env = { PRACTICE: { get: async (k: string) => kv.get(k) ?? null, put: async (k: string, v: string) => void kv.set(k, v), delete: async (k: string) => void kv.delete(k) } } as WorkerEnv
const sent: string[] = []
let ok = false
const send = async (t: string) => (sent.push(t), ok)
const rules = { cryptoTrendSignal: true, telegramNotifications: true }
await cryptoTrendStep(env, now, rules, f, send)
assert.equal(parseTrend(kv.get('crypto:trend')!)!.weights.BTC, 0.5) // today's crash to 1 is not a finished close
assert.ok(parseTrend(kv.get('crypto:trend')!)!.unsent && calls === 4)
ok = true
await cryptoTrendStep(env, now + 300_000, rules, f, send)
await cryptoTrendStep(env, now + 600_000, rules, f, send)
assert.ok(sent.length === 2 && calls === 4 && !parseTrend(kv.get('crypto:trend')!)!.unsent)
shift = 1
await assert.rejects(cryptoTrendStep(env, now + DAY, rules, f, send), /not current/)
kv.set('crypto:trend', '{bad')
await cryptoTrendGuarded(env, now, DEFAULT_AI_RULES)
assert.equal(kv.get('crypto:trend'), '{bad')
assert.ok(kv.get('cryptoTrendLast')!.includes('unreadable'))
assert.equal(await cryptoTrendStep(env, now, { ...rules, cryptoTrendSignal: false }, f, send), null)
// the account is never replaced by a new one when its saved state cannot be read
const store = (m: Record<string, string | Error>) =>
  ({ PRACTICE: { get: async (k: string) => { const v = m[k]; if (v instanceof Error) throw v; return v ?? null } } }) as unknown as WorkerEnv
assert.equal((await loadState(store({}))).trades.length, 0) // true first run
await assert.rejects(loadState(store({ state: new Error('KV down'), cronLast: '{}' })), /KV down/)
await assert.rejects(loadState(store({ cronLast: '{}' })), /missing/)
await assert.rejects(loadState(store({ state: '{"v":9}', cronLast: '{}' })), /not readable/)

// one-time merge of the lost history: nothing new is dropped, a lost write is tried again, then it stops
const acct = (ids: string[], realized: number, at: number) => ({ ...emptyPractice(), realized, trades: ids.map((id) => ({ id })), curve: [{ t: at, equity: 100_000 }, { t: at + 1, equity: 100_000 + realized }] }) as unknown as PracticeState
const oldAcct = acct(['a', 'b'], -600, 1)
const newAcct = acct(['c'], -50, 10)
const m = mergeHistory(oldAcct, newAcct)
assert.deepEqual(m.trades.map((t) => t.id), ['a', 'b', 'c'])
assert.ok(m.realized === -650 && m.curve.length === 3 && m.curve[2].equity === 99_350 && m.peak === 100_000)
const rs = new Map([['state', JSON.stringify(newAcct)]])
const renv = { PRACTICE: { get: async (k: string) => rs.get(k) ?? null, put: async (k: string, v: string) => void rs.set(k, v) } } as unknown as WorkerEnv
let gets = 0
const rf = (async () => (gets++, Response.json({ state: JSON.stringify(oldAcct) }))) as unknown as typeof fetch
await restoreHistory(renv, 1, (async () => new Response('', { status: 500 })) as unknown as typeof fetch)
assert.equal(JSON.parse(rs.get('state')!).trades.length, 1)
await restoreHistory(renv, 1, rf)
assert.ok(JSON.parse(rs.get('state')!).trades.length === 3 && !rs.has(RESTORE_FLAG) && JSON.parse(rs.get('state:before-restore')!).trades.length === 1)
rs.set('state', JSON.stringify(newAcct)) // a live cycle saved over it
await restoreHistory(renv, 2, rf)
await restoreHistory(renv, 3, rf)
await restoreHistory(renv, 4, rf)
assert.ok(JSON.parse(rs.get('state')!).trades.length === 3 && rs.has(RESTORE_FLAG) && gets === 3)
console.log('crypto trend ok')
