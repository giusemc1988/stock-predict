import assert from 'node:assert/strict'
import { SHADOW_KRONOS_PCT, isMidday, shadowReport, shadowTag, tagOf } from '../src/lib/shadowFilters'
import { summaryText } from '../src/lib/telegramText'
import { classifyCatalyst } from '../src/lib/newsSentiment'
import { scanCycle } from '../src/lib/practiceScan'
import { DEFAULT_AI_RULES } from '../src/lib/aiRules'
import { emptyPractice } from '../src/lib/practice'
import { fetchAlpacaNewsDirect } from '../src/lib/newsProvider'

// rule 1 (#271): volume below 1.5x normal is skipped in shadow; unknown volume is not
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 0.4 }).pass, false)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 1 }).pass, false)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 1.5 }).pass, true)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: null }).pass, true)
// rule 2: watchlist day trades are skipped, watchlist long trades are not
assert.equal(shadowTag({ kind: 'day', source: 'watchlist', volVsAvg: 3 }).srcOk, false)
assert.equal(shadowTag({ kind: 'long', source: 'watchlist', volVsAvg: 3 }).pass, true)

// rule 4: Kronos objects to a 5-day forecast drop of 1% or more; no forecast is n/a; it never changes `pass`
assert.equal(SHADOW_KRONOS_PCT, -1)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, kronosPct: -3 }).kronos, 'against')
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, kronosPct: -3 }).pass, true)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, kronosPct: -0.4 }).kronos, 'ok')
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2 }).kronos, 'n/a')

// rule 5 (#271 (2)): a planned stop under 2% away is skipped in shadow; 2% or more passes; unknown passes
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, stopPct: 1.9 }).stopOk, false)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, stopPct: 1.9 }).pass, false)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, stopPct: 2 }).stopOk, true)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, stopPct: 2 }).pass, true)
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, stopPct: null }).stopOk, true)

const info = (pick: { source: string; volVsAvg: number | null }, shadow?: ReturnType<typeof shadowTag>) =>
  ({ verdict: 'BUY', score: 0, grade: null, tradeScore: null, regime: null, learner: 'n/a', reason: '', pick: { place: 1, of: 1, gainPct: 0, en: '', vi: '', ...pick }, ...(shadow ? { shadow } : {}) }) as never
const trades = [
  { pnl: 5, kind: 'day' as const, info: info({ source: 'gainer', volVsAvg: 2.5 }) },
  { pnl: -3, kind: 'day' as const, info: info({ source: 'gainer', volVsAvg: 0.3 }) },
  { pnl: -2, kind: 'day' as const, info: info({ source: 'watchlist', volVsAvg: 1.5 }) },
  // a live-tagged trade: its own tag wins over the pick info
  { pnl: 1, kind: 'day' as const, info: info({ source: 'gainer', volVsAvg: 0.1 }, shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 1.2 }, 'HOLD')) },
]
assert.equal(tagOf(trades[3]).pass, false) // stored tag graded vol at 1.2x: below the new 1.5x floor
assert.equal(tagOf(trades[3]).learner, 'HOLD') // the stored learner call survives
// a tag written before #271 has no stopOk and graded volume at 1.0x: it is rebuilt from the
// trade's entry/stop, keeping its learner call and Kronos verdict
const oldTag = shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2 }, 'BUY') as unknown as Record<string, unknown>
delete oldTag.stopOk
delete oldTag.stopPct
const stale = { pnl: -2, kind: 'day' as const, entry: 100, stop: 99, info: info({ source: 'gainer', volVsAvg: 2 }, oldTag as never) }
assert.equal(tagOf(stale).stopOk, false)
assert.equal(tagOf(stale).pass, false)
assert.equal(tagOf(stale).learner, 'BUY')
// midday tag (record only): 11:00-14:59 New York time, never part of pass
assert.equal(isMidday(Date.UTC(2026, 10, 11, 17, 0)), true) // 12:00 ET
assert.equal(isMidday(Date.UTC(2026, 10, 11, 14, 35)), false) // 09:35 ET
assert.equal(isMidday(Date.UTC(2026, 10, 11, 20, 30)), false) // 15:30 ET
assert.equal(isMidday(null), false)
assert.equal(shadowReport([stale]).tightStop.n, 1)
assert.equal(shadowReport([stale]).tightStop.net, -2)
const r = shadowReport(trades)
assert.deepEqual([r.keep.n, r.keep.net, r.skip.n, r.skip.net], [1, 5, 3, -4])
assert.deepEqual([r.lowVolume.n, r.watchlistDay.n, r.tightStop.n, r.live, r.learnerHold.n], [2, 1, 0, 1, 1])
// one live-tagged trade: the verdict uses only it (skipped by the new volume floor, and it won)
assert.match(r.vi, /^Lệnh mới \(1\): giữ 0 lệnh .*bỏ 1 lệnh .*chưa có ích/)
assert.match(shadowReport(trades.slice(0, 3)).vi, /^Lệnh cũ, chưa kiểm chứng: .*bỏ 2 lệnh .*có ích/)
assert.match(shadowReport([]).vi, /chưa có lệnh nào bị lọc/)

