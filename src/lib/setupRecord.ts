/**
 * Real track record of a setup, shown on each Telegram buy so a signal can be judged by what the same kind of trade
 * actually did. Setup = day/long + where the pick came from + stock/crypto (crypto and stocks behave too differently to
 * share one record). Only Atlas's own closed paper trades count, after costs. Nothing here changes what Atlas buys.
 */
import type { PracticeTrade } from './practice'

/** A setup is marked strong only with at least STRONG_N closed trades and a profit factor above STRONG_PF. */
export const STRONG_N = 30
export const STRONG_PF = 1.3
/** Weak: enough trades and a profit factor under 1 (it loses money after costs). */
export const WEAK_PF = 1
/** Only the most recent trades of a setup count, so an old good run can't hide a bad patch. */
export const RECORD_WINDOW = 100

export type SetupGrade = 'strong' | 'ok' | 'weak' | 'new'

export interface SetupKey {
  kind: 'day' | 'long'
  source: string
  asset: 'stock' | 'crypto'
}

export interface SetupRecord {
  n: number
  /** % of trades that made money */
  winRate: number | null
  /** gross wins / gross losses; null with no losses yet */
  pf: number | null
  /** average return per trade after costs, % */
  avgRetPct: number | null
  grade: SetupGrade
}

const assetOf = (t: { asset?: string; symbol: string }) => (t.asset === 'crypto' || t.symbol.includes('/') ? 'crypto' : 'stock')
export const setupKeyOf = (t: { kind?: 'day' | 'long'; asset?: string; symbol: string; info?: { pick?: { source?: string } } }): SetupKey => ({
  kind: t.kind ?? 'day',
  source: t.info?.pick?.source ?? 'chart',
  asset: assetOf(t),
})

export function gradeOf(n: number, pf: number | null): SetupGrade {
  if (n < STRONG_N) return 'new'
  if (pf == null || pf > STRONG_PF) return 'strong'
  return pf < WEAK_PF ? 'weak' : 'ok'
}

export function setupRecord(trades: PracticeTrade[], key: SetupKey): SetupRecord {
  const same = trades.filter((t) => {
    const k = setupKeyOf(t)
    return k.kind === key.kind && k.source === key.source && k.asset === key.asset
  }).slice(-RECORD_WINDOW)
  const n = same.length
  if (!n) return { n: 0, winRate: null, pf: null, avgRetPct: null, grade: 'new' }
  let gw = 0
  let gl = 0
  for (const t of same) t.pnl > 0 ? (gw += t.pnl) : (gl -= t.pnl)
  const pf = gl > 0 ? Math.round((gw / gl) * 100) / 100 : null
  const winRate = Math.round((same.filter((t) => t.pnl > 0).length / n) * 100)
  const avgRetPct = Math.round((same.reduce((a, t) => a + t.retPct, 0) / n) * 100) / 100
  return { n, winRate, pf, avgRetPct, grade: gradeOf(n, pf) }
}

const SOURCE_VI: Record<string, string> = { watchlist: 'danh sách theo dõi', gainer: 'mã tăng mạnh', active: 'mã giao dịch nhiều', loser: 'mã giảm mạnh', chart: 'chart' }
const GRADE_VI: Record<SetupGrade, string> = {
  strong: `⭐ MẠNH (PF trên ${String(STRONG_PF).replace('.', ',')} sau ${STRONG_N}+ lệnh)`,
  ok: 'TRUNG BÌNH (có lời nhưng chưa đủ mạnh)',
  weak: '⚠️ YẾU (setup này đang lỗ sau phí)',
  new: `CHƯA ĐỦ SỐ LIỆU (cần ${STRONG_N} lệnh)`,
}
export const gradeVi = (g: SetupGrade) => GRADE_VI[g]
export const setupNameVi = (k: SetupKey) => `${k.kind === 'long' ? 'dài hạn' : 'trong ngày'} · ${k.asset === 'crypto' ? 'crypto' : 'cổ phiếu'} · ${SOURCE_VI[k.source] ?? k.source}`

const dec = (x: number) => String(x).replace('.', ',')

/** One or two Telegram lines: the setup's record and its grade. */
export function recordLines(k: SetupKey, r: SetupRecord): string[] {
  const head = `📊 Setup ${setupNameVi(k)}: `
  if (!r.n) return [`${head}chưa có lệnh nào đóng`, `🏷️ ${gradeVi('new')}`]
  const pf = r.pf == null ? 'chưa thua lệnh nào' : `PF ${dec(r.pf)}`
  const avg = r.avgRetPct == null ? '' : `, TB ${r.avgRetPct >= 0 ? '+' : '−'}${dec(Math.abs(r.avgRetPct))}%/lệnh`
  return [`${head}${r.n} lệnh, thắng ${r.winRate}%, ${pf}${avg}`, `🏷️ ${gradeVi(r.grade)}`]
}
