/**
 * One-time repair, approved by Chanh on 2026-12-23: the paper account was recreated empty on 2026-12-21, so its 500
 * older trades are merged back from the backup of 2026-12-20. Trades made since then are kept as they are.
 * Remove this file once `restoredHistory` is in KV. The account as it was just before is in `state:before-restore`.
 */
import { MAX_EVENTS, MAX_TRADES, parsePractice, REPORT_DAYS, type PracticeState } from '../lib/practice'
import type { WorkerEnv } from './practiceCycle'

export const RESTORE_FLAG = 'restoredHistory'
const BACKUP = 'https://raw.githubusercontent.com/giusemc1988/stock-predict/cabcc55753e2ea717a18841d6b30bdaadac3b776/backups/backup-2026-12-20/practice.json'

/** The older account continued by the newer one. The six positions open in the backup are left out: they never got an exit. */
export function mergeHistory(old: PracticeState, cur: PracticeState): PracticeState {
  const reports = { ...old.reports, ...cur.reports }
  for (const d of Object.keys(reports).sort().slice(0, -REPORT_DAYS)) delete reports[d]
  const moved = cur.curve.slice(1).map((c) => ({ t: c.t, equity: +(c.equity + old.realized).toFixed(2) }))
  return {
    ...cur,
    realized: old.realized + cur.realized,
    peak: Math.max(old.peak, cur.peak + old.realized),
    trades: [...old.trades, ...cur.trades].slice(-MAX_TRADES),
    events: [...cur.events, ...old.events].slice(0, MAX_EVENTS),
    curve: [...old.curve, ...moved].slice(-MAX_TRADES),
    reports,
    baseline: old.baseline && cur.baseline ? { ...cur.baseline, start: old.baseline.start, startAt: old.baseline.startAt } : cur.baseline,
  }
}

/** Marked done only when a later run reads the merged account back, so a cycle that saves over it leads to another try. */
export async function restoreHistory(env: WorkerEnv, now: number, f: typeof fetch = fetch): Promise<void> {
  try {
    if (await env.PRACTICE.get(RESTORE_FLAG)) return
    const res = await f(BACKUP, { signal: AbortSignal.timeout(15_000) })
    if (!res.ok) throw new Error(`backup ${res.status}`)
    const old = parsePractice(JSON.parse(((await res.json()) as { state: string }).state))
    const raw = await env.PRACTICE.get('state')
    const cur = raw ? parsePractice(JSON.parse(raw)) : null
    if (!old || !cur || !raw) throw new Error('account not readable')
    const last = old.trades[old.trades.length - 1].id
    if (cur.trades.some((t) => t.id === last)) {
      await env.PRACTICE.put(RESTORE_FLAG, JSON.stringify({ at: now, trades: cur.trades.length, realized: cur.realized }))
      return
    }
    await env.PRACTICE.put('state:before-restore', raw)
    await env.PRACTICE.put('state', JSON.stringify(mergeHistory(old, cur)))
  } catch (e) {
    console.log('Restore history error:', e instanceof Error ? e.message : e)
  }
}
