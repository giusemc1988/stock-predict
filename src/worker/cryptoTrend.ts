/**
 * Runs the crypto trend paper signal (src/lib/cryptoTrend.ts) once per UTC weekday inside the shadow cron invocation, so
 * the live cycle's subrequest budget is untouched. Writes only KV `crypto:trend` and `cryptoTrendLast`. Never trades.
 */
import type { AiRules } from '../lib/aiRules'
import { parseTrend, TREND_COINS, trendStep, trendText, trendWeight, type TrendCoin } from '../lib/cryptoTrend'
import { sendTelegram, type WorkerEnv } from './practiceCycle'

const DAY = 86_400_000
type Fetch = typeof fetch

async function yahoo(f: Fetch, coin: TrendCoin, query: string): Promise<[number, number][]> {
  const res = await f(`https://query1.finance.yahoo.com/v8/finance/chart/${coin}-USD?${query}`, { headers: { 'User-Agent': 'Mozilla/5.0 (arc-analyst practice)' }, signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`Yahoo ${coin} ${res.status}`)
  const r = ((await res.json()) as { chart?: { result?: { timestamp?: number[]; indicators: { quote: { close: (number | null)[] }[] } }[] } }).chart?.result?.[0]
  const close = r?.indicators.quote[0]?.close ?? []
  return (r?.timestamp ?? []).flatMap((t, i): [number, number][] => (close[i] != null ? [[t * 1000, close[i] as number]] : []))
}

/**
 * Finished daily closes (UTC days) and the price now. Yahoo, because Binance answers 403 to our server. Its daily feed
 * leaves the newest finished day empty, so the last days come from the hourly feed (close of the 23:00 bar).
 */
async function daily(f: Fetch, coin: TrendCoin, now: number): Promise<{ closes: number[]; price: number }> {
  const [days, hours] = await Promise.all([yahoo(f, coin, 'interval=1d&range=1y'), yahoo(f, coin, 'interval=1h&range=5d')])
  const today = Math.floor(now / DAY)
  const byDay = new Map(days.map(([t, c]) => [Math.floor(t / DAY), c]))
  for (const [t, c] of hours) if (new Date(t).getUTCHours() === 23) byDay.set(Math.floor(t / DAY), c)
  const last = hours[hours.length - 1]
  if (!last || now - last[0] > 2 * 3_600_000) throw new Error(`Yahoo ${coin}: price not current`)
  const closes = Array.from({ length: 200 }, (_, i) => byDay.get(today - 200 + i))
  const missing = closes.filter((c) => c == null).length
  if (missing) throw new Error(`Yahoo ${coin}: ${missing} daily closes missing`)
  return { closes: closes as number[], price: last[1] }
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
