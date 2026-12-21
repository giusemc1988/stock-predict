// Atlas signal chart (signal.html): opened from the link in a Telegram buy/sell alert.
// Candles from /api/signal/bars (the same Yahoo 15m feed the cron trades on), with entry, TP and SL lines and the
// buy/sell points marked, so the signal can be checked on the chart before acting on it. Paper trading only.
import { CandlestickSeries, ColorType, TickMarkType, createChart, createSeriesMarkers, LineStyle, type SeriesMarker, type Time, type UTCTimestamp } from 'lightweight-charts'
import { parseSignal, rewardRisk, signalStatus, type SignalChart, type SignalStatus } from '../lib/signalLink'
import { exitVi } from '../lib/telegramText'
import './signal.css'

type Lang = 'vi' | 'en'
const lang: Lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'vi'

const T = {
  vi: {
    bad: 'Link tín hiệu không đúng hoặc thiếu thông tin.',
    buy: 'MUA',
    sell: 'BÁN',
    day: 'trong ngày',
    long: 'dài hạn',
    entry: 'Giá vào',
    target: 'Chốt lời',
    stop: 'Cắt lỗ',
    rr: 'Lời/lỗ',
    loading: 'Đang tải chart…',
    noBars: 'Không tải được nến (Yahoo). Các mức giá vẫn đúng.',
    closed: 'Đã đóng',
    hitTarget: 'Đã chạm chốt lời',
    hitStop: 'Đã chạm cắt lỗ',
    open: 'Đang mở · giá hiện tại',
    paper: 'Lệnh tập (paper), không phải lời khuyên đầu tư. Giờ Chicago.',
    exitAt: 'Thoát',
    rec: (n: number, wr: string, pf: string) => `Setup này: ${n} lệnh, thắng ${wr}, ${pf}`,
    grade: { strong: '⭐ MẠNH', ok: 'TRUNG BÌNH', weak: '⚠️ YẾU, đang lỗ sau phí', new: 'chưa đủ 30 lệnh' },
  },
  en: {
    bad: 'This signal link is wrong or incomplete.',
    buy: 'BUY',
    sell: 'SELL',
    day: 'day trade',
    long: 'long-term',
    entry: 'Entry',
    target: 'Take profit',
    stop: 'Stop loss',
    rr: 'Reward/risk',
    loading: 'Loading chart…',
    noBars: 'Could not load candles (Yahoo). The price levels are still right.',
    closed: 'Closed',
    hitTarget: 'Hit take profit',
    hitStop: 'Hit stop loss',
    open: 'Open · last price',
    paper: 'Practice (paper) trade, not investment advice. Chicago time.',
    exitAt: 'Exit',
    rec: (n: number, wr: string, pf: string) => `This setup: ${n} trades, ${wr} won, ${pf}`,
    grade: { strong: '⭐ STRONG', ok: 'AVERAGE', weak: '⚠️ WEAK, losing after costs', new: 'under 30 trades' },
  },
}[lang]

const COLORS = { up: '#0ecb81', down: '#f6465d', entry: '#4fd1ff', text: '#c9d6e8', grid: 'rgba(120,150,190,0.08)' }
const TZ = 'America/Chicago'

const price = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n < 1 ? 4 : 2, maximumFractionDigits: n < 1 ? 6 : 2 })}`
const pct = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(2)}%`
const clock = (sec: number, withDate = true) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false, ...(withDate ? { day: '2-digit', month: '2-digit' } : {}) }).format(sec * 1000)

const day = (sec: number) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: '2-digit' }).format(sec * 1000)

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) {
  const n = document.createElement(tag)
  n.className = cls
  if (text != null) n.textContent = text
  return n
}

function tile(label: string, value: string, sub: string, tone: string) {
  const t = el('div', `sg-tile ${tone}`)
  t.append(el('span', 'sg-label', label), el('b', 'sg-value', value), el('span', 'sg-sub', sub))
  return t
}

function statusText(st: SignalStatus, s: SignalChart): { text: string; tone: string } {
  if (st.kind === 'closed') return { text: `${T.closed}: ${price(s.exit!)} (${pct(st.retPct)})${s.exitReason ? ` · ${lang === 'vi' ? exitVi(s.exitReason) : s.exitReason}` : ''}`, tone: st.retPct > 0 ? 'up' : 'down' }
  if (st.kind === 'hitTarget') return { text: `${T.hitTarget} · ${clock(st.at)}`, tone: 'up' }
  if (st.kind === 'hitStop') return { text: `${T.hitStop} · ${clock(st.at)}`, tone: 'down' }
  if (st.kind === 'open') return { text: `${T.open} ${price(st.last)} (${pct(st.retPct)})`, tone: st.retPct >= 0 ? 'up' : 'down' }
  return { text: T.noBars, tone: 'muted' }
}

async function loadBars(symbol: string) {
  const res = await fetch(`/api/signal/bars?symbol=${encodeURIComponent(symbol)}`)
  const body = (await res.json().catch(() => null)) as { candles?: { time: number; open: number; high: number; low: number; close: number }[] } | null
  if (!res.ok || !body?.candles?.length) throw new Error('no bars')
  return body.candles
}

