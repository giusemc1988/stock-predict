/**
 * Runs the crypto trend paper signal (src/lib/cryptoTrend.ts) once per UTC weekday inside the shadow cron invocation, so
 * the live cycle's subrequest budget is untouched. Writes only KV `crypto:trend` and `cryptoTrendLast`. Never trades.
 */
import type { AiRules } from '../lib/aiRules'
import { parseTrend, TREND_COINS, trendStep, trendText, trendWeight, type TrendCoin } from '../lib/cryptoTrend'
import { sendTelegram, type WorkerEnv } from './practiceCycle'

const DAY = 86_400_000
type Fetch = typeof fetch

/** Finished daily closes and the price now. The last kline is today's unfinished one, so its close is the live price. */
async function daily(f: Fetch, coin: TrendCoin, now: number): Promise<{ closes: number[]; price: number }> {
  const res = await f(`https://data-api.binance.vision/api/v3/klines?symbol=${coin}USDT&interval=1d&limit=210`, { signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`Binance ${coin} ${res.status}`)
  const rows = (await res.json()) as [number, string, string, string, string][]
  const today = Math.floor(now / DAY) * DAY
  const last = rows[rows.length - 1]
  if (last?.[0] !== today || rows[rows.length - 2]?.[0] !== today - DAY) throw new Error(`Binance ${coin}: bars not current`)
  return { closes: rows.slice(0, -1).map((r) => Number(r[4])), price: Number(last[4]) }
}

export async function cryptoTrendStep(env: WorkerEnv, now: number, rules: Pick<AiRules, 'cryptoTrendSignal' | 'telegramNotifications'>, f: Fetch = fetch, send = sendTelegram): Promise<string | null> {
  if (!rules.cryptoTrendSignal) return null
  const day = new Date(now).toISOString().slice(0, 10)
  const raw = await env.PRACTICE.get('crypto:trend')
  const prev = parseTrend(raw)
  if (raw && !prev) throw new Error('crypto:trend is unreadable; left as is') // never restart the record over a bad read
  let s = prev
  let note: string | null = null
  if (prev?.day !== day) {
    const [btc, eth] = await Promise.all(TREND_COINS.map((c) => daily(f, c, now)))
    const [wb, we] = [trendWeight(btc.closes), trendWeight(eth.closes)]
    if (wb == null || we == null || !(btc.price > 0) || !(eth.price > 0)) throw new Error('crypto trend: history too short')
    const price = { BTC: btc.price, ETH: eth.price }
    const r = trendStep(prev, day, price, { BTC: wb, ETH: we })
    s = r.state
    if (r.changed) s.unsent = trendText(s, r.from, price)
    await env.PRACTICE.put('crypto:trend', JSON.stringify(s))
    note = `crypto trend ${day}: BTC ${wb}, ETH ${we}, equity ${s.equity.toFixed(2)} vs hold ${s.holdEquity.toFixed(2)}${r.changed ? ', changed' : ''}`
  }
  if (s?.unsent && rules.telegramNotifications) {
    const cfg = JSON.parse((await env.PRACTICE.get('telegramConfig')) ?? 'null') as { token?: string; chatId?: string } | null
    if (cfg?.token && cfg.chatId && (await send(s.unsent, cfg.token, cfg.chatId))) {
      delete s.unsent
      await env.PRACTICE.put('crypto:trend', JSON.stringify(s))
    }
  }
  return note
}

/** Called from scheduled(): never throws, so it cannot stop the shadow leads that run after it. */
export async function cryptoTrendGuarded(env: WorkerEnv, now: number, rules: AiRules): Promise<void> {
  try {
    const note = await cryptoTrendStep(env, now, rules)
    if (note) await env.PRACTICE.put('cryptoTrendLast', JSON.stringify({ at: now, ok: true, message: note }))
  } catch (e) {
    console.log('Crypto trend error:', e instanceof Error ? e.message : e)
    await env.PRACTICE.put('cryptoTrendLast', JSON.stringify({ at: now, ok: false, error: String(e).slice(0, 500) })).catch(() => {})
  }
}
