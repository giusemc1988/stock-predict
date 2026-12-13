/**
 * Real-time check at entry (record only, never blocks a trade).
 *
 * Atlas decides on Yahoo 15-minute bars, which arrive about 15 minutes late. At the moment a stock position opens, one
 * batched call to Alpaca's free IEX snapshot endpoint gives the latest real trade, so we can store how far the price had
 * already moved (`gapPct`) and how old the Yahoo bar was (`barAgeSec`). The ledger can then show whether late entries
 * explain the 0% win rate of stop exits. Costs one subrequest, and only on runs that open a stock.
 */
export interface RtKeys {
  keyId: string
  secret: string
}

/** Stored on a new position as info.rt. */
export interface RtTag {
  /** Latest IEX trade price. */
  px: number
  /** Seconds between that trade and now (IEX trades only: thin names can look old). */
  tradeAgeSec: number
  /** (px - entry) / entry * 100: positive means the price already ran away from our entry. */
  gapPct: number
  /** Seconds between now and the end of the Yahoo bar the entry was based on. */
  barAgeSec: number | null
}

type Snapshots = Record<string, { latestTrade?: { p?: number; t?: string } } | null | undefined>

/** One call for all symbols. Returns {} on any failure (the key is never put in an error). */
export async function fetchIexSnapshots(symbols: string[], keys: RtKeys, f: typeof fetch = fetch): Promise<Snapshots> {
  const syms = [...new Set(symbols.filter((s) => s && !s.includes('/')))]
  if (!syms.length || !keys.keyId || !keys.secret) return {}
  try {
    const url = `https://data.alpaca.markets/v2/stocks/snapshots?symbols=${syms.map(encodeURIComponent).join(',')}&feed=iex`
    const res = await f(url, { headers: { 'APCA-API-KEY-ID': keys.keyId, 'APCA-API-SECRET-KEY': keys.secret }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return {}
    return (await res.json()) as Snapshots
  } catch {
    return {}
  }
}

/** Build the tag for one position, or null when there is no usable real-time price. barEndMs: close time of the last Yahoo bar used. */
export function rtTag(entry: number, snap: Snapshots[string], nowMs: number, barEndMs: number | null): RtTag | null {
  const p = snap?.latestTrade?.p
  const t = snap?.latestTrade?.t ? Date.parse(snap.latestTrade.t) : NaN
  if (!(entry > 0) || !(typeof p === 'number' && p > 0) || !Number.isFinite(t)) return null
  const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d
  return {
    px: p,
    tradeAgeSec: Math.max(0, Math.round((nowMs - t) / 1000)),
    gapPct: round(((p - entry) / entry) * 100, 3),
    barAgeSec: barEndMs == null ? null : Math.max(0, Math.round((nowMs - barEndMs) / 1000)),
  }
}