function render(root: HTMLElement, s: SignalChart) {
  document.title = `${s.symbol} · Atlas`
  const head = el('header', 'sg-head')
  const side = s.exit != null ? T.sell : T.buy
  head.append(el('h1', 'sg-sym', s.symbol), el('span', `sg-side ${s.exit != null ? 'down' : 'up'}`, side), el('span', 'sg-kind', `${s.kind === 'long' ? T.long : T.day} · ${s.tf}`))
  const rr = rewardRisk(s)
  const tiles = el('div', 'sg-tiles')
  tiles.append(
    tile(T.entry, price(s.entry), clock(s.at), 'entry'),
    tile(T.target, price(s.target), pct(((s.target - s.entry) / s.entry) * 100), 'up'),
    tile(T.stop, price(s.stop), pct(((s.stop - s.entry) / s.entry) * 100), 'down'),
    tile(T.rr, rr != null ? `1 : ${rr.toFixed(1)}` : '—', s.exitAt != null ? `${T.exitAt} ${clock(s.exitAt)}` : '', 'muted'),
  )
  const status = el('div', 'sg-status muted', T.loading)
  const r = s.record
  const record = r
    ? el('div', `sg-status ${r.grade === 'strong' ? 'up' : r.grade === 'weak' ? 'down' : 'muted'}`, `${T.rec(r.n, r.winRate == null ? '—' : `${r.winRate}%`, r.pf == null ? 'PF —' : `PF ${r.pf}`)} · ${T.grade[r.grade]}`)
    : null
  const chartBox = el('div', 'sg-chart')
  root.append(head, tiles, ...(record ? [record] : []), status, chartBox, el('p', 'sg-foot', T.paper))

  const chart = createChart(chartBox, {
    autoSize: true,
    layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: COLORS.text, fontFamily: 'Inter, system-ui, sans-serif' },
    grid: { vertLines: { color: COLORS.grid }, horzLines: { color: COLORS.grid } },
    rightPriceScale: { borderVisible: false },
    timeScale: { borderVisible: false, timeVisible: true, tickMarkFormatter: (t: Time, type: TickMarkType) => (type <= TickMarkType.DayOfMonth ? day(t as number) : clock(t as number, false)) },
    localization: { timeFormatter: (t: Time) => clock(t as number) },
  })
  const candles = chart.addSeries(CandlestickSeries, { upColor: COLORS.up, downColor: COLORS.down, borderVisible: false, wickUpColor: COLORS.up, wickDownColor: COLORS.down, priceLineVisible: false })
  const line = (p: number, color: string, title: string, style: LineStyle) => candles.createPriceLine({ price: p, color, lineWidth: 2, lineStyle: style, axisLabelVisible: true, title })
  line(s.target, COLORS.up, `TP ${pct(((s.target - s.entry) / s.entry) * 100)}`, LineStyle.Dashed)
  line(s.entry, COLORS.entry, T.entry, LineStyle.Solid)
  line(s.stop, COLORS.down, `SL ${pct(((s.stop - s.entry) / s.entry) * 100)}`, LineStyle.Dashed)
  if (s.exit != null) line(s.exit, s.exit >= s.entry ? COLORS.up : COLORS.down, T.exitAt, LineStyle.Dotted)
  const markers = createSeriesMarkers(candles, [])

  const refresh = async () => {
    try {
      const bars = await loadBars(s.symbol)
      candles.setData(bars.map((b) => ({ ...b, time: b.time as UTCTimestamp })))
      // markers sit on the nearest bar at or before their time, so a link from a slightly different feed still lands
      const snap = (t: number) => (bars.filter((b) => b.time <= t).pop() ?? bars[0]).time as UTCTimestamp
      const m: SeriesMarker<Time>[] = [{ time: snap(s.at), position: 'belowBar', color: COLORS.up, shape: 'arrowUp', text: `${T.buy} ${price(s.entry)}` }]
      if (s.exit != null && s.exitAt != null) m.push({ time: snap(s.exitAt), position: 'aboveBar', color: s.exit >= s.entry ? COLORS.up : COLORS.down, shape: 'arrowDown', text: `${T.sell} ${price(s.exit)}` })
      markers.setMarkers(m.sort((a, b) => (a.time as number) - (b.time as number)))
      const i = Math.max(0, bars.findIndex((b) => b.time >= s.at))
      chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, i - 50), to: Math.min(bars.length + 4, Math.max(i + 30, bars.length + 2)) })
      const st = statusText(signalStatus(s, bars), s)
      status.textContent = st.text
      status.className = `sg-status ${st.tone}`
      return s.exit == null
    } catch {
      status.textContent = T.noBars
      status.className = 'sg-status muted'
      return false
    }
  }
  void refresh().then((live) => {
    // an open trade keeps its last price fresh while the page is open
    if (live) setInterval(() => void refresh(), 60_000)
  })
}

const root = document.getElementById('app')!
root.className = 'sg'
const sig = parseSignal(location.search)
if (sig) render(root, sig)
else root.append(el('p', 'sg-status down', T.bad))