// the Kronos line counts live-tagged trades by objection; older trades without the field count as no forecast
const kt = (pnl: number, kronosPct: number | null) => ({ pnl, kind: 'day' as const, info: info({ source: 'gainer', volVsAvg: 2 }, shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, kronosPct })) })
const kr = shadowReport([kt(-4, -5), kt(-2, -2), kt(3, 1), kt(1, null), trades[0]])
assert.deepEqual([kr.kronosAgainst.n, kr.kronosAgainst.net, kr.kronosOk.n, kr.kronosNone], [2, -6, 1, 1])
assert.match(kr.kronosVi, /^Kronos phản đối 2 lệnh \(thắng 0%, −\$6\.00\) · không phản đối 1 lệnh \(thắng 100%, \+\$3\.00\) · 1 lệnh chưa có dự báo$/)
assert.match(shadowReport([trades[0]]).kronosVi, /chưa có dự báo cho lệnh nào/)

// catalyst tag: company-event headline in the last 24h, record only (never changes pass)
const nowC = Date.UTC(2026, 10, 19, 15, 0)
const hr = (h: number) => new Date(nowC - h * 3600_000).toISOString()
const c1 = classifyCatalyst([{ headline: 'Acme Q3 earnings beat, raises guidance', created_at: hr(3) }, { headline: 'Why did Acme jump?', created_at: hr(2) }], nowC)
assert.deepEqual([c1.hard, c1.kind, c1.fresh, c1.ageH], [true, 'earnings', 2, 2])
const c2 = classifyCatalyst([{ headline: 'Acme upgrade by Jefferies', created_at: hr(40) }, { headline: 'Is Acme outpacing peers?', created_at: hr(5) }], nowC)
assert.deepEqual([c2.hard, c2.kind, c2.fresh], [false, null, 1])
assert.deepEqual(classifyCatalyst([], nowC), { hard: false, kind: null, fresh: 0, ageH: null })
const ct = (pnl: number, catalyst: ReturnType<typeof classifyCatalyst>) => ({ pnl, kind: 'day' as const, info: info({ source: 'gainer', volVsAvg: 2 }, shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, catalyst })) })
const cr = shadowReport([ct(5, c1), ct(-3, c2), ct(-2, c2)])
assert.deepEqual([cr.catalystHard.n, cr.catalystHard.net, cr.catalystNone.n, cr.catalystNone.net], [1, 5, 2, -5])
assert.equal(shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2, catalyst: c1 }).pass, shadowTag({ kind: 'day', source: 'gainer', volVsAvg: 2 }).pass)

