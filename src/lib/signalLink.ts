/**
 * Link from a Telegram signal to /signal.html: a chart of the trade with entry, TP, SL and the buy/sell points marked.
 * Everything the page needs is in the URL, so the link still works after the trade drops out of the saved state.
 */

/** The live app; Telegram links point here. */
export const APP_URL = 'https://stock-predict.chanhmn1011.workers.dev'

export interface SignalChart {
  symbol: string
  /** Bar size the signal was taken on, e.g. "15m". */
  tf: string
  entry: number
  stop: number
  target: number
  /** Chart bar time (unix seconds) of the buy. */
  at: number
  /** Set once the trade is closed. */
  exit?: number
  exitAt?: number
  exitReason?: string
  kind?: 'day' | 'long'
  /** The setup's real record when the signal was sent (src/lib/setupRecord.ts). */
  record?: { n: number; winRate: number | null; pf: number | null; grade: 'strong' | 'ok' | 'weak' | 'new' }
}

// 6 significant digits keeps the link short but exact enough for coins priced under a cent
const num = (n: number) => String(Number(n.toPrecision(6)))

export function signalUrl(s: SignalChart, base = APP_URL): string {
  const q = new URLSearchParams({ s: s.symbol, tf: s.tf, e: num(s.entry), sl: num(s.stop), tp: num(s.target), t: String(Math.round(s.at)) })
  if (s.kind) q.set('k', s.kind)
  if (s.record) q.set('rec', [s.record.n, s.record.winRate ?? '', s.record.pf ?? '', s.record.grade].join(','))
  if (s.exit != null && s.exitAt != null) {
    q.set('x', num(s.exit))
    q.set('xt', String(Math.round(s.exitAt)))
    if (s.exitReason) q.set('xr', s.exitReason)
  }
  return `${base}/signal.html?${q}`
}

const finite = (v: string | null) => (v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null)

/** Reads a signal link back; null if anything needed is missing or not a number. */
export function parseSignal(search: string): SignalChart | null {
  const q = new URLSearchParams(search)
  const symbol = (q.get('s') ?? '').trim().toUpperCase()
  const [entry, stop, target, at] = [finite(q.get('e')), finite(q.get('sl')), finite(q.get('tp')), finite(q.get('t'))]
  if (!/^[A-Z0-9.\-/]{1,20}$/.test(symbol) || entry == null || stop == null || target == null || at == null) return null
  const out: SignalChart = { symbol, tf: q.get('tf') || '15m', entry, stop, target, at }
  const k = q.get('k')
  if (k === 'day' || k === 'long') out.kind = k
  const rec = (q.get('rec') ?? '').split(',')
  if (rec.length === 4 && /^\d+$/.test(rec[0]) && ['strong', 'ok', 'weak', 'new'].includes(rec[3]))
    out.record = { n: Number(rec[0]), winRate: finite(rec[1]), pf: finite(rec[2]), grade: rec[3] as 'strong' | 'ok' | 'weak' | 'new' }
  const [exit, exitAt] = [finite(q.get('x')), finite(q.get('xt'))]
  if (exit != null && exitAt != null) {
    out.exit = exit
    out.exitAt = exitAt
    const xr = q.get('xr')
    if (xr && /^[a-z]{1,12}$/.test(xr)) out.exitReason = xr
  }
  return out
}

/** Reward to risk, e.g. 1.9 means the target is 1.9x as far as the stop. */
export const rewardRisk = (s: Pick<SignalChart, 'entry' | 'stop' | 'target'>) => {
  const risk = s.entry - s.stop
  return risk > 0 ? (s.target - s.entry) / risk : null
}

export interface Bar {
  time: number
  high: number
  low: number
  close: number
}

export type SignalStatus =
  | { kind: 'closed'; retPct: number }
  | { kind: 'hitTarget' | 'hitStop'; at: number }
  | { kind: 'open'; last: number; retPct: number }
  | { kind: 'noData' }

/**
 * Where the trade stands on the bars: closed (the link carries the exit), else the first bar after the buy that
 * touched TP or SL (both on one bar counts as SL, the cautious reading), else still open at the last close.
 */
export function signalStatus(s: SignalChart, bars: Bar[]): SignalStatus {
  if (s.exit != null) return { kind: 'closed', retPct: ((s.exit - s.entry) / s.entry) * 100 }
  const after = bars.filter((b) => b.time > s.at)
  for (const b of after) {
    if (b.low <= s.stop) return { kind: 'hitStop', at: b.time }
    if (b.high >= s.target) return { kind: 'hitTarget', at: b.time }
  }
  const last = bars[bars.length - 1]
  return last ? { kind: 'open', last: last.close, retPct: ((last.close - s.entry) / s.entry) * 100 } : { kind: 'noData' }
}
