// Atlas ledger vs SPY (v2.0.48): pure helpers, no network. scripts/ledger.mjs feeds them SPY 15-minute bars.
// A trade is compared with SPY over exactly the minutes it was open, after Atlas's own costs (SPY gets none).

const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null)
export const BAR_SEC = 900

/** Bars as { time (seconds, bar start), close }, oldest first, one per time; later lists win on a tie. */
export function mergeBars(...lists) {
  const m = new Map()
  for (const l of lists) for (const b of Array.isArray(l) ? l : []) if (num(b?.time) != null && num(b?.close) != null) m.set(b.time, { time: b.time, close: b.close })
  return [...m.values()].sort((a, b) => a.time - b.time)
}

/** Yahoo chart JSON -> bars. */
export function yahooBars(j) {
  const r = j?.chart?.result?.[0]
  const t = r?.timestamp ?? []
  const c = r?.indicators?.quote?.[0]?.close ?? []
  return mergeBars(t.map((time, i) => ({ time, close: c[i] })))
}

/** SPY price at a moment (ms): the close of the last bar that had ended by then; null before the bars start. */
export function spyAt(bars, ms) {
  const t = ms / 1000 - BAR_SEC
  let lo = 0
  let hi = bars.length - 1
  let at = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (bars[mid].time <= t) {
      at = mid
      lo = mid + 1
    } else hi = mid - 1
  }
  return at < 0 ? null : bars[at].close
}

/** Atlas vs SPY over the same trades and minutes. `start` = paper account size in dollars. */
export function spyCompare(trades, bars, start = 100_000) {
  const rows = []
  let net = 0
  for (const t of trades) {
    net += num(t.pnl) ?? 0
    const a = spyAt(bars, t.openedAt)
    const b = spyAt(bars, t.closedAt)
    const ret = num(t.retPct)
    const notional = num(t.qty) != null && num(t.entry) != null ? t.qty * t.entry : null
    if (a == null || b == null || ret == null || notional == null) continue
    const spy = (b / a - 1) * 100
    rows.push({ ret, spy, ex: ret - spy, pnl: num(t.pnl) ?? 0, spyUsd: (notional * spy) / 100 })
  }
  const n = rows.length
  const mean = (f) => (n ? rows.reduce((s, r) => s + f(r), 0) / n : 0)
  const ex = mean((r) => r.ex)
  const sd = n > 1 ? Math.sqrt(rows.reduce((s, r) => s + (r.ex - ex) ** 2, 0) / (n - 1)) : 0
  const tStat = sd > 0 ? ex / (sd / Math.sqrt(n)) : 0
  const first = trades.length ? Math.min(...trades.map((t) => t.openedAt)) : null
  const last = trades.length ? Math.max(...trades.map((t) => t.closedAt)) : null
  const s0 = first != null ? spyAt(bars, first) : null
  const s1 = last != null ? spyAt(bars, last) : null
  const r2 = (x) => +x.toFixed(2)
  const r3 = (x) => +x.toFixed(3)
  return {
    covered: n,
    of: trades.length,
    avgTradePct: r3(mean((r) => r.ret)),
    avgSpyPct: r3(mean((r) => r.spy)),
    avgExcessPct: r3(ex),
    tStat: r2(tStat),
    atlasUsd: r2(rows.reduce((s, r) => s + r.pnl, 0)),
    sameMoneyInSpyUsd: r2(rows.reduce((s, r) => s + r.spyUsd, 0)),
    accountPct: r2((net / start) * 100),
    spyBuyHoldPct: s0 != null && s1 != null ? r2((s1 / s0 - 1) * 100) : null,
    from: first != null ? new Date(first).toISOString().slice(0, 10) : null,
    to: last != null ? new Date(last).toISOString().slice(0, 10) : null,
  }
}

/** Ledger section. Beating SPY needs avg excess above 0 with t >= 2 (same bar as the go-live gate line). */
export function spyMarkdown(v, last50) {
  if (!v.covered) return `\n## vs SPY\nNo SPY bars cover these trades yet.\n`
  const line = (x) => `avg per trade ${x.avgTradePct}% vs SPY ${x.avgSpyPct}% in the same minutes = **${x.avgExcessPct >= 0 ? '+' : ''}${x.avgExcessPct}%** (t ${x.tStat}, ${x.covered} trades)`
  return (
    `\n## vs SPY (same dates and minutes, Atlas after costs)\n` +
    `- Whole account ${v.from} to ${v.to}: Atlas ${v.accountPct}% vs SPY buy-and-hold ${v.spyBuyHoldPct ?? 'n/a'}%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.\n` +
    `- Same money in SPY for the same minutes: Atlas $${v.atlasUsd} vs SPY $${v.sameMoneyInSpyUsd}.\n` +
    `- All: ${line(v)}.\n- Last 50: ${line(last50)}.\n` +
    `- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).\n`
  )
}