// the daily Telegram summary carries the line only when given
const report = { trades: 0, opened: 0, wins: 0, net: 0, lessons: [] } as never
assert.ok(summaryText({ day: '2026-11-02', report, trades: [], equity: 1, totalRetPct: 0, learning: '', brakes: '', shadow: r.vi }).includes('🧪 Chạy bóng'))
assert.ok(summaryText({ day: '2026-11-02', report, trades: [], equity: 1, totalRetPct: 0, learning: '', brakes: '', shadowKronos: kr.kronosVi }).includes('🔮 Kronos phản đối'))
assert.ok(!summaryText({ day: '2026-11-02', report, trades: [], equity: 1, totalRetPct: 0, learning: '', brakes: '' }).includes('🧪'))
// a real scan tags the positions it opens (synthetic 15m bars; trading itself is unchanged)
const now = Date.UTC(2026, 9, 28, 15, 0)
let opened = 0, tagged = 0, against = 0
for (let seed = 1; seed < 40 && !opened; seed++) {
  let x = seed * 7919, p = 100
  const rnd = () => ((x = (x * 48271) % 2147483647) / 2147483647)
  const bars = Array.from({ length: 200 }, (_, i) => { const o = p; p = p * (1 + (rnd() - 0.47) * 0.01); return { time: Math.floor(now / 1000) - (199 - i) * 900, open: o, high: Math.max(o, p) * 1.002, low: Math.min(o, p) * 0.998, close: p, volume: 1e6 * (0.5 + rnd() * 2) } })
  const r = await scanCycle({ markets: [{ symbol: 'TEST', asset: 'stock', source: 'gainer' } as never], fetchBars: async () => bars, rules: { ...DEFAULT_AI_RULES, dataGuardOn: false, practiceMinStop2: false, practiceVolFloor15: false }, journal: [], killSwitch: false, maxTradesPerDay: 50, lastBars: {}, now, dayEnd: now + 3 * 3600_000, sourceFor: () => 'Yahoo Finance', skills: [], kronosPct: { TEST: -3 } } as never)
  const s = r.apply(emptyPractice())
  opened += s.open.length; tagged += s.open.filter((q) => q.info.shadow).length
  against += s.open.filter((q) => q.info.shadow?.kronos === 'against').length
}
assert.ok(opened > 0, 'synthetic scan should open a position')
assert.equal(tagged, opened, 'every position a scan opens carries a shadow tag')

assert.equal(against, opened, 'a Kronos forecast of -3% marks the buy as objected')

// v2.0.48: the cron passes its own news fetch (the relative /api/news call fails on the server), so catalyst tags record
let newsOpened = 0, newsTagged = 0, newsCount = { checked: 0, found: 0 }
const hl = [{ id: '1', headline: 'TEST Q3 earnings beat, raises guidance', created_at: new Date(now - 3 * 3600_000).toISOString(), url: '' }]
for (let seed = 1; seed < 40 && !newsOpened; seed++) {
  let x = seed * 7919, p = 100
  const rnd = () => ((x = (x * 48271) % 2147483647) / 2147483647)
  const bars = Array.from({ length: 200 }, (_, i) => { const o = p; p = p * (1 + (rnd() - 0.47) * 0.01); return { time: Math.floor(now / 1000) - (199 - i) * 900, open: o, high: Math.max(o, p) * 1.002, low: Math.min(o, p) * 0.998, close: p, volume: 1e6 * (0.5 + rnd() * 2) } })
  const r = await scanCycle({ markets: [{ symbol: 'TEST', asset: 'stock', source: 'gainer' } as never], fetchBars: async () => bars, fetchNews: async () => hl, rules: { ...DEFAULT_AI_RULES, dataGuardOn: false, practiceMinStop2: false, practiceVolFloor15: false }, journal: [], killSwitch: false, maxTradesPerDay: 50, lastBars: {}, now, dayEnd: now + 3 * 3600_000, sourceFor: () => 'Yahoo Finance', skills: [] } as never)
  newsCount = r.news ?? newsCount
  const s = r.apply(emptyPractice())
  newsOpened += s.open.length; newsTagged += s.open.filter((q) => q.info.shadow?.catalyst?.hard && q.info.shadow.catalyst.kind === 'earnings').length
}
assert.ok(newsOpened > 0, 'synthetic scan with news should open a position')
assert.equal(newsTagged, newsOpened, 'the injected news fetch reaches the catalyst tag')
assert.deepEqual(newsCount, { checked: 1, found: 1 })

// direct Alpaca call: key in headers only, empty on error or with no key
let seenUrl = '', seenKey = ''
const fakeFetch = (async (u: string, init: { headers: Record<string, string> }) => { seenUrl = u; seenKey = init.headers['APCA-API-KEY-ID']; return new Response(JSON.stringify({ news: [...hl, ...hl, ...hl, ...hl, ...hl, ...hl] })) }) as unknown as typeof fetch
assert.equal((await fetchAlpacaNewsDirect('TEST', { keyId: 'PKX', secret: 's' }, fakeFetch)).length, 5)
assert.ok(seenUrl.includes('symbols=TEST') && !seenUrl.includes('PKX'))
assert.equal(seenKey, 'PKX')
assert.deepEqual(await fetchAlpacaNewsDirect('TEST', { keyId: '', secret: '' }, fakeFetch), [])
assert.deepEqual(await fetchAlpacaNewsDirect('TEST', { keyId: 'PKX', secret: 's' }, (async () => new Response('no', { status: 403 })) as unknown as typeof fetch), [])

console.log('shadow ok')
