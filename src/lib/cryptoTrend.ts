/**
 * Crypto trend signal (paper only): how much of a BTC + ETH paper account is in the market. Each coin gets half the
 * account, in quarters: one quarter for each of the 20/50/100/200-day averages its last finished daily close is above.
 * Averages were fixed before the test (atlas/CRYPTO-TREND.md). Not a proven edge: it is forward-tested against holding.
 */
export const TREND_COINS = ['BTC', 'ETH'] as const
export type TrendCoin = (typeof TREND_COINS)[number]
export const TREND_SMAS = [20, 50, 100, 200]
/** Fee + spread per side, on the traded amount (Alpaca taker 0.25% + 0.05%). */
export const TREND_COST = 0.003
export const TREND_START = 1000

/** Share of the whole account (0 to 0.5) for one coin; closes are finished days, oldest first. Null when history is short. */
export function trendWeight(closes: number[]): number | null {
  const need = Math.max(...TREND_SMAS)
  if (closes.length < need || closes.slice(-need).some((c) => !(c > 0))) return null
  const last = closes[closes.length - 1]
  const above = TREND_SMAS.filter((n) => last > closes.slice(-n).reduce((a, b) => a + b, 0) / n).length
  return above / TREND_SMAS.length / TREND_COINS.length
}

type PerCoin = Record<TrendCoin, number>
export interface TrendState {
  /** Last UTC day handled. */
  day: string
  since: string
  /** Units held and cash of the paper account. */
  units: PerCoin
  cash: number
  /** Units of the yardstick: half BTC, half ETH bought on the first day and held. */
  hold: PerCoin
  weights: PerCoin
  equity: number
  holdEquity: number
  changes: number
  /** Telegram text not delivered yet; retried on the next tick. */
  unsent?: string
}

export function parseTrend(raw: string | null): TrendState | null {
  try {
    const s = JSON.parse(raw ?? 'null') as TrendState | null
    return s && typeof s.day === 'string' && Number.isFinite(s.cash) && TREND_COINS.every((c) => Number.isFinite(s.units?.[c]) && Number.isFinite(s.hold?.[c]) && Number.isFinite(s.weights?.[c])) ? s : null
  } catch {
    return null
  }
}

/** One day: mark to market, then trade only the coins whose weight changed. */
export function trendStep(prev: TrendState | null, day: string, price: PerCoin, target: PerCoin): { state: TrendState; from: PerCoin; changed: boolean } {
  const zero = (): PerCoin => ({ BTC: 0, ETH: 0 })
  const s: TrendState = prev
    ? structuredClone(prev)
    : {
        day, since: day, units: zero(), cash: TREND_START, weights: zero(), equity: TREND_START, holdEquity: TREND_START, changes: 0,
        hold: { BTC: (TREND_START / 2) * (1 - TREND_COST) / price.BTC, ETH: (TREND_START / 2) * (1 - TREND_COST) / price.ETH },
      }
  const from = { ...s.weights }
  const equity = s.cash + TREND_COINS.reduce((a, c) => a + s.units[c] * price[c], 0)
  let changed = false
  for (const c of TREND_COINS) {
    if (target[c] === from[c]) continue
    changed = true
    const delta = equity * target[c] - s.units[c] * price[c]
    s.units[c] += delta / price[c]
    s.cash -= delta + Math.abs(delta) * TREND_COST
  }
  s.weights = { ...target }
  s.day = day
  s.equity = s.cash + TREND_COINS.reduce((a, c) => a + s.units[c] * price[c], 0)
  s.holdEquity = TREND_COINS.reduce((a, c) => a + s.hold[c] * price[c], 0)
  if (changed) s.changes++
  return { state: s, from, changed }
}

const pct = (x: number) => `${(x * 100).toFixed(1).replace(/\.0$/, '').replace('.', ',')}%`
const ret = (x: number) => `${x >= TREND_START ? '+' : '−'}${pct(Math.abs(x / TREND_START - 1))}`
export function trendText(s: TrendState, from: PerCoin, price: PerCoin): string {
  const sum = (w: PerCoin) => w.BTC + w.ETH
  const up = sum(s.weights) > sum(from)
  const same = sum(s.weights) === sum(from)
  return [
    `${same ? '🔁 ĐỔI' : up ? '🟢 TĂNG' : '🔴 GIẢM'} tín hiệu xu hướng crypto (paper)`,
    ...TREND_COINS.map((c) => `${c} $${price[c].toLocaleString('en-US', { maximumFractionDigits: 0 })}: ${pct(from[c])} → ${pct(s.weights[c])} tài khoản tập`),
    `💵 Tiền mặt: ${pct(1 - sum(s.weights))}`,
    `📊 Từ ${s.since}: theo tín hiệu ${ret(s.equity)}, chỉ giữ BTC+ETH ${ret(s.holdEquity)} (đã trừ phí)`,
    '⚠️ Đang thử nghiệm, chưa chứng minh có lời.',
  ].join('\n')
}
