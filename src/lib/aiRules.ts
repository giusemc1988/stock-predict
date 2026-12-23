/**
 * The AI analyst's rules, editable in Settings > AI rules. Saved in this browser
 * only; every value is clamped on load so a bad saved value cannot break the app.
 */
import { useSyncExternalStore } from 'react'

export interface AiRules {
  verdictThreshold: number // % of the -100..100 analyst score needed for BUY or SELL
  noEdgeRule: boolean // size nothing when buy-and-hold beat the robot
  riskPerTradePct: number
  positionCapPct: number
  thinRecordCapPct: number
  minSample: number
  tradeScoreOn: boolean
  riskScoreSizing: boolean
  volatilityOn: boolean
  gatesOn: boolean
  maxDrawdownPct: number
  maxPositionPct: number
  maxTradesPerDay: number
  minScoreWarn: number
  autoLearn: boolean // 24/7 auto learning: replay old bars and test new ones as simulated paper trades
  watchlistScan: boolean // AI scan button in the watchlist; each row shows the AI's BUY/HOLD/SELL call
  aiPicksTab: boolean // the old separate AI Picks tab on the right (the watchlist scan replaces it)
  learnFromScanner: boolean // auto learning also studies the markets the practice scanner found (movers, penny, mid caps)
  learnEdgeMarginPct: number // learner needs this many points over always-buy before it says BUY
  practiceMode: boolean // AI paper-trades small on live data in its own practice account
  practiceSizePct: number // % of the practice account per trade
  practiceOnChart: boolean // show practice orders on the chart, with animation
  practiceFeed: boolean // pop-up notices for practice orders
  practiceDayOn: boolean // quick day trades, all closed before market close
  practiceDayTrades: number // day trades per day
  practiceLongOn: boolean // a longer-term trade held for days
  practiceLongTrades: number // long-term trades opened per day
  practiceHoldDays: number // longest a long-term trade is held
  practiceAutoPick: boolean // practice picks its own markets instead of trading the open chart
  practiceMovers: boolean // the picker also scans today's top gainers and most-traded stocks
  practiceServer: boolean // show the 24/7 server practice account (trades while the app is closed)
  practiceWatchlist: boolean // pin the markets practice is watching or trading at the top of the watchlist
  practiceFollow: boolean // the chart jumps to each new practice trade
  practiceUnlimited: boolean // practice trades every BUY the rules allow, with no per-day trade cap
  practiceDayLossOn: boolean // stop new practice buys for the day after a daily loss
  practiceDayLossPct: number // daily loss limit, % of the practice account
  practiceMaxOpen: number // open practice trades at most when unlimited (replaces the 8-position cap for practice)
  practicePenny: boolean // practice may trade stocks from $1 to $5 (liquid ones only; smaller size, higher costs)
  practiceInPanels: boolean // list practice positions and orders in the Positions, Open orders and History tabs
  dataGuardOn: boolean // block new AI entries on simulated or stale data
  maxDataAgeMin: number // oldest bar close allowed for a new entry (at least one bar)
  hardLimitsOn: boolean // hard limits for AI orders: drawdown halt, open positions, total exposure
  maxOpenPositions: number
  maxExposurePct: number // % of the account in open positions, all together
  costsOn: boolean // fees, spread and slippage on paper fills
  feeBps: number
  spreadBps: number
  slippageBps: number
  auditOn: boolean // decision log of every accepted and rejected AI decision
  reviewOn: boolean // grade closed trades on process vs. luck
  dailyReportOn: boolean // end-of-day practice report
  skillRegistryOn: boolean // only approved skills feed signals
  jarvisOn: boolean // Neo, the Arc Brain: the Brain tab and every Neo surface
  jarvisBriefing: boolean // morning briefing in the Brain tab
  jarvisLessons: boolean // lessons after each reviewed trade, and playbook evidence
  jarvisAsk: boolean // Ask Neo: fixed questions answered from the app's own data
  jarvisVoice: boolean // Neo's plain-words line under the AI Analyst call
  jarvisStory: boolean // playbook checks in each practice trade's story
  scoreboardBaseline: boolean // scoreboard shows open P&L and the account against buy-and-hold SPY
  scoreboardSignalMetrics: boolean // scoreboard shows expectancy and max drawdown for signal quality
  scoreboardPerformanceTimer: boolean // monitor signal-to-order latency and app load times
  jarvisGate: boolean // practice buys must pass every playbook rule proven on paper trades
  jarvisMotion: boolean // animated Neo avatar
  neoFace: boolean // Neo's avatar is Chanh's 3D face (a small looping clip) instead of the drawn character and gold core
  jarvisSpeech: boolean // Neo reads briefings and answers aloud (browser's built-in speech)
  jarvisShowMe: boolean // Show me: Neo opens the stock and points at what it explains on the chart
  jarvisReplay: boolean // Replay the day: Neo narrates each practice trade on the chart
  jarvisAlerts: boolean // Neo pops up when a practice trade opens or closes, with Show me
  jarvisListen: boolean // ask Neo by voice (microphone, browser speech recognition)
  jarvisGreeting: boolean // a human greeting with your name at the top of the Brain tab
  jarvisLinks: boolean // "What I'm linked to": memory, skills, playbook, decision log, reviews, learner
  jarvisActions: boolean // Neo may propose setting changes (practice, kill switch, watchlist, AI rules); each needs your tap
  jarvisAnyStock: boolean // ask about any stock ("why AAPL?"): Neo opens it and explains on the chart
  jarvisFab: boolean // floating brain button: talk or type to Neo from any screen, with the conversation written out
  jarvisFabTalk: boolean // the floating brain reads its answers aloud
  aiKeyBoxes: boolean // Settings shows boxes to type the free AI keys (saved on the server, never in the browser)
  jarvisCloudAi: boolean // when Neo doesn't understand, ask a free AI helper (keys live on the server)
  jarvisHub: boolean // the Neo Hub is the main page: every project with its live state and a quick search; off = Atlas opens first as before
  hubAgents: boolean // Neo knows every project; each project page has its own agent (Atlas, Iris, Echo, Volt, Nexus, Nova, Viraltech, Lumi, Max) in the floating chat, and "open Nova" goes there
  hubRuns: boolean // Neo can start the hub's GitHub workflows (Nova render, Iris snapshot, Android build...) after you tap Do it, and say how the last runs went
  hubTasks: boolean // Neo files code changes you ask for ("fix ...", "make an app ...") as GitHub issues; a scheduled Claude session opens a pull request for each
  briefHome: boolean // Neo Brief is the home page; off opens the Trading desk as before
  netTools: boolean // Wi-Fi & Bluetooth page for your own network (needs the home agent for scans)
  webFlash: boolean // RuView page: flash a board's firmware from Chrome/Edge over USB
  phoneScan: boolean // Android app: the phone scans the Wi-Fi it is on (devices, channels, ping, ports, Wake-on-LAN)
  godsEyeOn: boolean // God's Eye View page: anh's live 3D globe embedded, with a server check of each data layer
  videoStudioOn: boolean // Video Studio page: bilingual faceless videos made in the browser, MP4 + Title Lab
  novaTrends: boolean // Nova step 1 lists trending topics: new tech (Hacker News, Product Hunt, r/technology), philosophy (r/philosophy, Aeon, Stanford Philosophy) and general (Google Trends, Reddit, YouTube Music); one tap uses one
  novaPostKit: boolean // Nova step 5: 1-10 hooks and titles, a caption per platform, hashtags 0-15, tone, length, emoji, call to action; edit or rewrite each item
  novaVideoSettings: boolean // Nova server video: voice speed/volume, music, clip length, transition, subtitle size/colour/outline/height/style, 3-12 scenes, 1:1, the post kit's hook first
  novaUploads: boolean // Nova step 3: upload your own photos and clips (10 files, 50 MB, 60 s) as footage for the server video
  novaPresets: boolean // Nova presets: save mode, size, post kit and video settings under a name (KV nova:presets) and load them in one tap
  novaHookThemes: boolean // Nova: default ideas and hooks come from the channel's 4 themes; tech/news ideas are kept in a 'saved for later' block. Off = old behaviour
  novaQuickPost: boolean // Nova gallery: Share button that downloads nothing itself, copies caption + hashtags and opens the phone share sheet with the MP4; you post, the app never does
  novaClipText: boolean // Nova Footage: preview an uploaded or imported clip with the EN/VI lines on top; off hides the preview
  novaImportLink: boolean // Nova Footage: paste a Muse file link and the server fetches the clip (no phone transfer); only muse.ai https links
  novaChannelScript: boolean // Nova channel script rules: 3-5 slides (default 4), one full idea per slide, human-psychology tone, about 44 s with a reading-time floor; off = 3-12 scenes as before
  novaHandoff: boolean // a finished Nova video can be sent to Viraltech's waiting list; posting still needs Chanh's OK in chat
  novaLemo: boolean // Nova can make the video with Lemo-Opuscar on the PC while nova/lemo-bridge.mjs runs there; with the PC off Lemo is greyed out and nothing is sent to it
  agentGlass: boolean // Atlas Brief, Echo, Nexus, Iris, Viraltech and Max pages in the Hub's glass look with their agent's character (off: the plain dark pages)
  novaGlass: boolean // Nova in the Hub's liquid glass look with a sticky 5-step bar; off = the plain cards
  ruviewOn: boolean // RuView sensing page: presence from Wi-Fi signals via ESP32 nodes, runs on the home PC
  toolHub: boolean // Atlas Brief: today's pick sits next to the scoreboard (the Tool Hub graph moved into the Neo Hub search)
  hubLayout: boolean // the home page uses the Hub layout: best pick next to the sphere, prediction board, Studio and devices
  hubGlass: boolean // the Hub in the liquid glass look: agent characters, hanging project tags, cards that turn over, Kronos forecasts and three themes; off = the classic Hub
  hubFlip: boolean // on the liquid glass Hub a random card turns over now and then to show its agent at work
  atlasCouncil: boolean // liquid glass Hub, Atlas card: tap a Kronos symbol to draw its forecast line; turn the card over for the 7-agent council round a living brain
  dashMotion: boolean // dashboard cards and motion: project cards on the Hub, stat cards with change chips; off = the previous look
  briefAi: boolean // a free AI helper writes the Neo Brief from the page's real data (once per scan)
  practiceCryptoMovers: boolean // practice also scans today's top crypto gainers and most-traded coins
  shadowCatalyst: boolean // record-only: tag each stock buy with whether a company-event headline (earnings, analyst, filing, deal, FDA) came out in the prior 24h; never blocks a trade
  shadowKronos: boolean // record-only: tag each buy with whether Kronos's 5-day forecast for the symbol objected (a drop of 1% or more); never blocks a trade
  atlasControl: boolean // Atlas control panel on top: health lights, "Check the system", to-do with ready prompts for Claude, 6-step map, learner leaderboard, upgrade ideas
  atlasSignals: boolean // Atlas signal board: verdict, learning progress, signals with TP/SL and real win rate (display only)
  ideaFactory: boolean // Atlas idea factory card: rules Atlas invented and tested itself, with the trial counter and a manual run button (lab only)
  cryptoTrendSignal: boolean // paper-only BTC+ETH trend signal: Telegram message when its exposure changes; never trades
  shadowLeads: boolean // record-only shadow runs of the replay-lab leads (D1+VIX gate, hold winners overnight, ETF trend core, overnight winners); never trades
  adjustableTimeRange: boolean // custom time range input on the Trading desk chart (beyond the preset 1D/1W/1M/1Y/All buttons)
  localModelName: string // local LLM name: llama3.2, gemma4:e2b, qwen3-coder:30b (default: llama3.2)
  localExplain: boolean // explain your trades using llama3.2 (browser only, no API)
  localQA: boolean // answer questions about your trades using llama3.2 (browser only)
  resizePanels: boolean // drag the side lists and bottom bar to resize them
  autoRangeTf: boolean // chart range buttons also pick the bar size, like Webull
  localVoiceNarrator: boolean // read explanations + answers aloud using browser speechSynthesis
  signalValidator: boolean // validate every signal path before showing (alerts, Brief, playbook)
  newsEnabled: boolean // show latest news for watched symbols in Neo Brief
  newsAnalysis: boolean // analyze market news sentiment for BUY/SELL bias
  preMarketAlerts: boolean // alerts before market open (pre-market movers and news)
  cryptoMoversThrottleHrs: number // max frequency to scan crypto movers (0 = always, >0 = hours between scans)
  autoRotateKeys: boolean // try multiple API keys in order; skip any that fail or run out of quota
  localAiOn: boolean // use local AI (Ollama on your device) as the first provider, Gemini fallback
  orderFlowEstimate: boolean // show estimated order flow from delayed candles when live data unavailable
  practiceTradeNotifications: boolean // notify before Neo places a practice trade
  telegramNotifications: boolean // send trade notifications to Telegram
  telegramToken: string // Telegram bot token (stored on server, never in browser)
  telegramSetupRecord: boolean // each Telegram buy shows the real record (trades, win %, PF) of the same setup and a strong/weak grade
  telegramChartLink: boolean // each Telegram buy/sell alert carries a link to a chart with entry, TP, SL and the buy/sell points marked
  walkForwardValidatorOn: boolean // validate signals on data the ranking was not tuned on; mark as "Proven" only when win rate > 50% out-of-sample
  potentialListOn: boolean // show a "Potential" list of stocks with good BUY signals in the watchlist
  practiceVolFilter: boolean // practice buys only when the 15m volume is at least 1x normal (was a shadow rule: below it won 10%)
  practiceNoMiddayDay: boolean // no practice stock day trades opened 11:00-14:59 New York time (ledger 486 trades: those hours PF ~0.6, 09:00-10:59 PF 1.27; in-sample, re-check after 50 trades)
  practiceNoWatchlistDay: boolean // no practice day trades picked from the watchlist (was a shadow rule: won 21-29%)
  practiceLetWinnersRun: boolean // practice: stop moves to the entry price once a trade is up 1R, and trades in profit skip the 12-bar time exit
  practiceMinPrice10: boolean // practice never buys a stock under $10 (cheap stocks slip past their stop)
  practiceVolatilityHalf: boolean // practice halves the size in high volatility (off: long trades are already half size)
  practiceLeadersFirst: boolean // when slots are short, stocks on the nightly Leaders top 100 get them first
  practiceVolFloor15: boolean // practice buys need 15m volume at least 1.5x normal (live-tagged: 1.5x+ and stop 2%+ won 48%, PF 1.56; the rest PF 0.74)
  practiceMinStop2: boolean // practice skips a buy whose planned stop is under 2% from the entry (inside normal 15m noise)
  practiceSetupBrake: boolean // a setup (kind + source) with PF under 0.8 over its last 30 closed trades trades at half size until it recovers
  practiceLongHalf: boolean // practice long-term trades open at half size (overnight gaps can jump past the stop)
  officeView: boolean // Max page: the little animated office (Muse, both Hermes, the Ubuntu machine)
  voltFlasher: boolean // Volt page: flash any ESP32 board from a GitHub repo link or a dropped .bin file, checked against the chip before writing
  echoRoomWatch: boolean // Echo page: read one ESP32-S3 running RuView firmware over USB (Web Serial) and show presence, motion, breathing; no home PC, nothing leaves the phone
  lumiTools: boolean // Lumi tabs beside Listen: two-way talk, offline phrasebook, money to VND, trip words, etiquette tips
  lumiTranslator: boolean // Lumi page: ambient travel translator (Groq Whisper + free AI translate/summarize), audio never stored
  nexusScout: boolean // Nexus "Thiết bị bỏ túi" panel: connect to a nexus-scout ESP32 over Web Bluetooth, passive Wi-Fi/BLE scan only
}

export const DEFAULT_AI_RULES: AiRules = {
  verdictThreshold: 20,
  noEdgeRule: true,
  riskPerTradePct: 1,
  positionCapPct: 10,
  thinRecordCapPct: 5,
  minSample: 30,
  tradeScoreOn: true,
  riskScoreSizing: true,
  volatilityOn: true,
  gatesOn: true,
  maxDrawdownPct: 20,
  maxPositionPct: 25,
  maxTradesPerDay: 50,
  minScoreWarn: 40,
  autoLearn: true,
  learnFromScanner: true,
  watchlistScan: true,
  aiPicksTab: false,
  learnEdgeMarginPct: 3,
  practiceMode: true,
  practiceSizePct: 2,
  practiceOnChart: true,
  practiceFeed: true,
  practiceDayOn: true,
  practiceDayTrades: 4,
  practiceLongOn: true,
  practiceLongTrades: 1,
  practiceHoldDays: 5,
  practiceAutoPick: true,
  practiceMovers: true,
  practiceServer: true,
  practiceWatchlist: true,
  practiceFollow: true,
  practiceInPanels: true,
  practicePenny: true,
  practiceUnlimited: true,
  practiceDayLossOn: true,
  practiceDayLossPct: 2,
  practiceMaxOpen: 25,
  dataGuardOn: true,
  maxDataAgeMin: 30,
  hardLimitsOn: true,
  maxOpenPositions: 8,
  maxExposurePct: 60,
  costsOn: true,
  feeBps: 1,
  spreadBps: 4,
  slippageBps: 2,
  auditOn: true,
  reviewOn: true,
  dailyReportOn: true,
  skillRegistryOn: true,
  jarvisOn: true,
  jarvisBriefing: true,
  jarvisLessons: true,
  jarvisAsk: true,
  jarvisVoice: true,
  jarvisStory: true,
  scoreboardBaseline: true,
  scoreboardSignalMetrics: true,
  scoreboardPerformanceTimer: true,
  jarvisGate: false,
  jarvisMotion: true,
  neoFace: true,
  jarvisSpeech: true,
  jarvisShowMe: true,
  jarvisReplay: true,
  jarvisAlerts: true,
  jarvisListen: false,
  jarvisGreeting: true,
  jarvisLinks: true,
  jarvisAnyStock: true,
  jarvisActions: true,
  jarvisFab: true,
  jarvisFabTalk: true,
  aiKeyBoxes: true,
  jarvisCloudAi: true,
  jarvisHub: true,
  hubAgents: true,
  hubRuns: true,
  hubTasks: true,
  briefHome: true,
  hubLayout: true,
  toolHub: true,
  hubGlass: true,
  hubFlip: true,
  atlasCouncil: true,
  dashMotion: true,
  netTools: true,
  ruviewOn: true,
  godsEyeOn: true,
  videoStudioOn: true,
  agentGlass: true,
  novaGlass: true,
  novaLemo: true,
  novaClipText: true,
  novaQuickPost: true,
  novaHookThemes: true,
  novaImportLink: true,
  novaChannelScript: false,
  novaHandoff: true,
  novaTrends: true,
  novaPostKit: true,
  novaVideoSettings: true,
  novaUploads: true,
  novaPresets: true,
  phoneScan: true,
  webFlash: true,
  briefAi: true,
  practiceCryptoMovers: true,
  shadowCatalyst: true,
  shadowKronos: true,
  atlasControl: true,
  atlasSignals: true,
  ideaFactory: true,
  cryptoTrendSignal: true,
  shadowLeads: true,
  adjustableTimeRange: true,
  localModelName: 'llama3.2',
  localExplain: false,
  localQA: false,
  resizePanels: true,
  autoRangeTf: true,
  localVoiceNarrator: true,
  signalValidator: true,
  newsEnabled: false,
  newsAnalysis: false,
  preMarketAlerts: false,
  cryptoMoversThrottleHrs: 1,
  autoRotateKeys: false,
  localAiOn: false,
  orderFlowEstimate: true,
  practiceTradeNotifications: true,
  telegramNotifications: true,
  telegramToken: '',
  telegramChartLink: true,
  telegramSetupRecord: true,
  walkForwardValidatorOn: true,
  potentialListOn: true,
  practiceVolFilter: true,
  practiceNoWatchlistDay: true,
  practiceNoMiddayDay: true,
  practiceLetWinnersRun: true,
  practiceMinPrice10: true,
  practiceVolatilityHalf: false,
  practiceLeadersFirst: true,
  practiceVolFloor15: true,
  practiceMinStop2: true,
  practiceSetupBrake: true,
  practiceLongHalf: true,
  officeView: true,
  voltFlasher: true,
  echoRoomWatch: true,
  lumiTranslator: true,
  lumiTools: true,
  nexusScout: true,
}

type NumKey = { [K in keyof AiRules]: AiRules[K] extends number ? K : never }[keyof AiRules]
type BoolKey = { [K in keyof AiRules]: AiRules[K] extends boolean ? K : never }[keyof AiRules]

export interface RuleField {
  group: 'call' | 'sizing' | 'gates' | 'costs' | 'modules' | 'jarvis'
  key: keyof AiRules
  en: string
  vi: string
  /** Numbers only: allowed range and step. */
  min?: number
  max?: number
  step?: number
  unit?: string
}

export const RULE_FIELDS: RuleField[] = [
  { group: 'call', key: 'verdictThreshold', en: 'Signal strength needed for BUY / SELL', vi: 'Độ mạnh tín hiệu cần để MUA / BÁN', min: 5, max: 80, step: 1, unit: '%' },
  { group: 'call', key: 'noEdgeRule', en: 'No position when just holding beat the robot', vi: 'Không vào lệnh khi mua và giữ tốt hơn robot' },
  { group: 'call', key: 'learnEdgeMarginPct', en: 'Learner must beat always-buy by', vi: 'Bộ học phải hơn luôn-mua ít nhất', min: 0, max: 20, step: 0.5, unit: '%' },
  { group: 'sizing', key: 'riskPerTradePct', en: 'Risk per trade', vi: 'Rủi ro mỗi giao dịch', min: 0.1, max: 5, step: 0.1, unit: '%' },
  { group: 'sizing', key: 'positionCapPct', en: 'Max position size', vi: 'Khối lượng vị thế tối đa', min: 1, max: 100, step: 1, unit: '%' },
  { group: 'sizing', key: 'thinRecordCapPct', en: 'Max size while the track record is short', vi: 'Khối lượng tối đa khi lịch sử còn ngắn', min: 0.5, max: 100, step: 0.5, unit: '%' },
  { group: 'sizing', key: 'practiceDayTrades', en: 'Practice day trades per day', vi: 'Số lệnh luyện tập trong ngày mỗi ngày', min: 1, max: 20, step: 1 },
  { group: 'sizing', key: 'practiceLongTrades', en: 'Practice long-term trades per day', vi: 'Số lệnh luyện tập dài hạn mỗi ngày', min: 1, max: 5, step: 1 },
  { group: 'sizing', key: 'practiceHoldDays', en: 'Practice long-term trade: hold up to', vi: 'Lệnh luyện tập dài hạn: giữ tối đa', min: 1, max: 60, step: 1, unit: 'days' },
  { group: 'sizing', key: 'practiceDayLossPct', en: 'Practice daily loss limit (stop new buys for the day)', vi: 'Giới hạn lỗ trong ngày khi luyện tập (dừng mua đến hết ngày)', min: 0.5, max: 20, step: 0.5, unit: '%' },
  { group: 'sizing', key: 'practiceMaxOpen', en: 'Practice open trades at most (unlimited mode)', vi: 'Số lệnh luyện tập mở tối đa (chế độ không giới hạn)', min: 1, max: 50, step: 1 },
  { group: 'sizing', key: 'practiceSizePct', en: 'Practice mode trade size (of practice account)', vi: 'Khối lượng mỗi lệnh luyện tập (của tài khoản luyện tập)', min: 0.5, max: 10, step: 0.5, unit: '%' },
  { group: 'sizing', key: 'minSample', en: 'Trades needed for a full track record', vi: 'Số giao dịch cần cho lịch sử đầy đủ', min: 1, max: 500, step: 1 },
  { group: 'gates', key: 'maxDrawdownPct', en: 'Pause buys after account drop of', vi: 'Dừng mua khi tài khoản giảm', min: 1, max: 100, step: 1, unit: '%' },
  { group: 'gates', key: 'maxPositionPct', en: 'Max share of account in one symbol', vi: 'Tỷ trọng tối đa của một mã', min: 1, max: 100, step: 1, unit: '%' },
  { group: 'gates', key: 'maxTradesPerDay', en: 'Max orders per day', vi: 'Số lệnh tối đa mỗi ngày', min: 1, max: 1000, step: 1 },
  { group: 'gates', key: 'maxOpenPositions', en: 'Hard limit: AI open positions at most', vi: 'Giới hạn cứng: số vị thế AI mở tối đa', min: 1, max: 50, step: 1 },
  { group: 'gates', key: 'maxExposurePct', en: 'Hard limit: AI money in open positions at most', vi: 'Giới hạn cứng: tiền AI trong vị thế mở tối đa', min: 5, max: 100, step: 5, unit: '%' },
  { group: 'gates', key: 'maxDataAgeMin', en: 'Block AI buys when price data is older than', vi: 'Chặn AI mua khi dữ liệu giá cũ hơn', min: 5, max: 1440, step: 5, unit: 'min' },
  { group: 'costs', key: 'feeBps', en: 'Fees per fill', vi: 'Phí mỗi lần khớp', min: 0, max: 50, step: 0.5, unit: 'bps' },
  { group: 'costs', key: 'spreadBps', en: 'Bid-ask spread (half paid per market fill)', vi: 'Chênh lệch mua-bán (trả một nửa mỗi lần khớp thị trường)', min: 0, max: 100, step: 0.5, unit: 'bps' },
  { group: 'costs', key: 'slippageBps', en: 'Slippage on market and stop fills', vi: 'Trượt giá khi khớp lệnh thị trường và cắt lỗ', min: 0, max: 100, step: 0.5, unit: 'bps' },
  { group: 'gates', key: 'minScoreWarn', en: 'Warn when Trade Score is below', vi: 'Cảnh báo khi Điểm Giao dịch dưới', min: 0, max: 100, step: 1 },
  { group: 'modules', key: 'tradeScoreOn', en: 'Trade Score (0-100)', vi: 'Điểm Giao dịch (0-100)' },
  { group: 'modules', key: 'riskScoreSizing', en: 'Size by risk score', vi: 'Khối lượng theo điểm rủi ro' },
  { group: 'modules', key: 'volatilityOn', en: 'Volatility rules (halve or stop in wild swings)', vi: 'Quy tắc biến động (giảm nửa hoặc dừng khi dao động mạnh)' },
  { group: 'modules', key: 'autoLearn', en: '24/7 auto learning (tests old and new bars as paper trades)', vi: 'Tự học 24/7 (kiểm thử nến cũ và mới bằng giao dịch thử nghiệm)' },
  { group: 'modules', key: 'watchlistScan', en: 'AI scan button in the watchlist (each row shows BUY / HOLD / SELL)', vi: 'Nút AI quét trong watchlist (mỗi dòng hiện MUA / GIỮ / BÁN)' },
  { group: 'modules', key: 'aiPicksTab', en: 'Show the old AI Picks tab on the right as well', vi: 'Hiện thêm tab AI Picks cũ bên phải' },
  { group: 'modules', key: 'learnFromScanner', en: 'Auto learning also studies the stocks the scanner found today (movers, penny, mid caps), up to 40 a cycle', vi: 'Tự học cũng học các mã máy quét tìm thấy hôm nay (tăng mạnh, penny, mid cap), tối đa 40 mã mỗi vòng' },
  { group: 'modules', key: 'practiceMode', en: 'Practice mode (AI paper-trades small on live data)', vi: 'Chế độ luyện tập (AI giao dịch thử nhỏ trên dữ liệu trực tiếp)' },
  { group: 'modules', key: 'practiceDayOn', en: 'Practice day trades (in and out the same day)', vi: 'Lệnh luyện tập trong ngày (vào và ra cùng ngày)' },
  { group: 'modules', key: 'practiceLongOn', en: 'Practice long-term trade (held for days)', vi: 'Lệnh luyện tập dài hạn (giữ nhiều ngày)' },
  { group: 'modules', key: 'practiceAutoPick', en: 'Practice picks its own stocks (best volume, gain and Trade Score)', vi: 'Luyện tập tự chọn mã (khối lượng, mức tăng và Điểm GD tốt nhất)' },
  { group: 'modules', key: 'practiceMovers', en: "Practice also scans today's top gainers and most-traded stocks", vi: 'Luyện tập quét thêm mã tăng mạnh và giao dịch nhiều nhất hôm nay' },
  { group: 'modules', key: 'practiceCryptoMovers', en: "Practice also scans today's top crypto gainers and most-traded coins", vi: 'Luyện tập quét thêm crypto tăng mạnh và giao dịch nhiều nhất hôm nay' },
  { group: 'modules', key: 'shadowCatalyst', en: 'Tag each stock buy with whether a company-event headline (earnings, analyst, filing, deal, FDA) came out in the last 24h (record only, never blocks a trade)', vi: 'Ghi lại mỗi lệnh mua cổ phiếu xem trong 24h trước có tin sự kiện công ty không (báo cáo, nâng/hạ hạng, hồ sơ, thương vụ, FDA). Chỉ ghi, không bao giờ chặn lệnh' },
  { group: 'modules', key: 'shadowKronos', en: 'Tag each buy with whether Kronos\'s 5-day forecast objected (record only, never blocks a trade)', vi: 'Ghi lại mỗi lệnh mua xem dự báo 5 phiên của Kronos có phản đối không (chỉ ghi, không bao giờ chặn lệnh)' },
  { group: 'modules', key: 'atlasControl', en: 'Atlas control panel: health lights, a "Check the system" button, a to-do list with ready prompts for Claude, the 6-step map, the learner leaderboard and upgrade ideas', vi: 'Bảng điều khiển Atlas: đèn sức khoẻ, nút "Kiểm tra hệ thống", việc cần xử lý có prompt viết sẵn cho Claude, bản đồ 6 bước, bảng xếp hạng học viên và gợi ý nâng cấp' },
  { group: 'modules', key: 'atlasSignals', en: 'Atlas signal board: honest verdict, learning progress and each signal with entry, TP, SL and its real win rate (display only)', vi: 'Bảng tín hiệu Atlas: kết luận thật, tiến độ học và mỗi tín hiệu có giá vào, TP, SL và % thắng thật (chỉ hiển thị)' },
  { group: 'modules', key: 'ideaFactory', en: 'Atlas idea factory: Atlas invents its own rules, tests them on years it never saw and shows the survivors with the trial counter (lab only, never trades)', vi: 'Xưởng ý tưởng Atlas: Atlas tự nghĩ luật, tự thi trên những năm chưa từng thấy và hiện luật sống sót cùng bộ đếm lượt thử (chỉ nghiên cứu, không trade)' },
  { group: 'modules', key: 'cryptoTrendSignal', en: 'BTC + ETH trend signal on paper: a Telegram message when it goes up or down, tracked against just holding (never trades)', vi: 'Tín hiệu xu hướng BTC + ETH trên giấy: báo Telegram khi tăng hoặc giảm, so với chỉ giữ coin (không bao giờ đặt lệnh)' },
  { group: 'modules', key: 'shadowLeads', en: 'Shadow-run the four replay-lab leads (record only, never places or changes a trade)', vi: 'Chạy bóng bốn hướng từ phòng lab replay (chỉ ghi lại, không bao giờ đặt hay đổi lệnh)' },
  { group: 'modules', key: 'practiceServer', en: 'Practice 24/7 on the server (keeps trading while the app is closed)', vi: 'Luyện tập 24/7 trên máy chủ (vẫn giao dịch khi đóng ứng dụng)' },
  { group: 'modules', key: 'practiceWatchlist', en: 'Show what practice is watching and trading at the top of the watchlist', vi: 'Hiện các mã luyện tập đang theo dõi và giao dịch ở đầu danh sách' },
  { group: 'modules', key: 'practiceFollow', en: 'Chart follows each new practice trade', vi: 'Biểu đồ tự chuyển theo mỗi lệnh luyện tập mới' },
  { group: 'modules', key: 'practiceUnlimited', en: 'Practice unlimited trades (as many as the signals allow; long-term trades keep their daily number)', vi: 'Luyện tập không giới hạn lệnh (nhiều nhất tín hiệu cho phép; lệnh dài hạn giữ số lượng mỗi ngày)' },
  { group: 'modules', key: 'practicePenny', en: 'Practice penny stocks ($1 to $5, only liquid ones; half size, 5x spread and slippage)', vi: 'Luyện tập cổ phiếu penny ($1 đến $5, chỉ mã thanh khoản; nửa khối lượng, chênh lệch và trượt giá gấp 5)' },
  { group: 'modules', key: 'practiceDayLossOn', en: 'Practice daily loss limit', vi: 'Giới hạn lỗ trong ngày khi luyện tập' },
  { group: 'modules', key: 'practiceInPanels', en: 'Show practice trades in Positions, Open orders and History', vi: 'Hiện lệnh luyện tập trong Vị thế, Lệnh chờ và Lịch sử' },
  { group: 'modules', key: 'practiceOnChart', en: 'Show practice orders on the chart (animated)', vi: 'Hiện lệnh luyện tập trên biểu đồ (có hiệu ứng)' },
  { group: 'modules', key: 'practiceFeed', en: 'Pop-up notices for practice orders', vi: 'Thông báo bật lên cho lệnh luyện tập' },
  { group: 'modules', key: 'gatesOn', en: 'Risk gates (kill switch always works)', vi: 'Cổng rủi ro (công tắc dừng khẩn cấp luôn hoạt động)' },
  { group: 'modules', key: 'hardLimitsOn', en: 'Hard risk limits for AI orders (drawdown halt, open positions, total exposure; the AI cannot change them)', vi: 'Giới hạn rủi ro cứng cho lệnh AI (dừng khi sụt giảm, số vị thế, tổng tiền vào lệnh; AI không thể thay đổi)' },
  { group: 'modules', key: 'dataGuardOn', en: 'Block AI buys on simulated or stale price data', vi: 'Chặn AI mua khi dữ liệu giá là giả lập hoặc đã cũ' },
  { group: 'modules', key: 'costsOn', en: 'Realistic fills (fees, spread and slippage)', vi: 'Khớp lệnh thực tế (phí, chênh lệch và trượt giá)' },
  { group: 'modules', key: 'auditOn', en: 'Decision log (every accepted and rejected AI decision, with its data)', vi: 'Nhật ký quyết định (mọi quyết định AI được chấp nhận và bị từ chối, kèm dữ liệu)' },
  { group: 'modules', key: 'resizePanels', en: 'Resizable panels (drag the edges of the side lists and bottom bar; double-click to reset)', vi: 'Kéo đổi kích thước khung (kéo mép danh sách hai bên và thanh dưới; nhấp đúp để đặt lại)' },
  { group: 'modules', key: 'reviewOn', en: 'Trade review: good process vs. luck', vi: 'Đánh giá lệnh: quy trình tốt hay may mắn' },
  { group: 'modules', key: 'dailyReportOn', en: 'Daily practice report', vi: 'Báo cáo luyện tập hằng ngày' },
  { group: 'modules', key: 'skillRegistryOn', en: 'Skill registry (only approved skills feed signals)', vi: 'Danh sách kỹ năng (chỉ kỹ năng được duyệt mới tạo tín hiệu)' },
  { group: 'jarvis', key: 'jarvisOn', en: 'Neo, the Arc Brain (Brain tab and everything below)', vi: 'Neo, Bộ não Arc (tab Bộ não và mọi mục bên dưới)' },
  { group: 'jarvis', key: 'jarvisBriefing', en: 'Morning briefing', vi: 'Bản tin buổi sáng' },
  { group: 'jarvis', key: 'jarvisLessons', en: 'Lessons and playbook evidence', vi: 'Bài học và bằng chứng sổ tay' },
  { group: 'jarvis', key: 'jarvisAsk', en: 'Ask Neo', vi: 'Hỏi Neo' },
  { group: 'jarvis', key: 'jarvisVoice', en: "Neo's line under the AI Analyst call", vi: 'Lời Neo dưới nhận định AI' },
  { group: 'jarvis', key: 'scoreboardBaseline', en: 'Scoreboard: open P&L and Neo vs buying and holding SPY', vi: 'Bảng điểm: lãi/lỗ lệnh đang mở và Neo so với mua giữ SPY' },
  { group: 'jarvis', key: 'scoreboardSignalMetrics', en: 'Scoreboard: signal quality (expectancy, max drawdown, win vs loss)', vi: 'Bảng điểm: chất lượng tín hiệu (kỳ vọng, rủi ro tối đa, thắng vs thua)' },
  { group: 'jarvis', key: 'scoreboardPerformanceTimer', en: 'Scoreboard: performance monitor (signal latency, app load times)', vi: 'Bảng điểm: kiểm tra hiệu năng (độ trễ tín hiệu, thời gian tải ứng dụng)' },
  { group: 'jarvis', key: 'jarvisStory', en: 'Playbook checks in practice trade stories', vi: 'Kiểm tra sổ tay trong câu chuyện lệnh luyện tập' },
  { group: 'jarvis', key: 'jarvisGate', en: 'Practice buys must pass every playbook rule proven on paper trades', vi: 'Lệnh mua luyện tập phải đạt mọi quy tắc sổ tay đã chứng minh trên lệnh thử' },
  { group: 'jarvis', key: 'jarvisMotion', en: 'Animated Neo avatar', vi: 'Hình đại diện Neo chuyển động' },
  { group: 'jarvis', key: 'neoFace', en: 'Neo has your 3D face (soft smile with subtle tilt and nod; plays only while on screen)', vi: 'Neo mang khuôn mặt 3D của anh (cười mỉm với nghiêng và gật đầu nhẹ; chỉ chạy khi đang hiện trên màn hình)' },
  { group: 'jarvis', key: 'jarvisShowMe', en: 'Show me: Neo opens the stock and points at what it is explaining on the chart', vi: 'Chỉ cho tôi: Neo mở mã và chỉ vào điều đang giải thích trên biểu đồ' },
  { group: 'jarvis', key: 'jarvisReplay', en: 'Replay the day: Neo walks through each practice trade on the chart', vi: 'Xem lại ngày: Neo dẫn xem từng lệnh luyện tập trên biểu đồ' },
  { group: 'jarvis', key: 'jarvisAlerts', en: 'Neo alerts when a practice trade opens or closes (replaces the plain pop-up)', vi: 'Neo báo khi lệnh luyện tập mở hoặc đóng (thay thông báo thường)' },
  { group: 'jarvis', key: 'jarvisGreeting', en: 'Greeting: Neo says hello by name and sums up the day', vi: 'Lời chào: Neo chào bạn bằng tên và tóm tắt ngày' },
  { group: 'jarvis', key: 'jarvisLinks', en: "What I'm linked to: ask Neo about its memory, skills, playbook, decision log, reviews and learner", vi: 'Kết nối của tôi: hỏi Neo về bộ nhớ, kỹ năng, sổ tay, nhật ký quyết định, đánh giá và bộ học' },
  { group: 'jarvis', key: 'jarvisAnyStock', en: 'Ask about any stock ("why AAPL?"): Neo opens it and explains on the chart', vi: 'Hỏi về bất kỳ mã nào ("vì sao AAPL?"): Neo mở mã đó và giải thích trên biểu đồ' },
  { group: 'jarvis', key: 'jarvisActions', en: 'Neo can act: it proposes changes (pause practice, kill switch, watchlist, these switches) and does them only after you tap "Do it"; every one is logged', vi: 'Neo có thể hành động: đề xuất thay đổi (tạm dừng luyện tập, dừng khẩn cấp, danh sách theo dõi, các công tắc này) và chỉ làm khi bạn bấm "Làm đi"; mọi việc đều được ghi lại' },
  { group: 'jarvis', key: 'jarvisFab', en: 'Floating brain button: talk or type to Neo from any screen, with the conversation written out', vi: 'Nút bộ não nổi: nói hoặc gõ với Neo ở mọi màn hình, kèm bản ghi cuộc trò chuyện' },
  { group: 'jarvis', key: 'jarvisFabTalk', en: 'The floating brain answers out loud (male voice by default; change it in the Brain tab)', vi: 'Bộ não nổi trả lời thành tiếng (mặc định giọng nam; đổi trong tab Bộ não)' },
  { group: 'jarvis', key: 'jarvisCloudAi', en: "Free AI helper: when Neo doesn't understand you, he asks a free AI (Gemini, Groq, Grok or NVIDIA) using his own facts. Only works after a key is added (type it in Settings, or set it as a server secret)", vi: 'Trợ lý AI miễn phí: khi Neo không hiểu, Neo hỏi một AI miễn phí (Gemini, Groq, Grok hoặc NVIDIA) kèm dữ liệu của mình. Chỉ hoạt động sau khi thêm khóa (nhập trong Cài đặt, hoặc đặt làm secret trên máy chủ)' },
  { group: 'jarvis', key: 'aiKeyBoxes', en: 'Show the free AI key boxes in Settings (Gemini, Groq, NVIDIA)', vi: 'Hiện ô nhập khóa AI miễn phí trong Cài đặt (Gemini, Groq, NVIDIA)' },
  { group: 'jarvis', key: 'netTools', en: 'Wi-Fi & Bluetooth page: devices on your network, Wi-Fi channels, ping, port check, Wake-on-LAN, speed test (your own network only; scans need the home agent)', vi: 'Trang Wi-Fi và Bluetooth: thiết bị trong mạng, kênh Wi-Fi, ping, kiểm tra cổng, đánh thức máy, đo tốc độ (chỉ mạng của anh; quét cần chương trình trên máy nhà)' },
  { group: 'jarvis', key: 'webFlash', en: 'RuView: flash an ESP32-S3/C6 board straight from Chrome or Edge on a computer (USB cable, pinned RuView firmware, checked before writing)', vi: 'RuView: nạp firmware cho board ESP32-S3/C6 ngay trên Chrome hoặc Edge trên máy tính (cáp USB, firmware RuView đã ghim, kiểm tra trước khi ghi)' },
  { group: 'jarvis', key: 'phoneScan', en: 'Android app: scan the Wi-Fi your phone is on (devices, Wi-Fi channels, ping, port check, Wake-on-LAN), with a separate device list for each shop or house (your own Wi-Fi only)', vi: 'App Android: quét Wi-Fi điện thoại đang kết nối (thiết bị, kênh Wi-Fi, ping, kiểm tra cổng, đánh thức máy), mỗi tiệm hoặc nhà có danh sách thiết bị riêng (chỉ Wi-Fi của anh)' },
  { group: 'jarvis', key: 'ruviewOn', en: 'RuView sensing page: presence at home from Wi-Fi signals with ESP32 nodes, add nodes over USB, pinned RuView version with daily update check (your own home only; needs the home agent and Docker)', vi: 'Trang RuView cảm biến: biết có người trong nhà bằng sóng Wi-Fi với node ESP32, thêm node qua USB, giữ đúng bản RuView và kiểm tra bản mới mỗi ngày (chỉ trong nhà anh; cần chương trình máy nhà và Docker)' },
  { group: 'jarvis', key: 'godsEyeOn', en: "God's Eye View page: the live 3D globe (flights, military aircraft, satellites, ships, earthquakes) inside the Hub, with a clear status for every data layer", vi: "Trang God's Eye View: quả địa cầu 3D trực tiếp (máy bay, máy bay quân sự, vệ tinh, tàu biển, động đất) ngay trong Hub, kèm trạng thái rõ ràng của từng lớp dữ liệu" },
  { group: 'jarvis', key: 'videoStudioOn', en: 'Video Studio page: bilingual (EN + VI) faceless videos made in your browser, 3 modes, MP4 download and Title Lab; never posts by itself', vi: 'Trang Video Studio: video không lộ mặt song ngữ (EN + VI) làm ngay trên trình duyệt, 3 chế độ, tải MP4 và Title Lab; không bao giờ tự đăng' },
  { group: 'jarvis', key: 'novaHookThemes', en: 'Nova hook themes: hooks and starting ideas come only from the channel\'s 4 themes (dark psychology, sad truths, everyday moments, flying nature); tech and news ideas stay in a "saved for later" block', vi: 'Nova nhóm hook: hook và ý tưởng mở đầu chỉ lấy từ 4 nhóm của kênh (tâm lý đen tối, sự thật buồn, khoảnh khắc đời thường, thiên nhiên bay); ý tưởng tech và tin tức được để dành trong một mục riêng' },
  { group: 'jarvis', key: 'novaQuickPost', en: 'Nova quick-post: a Share button on finished videos copies the caption and hashtags and opens the phone share sheet with the MP4 (you post it yourself; the app never posts)', vi: 'Nova đăng nhanh: nút Chia sẻ trên video xong sẽ copy caption + hashtag và mở khay chia sẻ của điện thoại kèm file MP4 (anh tự đăng, app không bao giờ tự đăng)' },
  { group: 'jarvis', key: 'novaClipText', en: 'Nova Footage: preview a clip you uploaded or imported with the English and Vietnamese lines on top of it (preview only, the file is not changed)', vi: 'Nova Footage: xem trước clip anh đã tải lên hoặc nhập về, kèm các dòng tiếng Anh và tiếng Việt chồng lên (chỉ xem trước, file không bị đổi)' },
  { group: 'jarvis', key: 'novaImportLink', en: 'Nova Footage: paste a Muse file link and the server fetches the clip for you (muse.ai links only, up to 50 MB); off hides the link box', vi: 'Nova Footage: dán link file Muse, máy chủ tự tải clip về (chỉ link muse.ai, tối đa 50 MB); tắt thì ẩn ô dán link' },
  { group: 'jarvis', key: 'novaChannelScript', en: 'Nova channel script rules: 3 to 5 slides (4 by default), one complete idea per slide written natively in English and Vietnamese, human-psychology tone as recognition (no manipulation tips, no diagnosing, no invented statistics), about 44 seconds. Off: 3 to 12 scenes as before', vi: 'Luật kịch bản kênh của Nova: 3 đến 5 slide (mặc định 4), mỗi slide một ý trọn vẹn viết tự nhiên bằng cả tiếng Anh và tiếng Việt, giọng tâm lý con người theo hướng nhận ra bản thân (không dạy thao túng, không chẩn đoán, không bịa số liệu), khoảng 44 giây. Tắt: 3 đến 12 cảnh như trước' },
  { group: 'jarvis', key: 'novaHandoff', en: 'Send a finished Nova video to Viraltech: it waits there for you; nothing is posted until you say yes to Claude', vi: 'Gửi video Nova đã xong sang Viraltech: video nằm chờ ở đó; không đăng gì cho tới khi anh đồng ý với Claude' },
  { group: 'jarvis', key: 'novaLemo', en: 'Nova can make the video with Lemo-Opuscar on your PC: a whole film drawn in code, a different style each time. Only while the PC is on and runs nova/lemo-bridge.mjs; when it is off, Lemo is greyed out and nothing is sent to it', vi: 'Nova có thể dựng video bằng Lemo-Opuscar trên máy PC: cả phim vẽ bằng code, mỗi lần một style khác. Chỉ khi máy PC bật và chạy nova/lemo-bridge.mjs; máy tắt thì Lemo bị mờ và không gửi gì cho nó' },
  { group: 'jarvis', key: 'agentGlass', en: 'Agent pages in the glass look of the Hub: Atlas Brief, Echo, Nexus, Iris, Viraltech and Max open with their character, the same wallpaper and theme (off: the plain dark pages)', vi: 'Trang các agent kiểu kính giống Hub: Brief của Atlas, Echo, Nexus, Iris, Viraltech và Max mở ra với nhân vật, cùng hình nền và theme (tắt: trang tối thường)' },
  { group: 'jarvis', key: 'novaGlass', en: 'Nova in the glass look of the Hub: same themes, a 5-step bar (Idea, Script, Footage, Voice & make, Post kit) and a gallery of your videos (off: plain cards)', vi: 'Nova kiểu kính giống Hub: cùng theme, thanh 5 bước (Ý tưởng, Kịch bản, Hình, Giọng & dựng, Bộ đăng bài) và thư viện video (tắt: thẻ thường)' },
  { group: 'jarvis', key: 'novaPresets', en: 'Nova presets: save the mode, size, post kit and video settings under a name and load them again in one tap, on any device', vi: 'Preset cho Nova: lưu chế độ, khung hình, bộ đăng bài và chỉnh video thành một tên, chạm một lần là dùng lại, trên mọi máy' },
  { group: 'jarvis', key: 'novaUploads', en: 'Nova uses your own photos and clips for the voiced server video: up to 10 files, 50 MB each, clips up to 60 seconds, in the order you set; kept 3 days', vi: 'Nova dùng ảnh và clip của anh cho video máy chủ có giọng: tối đa 10 file, mỗi file 50 MB, clip tối đa 60 giây, theo thứ tự anh xếp; giữ 3 ngày' },
  { group: 'jarvis', key: 'novaVideoSettings', en: 'Nova video settings: voice speed and volume, music on/off and volume, seconds per clip, transition, subtitle size, colour, outline, height, word-by-word and pop-in, 3 to 12 scenes, square 1:1, and open the video with a hook from the post kit', vi: 'Chỉnh video Nova: tốc độ và âm lượng giọng, bật tắt và âm lượng nhạc, số giây mỗi cảnh, chuyển cảnh, cỡ, màu, viền, vị trí phụ đề, phụ đề từng chữ và nảy chữ, 3 đến 12 cảnh, khung vuông 1:1, và mở đầu video bằng hook từ bộ đăng bài' },
  { group: 'jarvis', key: 'novaPostKit', en: 'Nova post kit you can adjust: 1 to 10 hooks and titles, a caption for TikTok, Instagram, YouTube and Facebook, 0 to 15 hashtags, tone, length, emoji and call to action; edit or rewrite each line (off: the simple 3 titles)', vi: 'Bộ đăng bài Nova tùy chỉnh được: 1 đến 10 hook và tiêu đề, caption cho TikTok, Instagram, YouTube và Facebook, 0 đến 15 hashtag, giọng văn, độ dài, emoji và câu kêu gọi; sửa hoặc viết lại từng dòng (tắt: 3 tiêu đề đơn giản)' },
  { group: 'jarvis', key: 'novaTrends', en: 'Nova trending ideas: hot topics in new tech (Hacker News, Product Hunt, r/technology) and philosophy (r/philosophy, Aeon, Stanford Philosophy), plus Google Trends, Reddit and YouTube Music for VN or US, all free with no key; tap one or let Nova pick and write', vi: 'Ý tưởng trending cho Nova: chủ đề hot về công nghệ mới (Hacker News, Product Hunt, r/technology) và triết học (r/philosophy, Aeon, Stanford Philosophy), thêm Google Trends, Reddit, YouTube Music cho VN hoặc US, tất cả miễn phí không cần key; chạm để dùng hoặc để Nova tự chọn và viết' },
  { group: 'jarvis', key: 'toolHub', en: "Atlas Brief: today's pick sits next to the scoreboard (off: the previous Brief layout)", vi: 'Bản tin Atlas: mã chọn hôm nay nằm cạnh bảng điểm (tắt: giao diện Bản tin trước đó)' },
  { group: 'jarvis', key: 'dashMotion', en: 'Dashboard cards and motion: a card per project on the Hub (Trading, RuView, ESP32 Lab, Network, Build, Studio) and clearer number cards with change chips (off: the previous look)', vi: 'Thẻ và hiệu ứng dashboard: mỗi dự án một thẻ trên Hub (Trading, RuView, ESP32 Lab, Mạng, Xây dựng, Studio) và thẻ số liệu rõ hơn kèm chip thay đổi (tắt: giao diện trước đó)' },
  { group: 'jarvis', key: 'hubLayout', en: 'Hub home page: best pick next to the sphere, prediction board with 6 agent dots, Studio and devices (off: the old Neo Brief layout)', vi: 'Trang chủ Hub: mã tốt nhất cạnh quả cầu, bảng dự đoán có 6 chấm agent, Studio và thiết bị (tắt: giao diện Neo Brief cũ)' },
  { group: 'jarvis', key: 'hubGlass', en: 'Liquid glass Hub: a character for every agent, projects hanging on a rail, cards that turn over, Kronos forecasts on Atlas and three themes (off: the classic Hub)', vi: 'Hub kính mờ: mỗi agent một nhân vật, dự án treo trên thanh, thẻ lật được, dự báo Kronos ở Atlas và 3 theme (tắt: Hub kiểu cũ)' },
  { group: 'jarvis', key: 'hubFlip', en: 'Liquid glass Hub: a random card turns over now and then to show its agent at work (also a switch in the Hub dock)', vi: 'Hub kính mờ: thỉnh thoảng một thẻ tự lật để xem agent đang làm gì (cũng có nút trên dock của Hub)' },
  { group: 'jarvis', key: 'atlasCouncil', en: 'Atlas card on the Hub: tap a Kronos symbol to draw its 5-day forecast line, turn the card over to see the 7 agents round a living brain (off: bars only, no flip)', vi: 'Thẻ Atlas trên Hub: bấm một mã Kronos để vẽ đường dự báo 5 phiên, lật thẻ để xem 7 agent quanh bộ não (tắt: chỉ có cột, không lật)' },
  { group: 'jarvis', key: 'jarvisHub', en: 'Neo Hub as the main page: every project (Atlas, Iris, Echo, Volt, Nexus, Nova, Viraltech, Lumi, Max) with its live state, and a search that opens any project or tool (off: Atlas opens first)', vi: 'Neo Hub là trang chính: mọi dự án (Atlas, Iris, Echo, Volt, Nexus, Nova, Viraltech, Lumi, Max) kèm trạng thái thật, và ô tìm mở ngay dự án hay công cụ nào (tắt: mở Atlas trước)' },
  { group: 'jarvis', key: 'hubAgents', en: 'Project agents: Neo knows every project, each project page has its own agent in the floating chat (Atlas, Iris, Echo, Volt, Nexus, Nova, Viraltech, Lumi, Max), and "open Nova" or "how is Iris?" works from any screen', vi: 'Agent từng dự án: Neo biết mọi dự án, mỗi trang dự án có agent riêng trong khung chat nổi (Atlas, Iris, Echo, Volt, Nexus, Nova, Viraltech, Lumi, Max), và nói "mở Nova" hay "Iris thế nào?" ở màn hình nào cũng được' },
  { group: 'jarvis', key: 'hubRuns', en: 'Neo runs hub jobs: say "render the Nova videos", "refresh the Iris snapshot" or "build the Android app", tap Do it, and Neo starts it on GitHub with the key saved in Nova; ask "how did the last runs go?" for results', vi: 'Neo chạy việc trong hub: nói "dựng video Nova", "làm mới snapshot Iris" hay "build app Android", bấm Làm đi là Neo chạy trên GitHub bằng key đã lưu ở Nova; hỏi "lần chạy gần nhất thế nào?" để xem kết quả' },
  { group: 'jarvis', key: 'hubTasks', en: 'Code tasks for Claude: say "fix the ... button" or "make an app that ...", tap Do it, and Neo files it on GitHub; about once an hour Claude opens a pull request for you to check (nothing changes until you merge). Ask "how are the code tasks?"', vi: 'Việc code cho Claude: nói "sửa lỗi nút ..." hay "tạo app ...", bấm Làm đi là Neo ghi lên GitHub; khoảng mỗi giờ Claude mở PR để anh duyệt (chưa merge thì chưa đổi gì). Hỏi "việc code thế nào?"' },
  { group: 'jarvis', key: 'briefHome', en: 'Neo Brief as the home page (off: open the Trading desk first)', vi: 'Neo Brief là trang chủ (tắt: mở Bàn giao dịch trước)' },
  { group: 'jarvis', key: 'voltFlasher', en: 'Volt: flash any ESP32 board from a GitHub repo link or a dropped .bin file, in Chrome or Edge over USB (checked against the chip before writing, never touches eFuse/secure-boot)', vi: 'Volt: nạp firmware cho mọi board ESP32 từ link repo GitHub hay file .bin thả vào, trên Chrome/Edge qua USB (kiểm tra khớp chip trước khi ghi, không đụng eFuse/secure-boot)' },
  { group: 'jarvis', key: 'echoRoomWatch', en: 'Echo: room watch over USB — plug in an ESP32-S3 with RuView firmware and see presence, motion and breathing right on the phone, no home PC (experimental, not medical, your own places only)', vi: 'Echo: canh phòng qua USB — cắm board ESP32-S3 có firmware RuView để xem có người, cử động, nhịp thở ngay trên điện thoại, không cần máy nhà (thử nghiệm, không phải y tế, chỉ ở nơi của anh)' },
  { group: 'jarvis', key: 'lumiTools', en: 'Lumi travel tools: two-way talk (speak, it translates and reads aloud), menu photo translation, offline phrasebook, money to VND, trip words with a quiz, etiquette and scam tips, trip notes', vi: 'Công cụ du lịch của Lumi: nói chuyện hai chiều (nói là dịch và đọc lên), chụp menu để dịch, câu nói sẵn dùng offline, đổi tiền ra VND, từ vựng chuyến đi có ôn tập, mẹo văn hóa và chiêu lừa, sổ tay chuyến đi' },
  { group: 'jarvis', key: 'lumiTranslator', en: 'Lumi: ambient travel translator on your phone — listens, detects the language, groups into conversations and gives a rolling Vietnamese summary (audio is never stored)', vi: 'Lumi: tai phiên dịch du lịch trên điện thoại — nghe, tự nhận thứ tiếng, gom theo cuộc trò chuyện và tóm tắt tiếng Việt liên tục (không lưu âm thanh)' },
  { group: 'jarvis', key: 'nexusScout', en: 'Nexus pocket scout: connect to a nexus-scout ESP32 over Bluetooth to see Wi-Fi/BLE around it — watch only, never transmits deauth or any attack frame', vi: 'Nexus bỏ túi: kết nối Bluetooth tới ESP32 chạy nexus-scout để xem Wi-Fi/BLE xung quanh — chỉ quan sát, không bao giờ gửi deauth hay bất kỳ khung tấn công nào' },
  { group: 'jarvis', key: 'briefAi', en: 'Free AI writes the Neo Brief from real data (once per scan; plain text if every AI key fails)', vi: 'AI miễn phí viết Neo Brief từ dữ liệu thật (mỗi lần quét một lần; nếu mọi key AI lỗi thì dùng văn bản thường)' },
  { group: 'jarvis', key: 'localExplain', en: 'Local AI explains your trades (on your device, no cloud keys)', vi: 'AI cục bộ giải thích lệnh của bạn (trên máy, không cần key đám mây)' },
  { group: 'jarvis', key: 'localQA', en: 'Local AI answers questions about your trades and rules (on your device)', vi: 'AI cục bộ trả lời câu hỏi về lệnh và quy tắc (trên máy)' },
  { group: 'jarvis', key: 'localVoiceNarrator', en: 'Local AI reads explanations and answers aloud (browser voice)', vi: 'AI cục bộ đọc giải thích và câu trả lời to (giọng trình duyệt)' },
  { group: 'jarvis', key: 'jarvisListen', en: 'Ask Neo by voice (microphone; Chrome, Edge or Safari)', vi: 'Hỏi Neo bằng giọng nói (micro; Chrome, Edge hoặc Safari)' },
  { group: 'jarvis', key: 'jarvisSpeech', en: "Neo speaks (reads briefings and answers aloud with your device's voices; pick the voice in the Brain tab)", vi: 'Neo nói (đọc to bản tin và câu trả lời bằng giọng có sẵn trên thiết bị; chọn giọng trong tab Bộ não)' },
  { group: 'modules', key: 'autoRangeTf', en: 'Chart ranges pick the bar size (1D = 5-minute bars, 5D = 15m, 1M = 1h, 3M = 4h, 1Y and All = daily)', vi: 'Khoảng biểu đồ tự chọn cỡ nến (1D = nến 5 phút, 5D = 15p, 1M = 1 giờ, 3M = 4 giờ, 1Y và All = ngày)' },
  { group: 'modules', key: 'adjustableTimeRange', en: 'Adjustable time range on Trading desk (custom days input beyond preset buttons)', vi: 'Khoảng thời gian điều chỉnh được trên Bàn giao dịch (nhập ngày tùy chỉnh ngoài các nút sẵn)' },
  { group: 'modules', key: 'signalValidator', en: 'Validate every signal path before showing (alerts, Brief, playbook)', vi: 'Kiểm tra mọi đường dẫn tín hiệu trước khi hiển thị (cảnh báo, Bản tin, Sổ tay)' },
  { group: 'modules', key: 'walkForwardValidatorOn', en: 'Walk-forward validator (mark signals "Proven" only after 50%+ win rate on unseen data)', vi: 'Bộ xác thực quay lại (đánh dấu tín hiệu "Đã chứng minh" chỉ sau 50%+ tỉ lệ thắng trên dữ liệu chưa biết)' },
  { group: 'jarvis', key: 'newsEnabled', en: 'Show latest news for watched symbols in Neo Brief', vi: 'Hiện tin tức mới nhất cho các mã theo dõi trong Neo Brief' },
  { group: 'modules', key: 'newsAnalysis', en: 'Analyze market news sentiment for BUY/SELL bias', vi: 'Phân tích độ dốc tin tức thị trường cho thiên vị MUA/BÁN' },
  { group: 'modules', key: 'preMarketAlerts', en: 'Alerts before market open (pre-market movers and news)', vi: 'Cảnh báo trước khi mở cửa thị trường (mã tăng trước giờ và tin tức)' },
  { group: 'modules', key: 'cryptoMoversThrottleHrs', en: 'Crypto movers scan frequency (0 = always, >0 = max hours between scans)', vi: 'Tần suất quét crypto tăng (0 = luôn luôn, >0 = giờ tối đa giữa các lần quét)', min: 0, max: 24, step: 1, unit: 'hours' },
  { group: 'jarvis', key: 'autoRotateKeys', en: 'Auto-rotate API keys: try multiple keys in order, skip any that run out of quota', vi: 'Xoay khóa API tự động: thử nhiều khóa theo thứ tự, bỏ qua khóa nào hết hạn' },
  { group: 'jarvis', key: 'localAiOn', en: 'Use local AI: Ollama on your computer writes the Brief with a model you have installed (works only when this app runs on that computer; falls back to Gemini if Brief AI is on)', vi: 'Dùng AI cục bộ: Ollama trên máy bạn viết bản tin bằng mô hình đã cài (chỉ hoạt động khi ứng dụng chạy trên máy đó; dự phòng Gemini nếu AI viết bản tin đang bật)' },
  { group: 'modules', key: 'orderFlowEstimate', en: 'Show estimated order flow when live data unavailable', vi: 'Hiện dòng lệnh ước tính khi không có dữ liệu trực tiếp' },
  { group: 'modules', key: 'practiceTradeNotifications', en: 'Notify before placing a practice trade (symbol, side, entry, stop, target, reason)', vi: 'Báo trước khi đặt lệnh luyện tập (mã, mua/bán, vào, cắt lỗ, chốt lời, lý do)' },
  { group: 'jarvis', key: 'telegramSetupRecord', en: 'Telegram buy alerts show the real record of the same setup (trades, win rate, profit factor) and mark it STRONG only above PF 1.3 after 30 trades', vi: 'Tin MUA trên Telegram ghi thành tích thật của cùng loại setup (số lệnh, % thắng, PF), chỉ gắn MẠNH khi PF trên 1,3 sau 30 lệnh' },
  { group: 'jarvis', key: 'telegramChartLink', en: 'Telegram alerts include a chart link with entry, take-profit, stop-loss and the buy/sell points marked', vi: 'Tin Telegram kèm link chart có đánh dấu giá vào, chốt lời, cắt lỗ và điểm mua/bán' },
  { group: 'jarvis', key: 'telegramNotifications', en: 'Send practice trades to Telegram bot (instant notifications, requires token)', vi: 'Gửi giao dịch luyện tập vào Telegram (thông báo ngay lập tức, cần token)' },
  { group: 'modules', key: 'practiceVolFilter', en: 'Practice buys only on normal or higher volume (15m volume at least 1x its average)', vi: 'Luyện tập chỉ mua khi khối lượng bình thường trở lên (khối lượng 15 phút ít nhất 1 lần trung bình)' },
  { group: 'modules', key: 'practiceNoMiddayDay', en: 'No practice stock day trades between 11:00 and 15:00 New York time (those hours lost money in the ledger)', vi: 'Không mở lệnh cổ phiếu trong ngày từ 11:00 đến 15:00 giờ New York (khung giờ này thua trong sổ lệnh)' },
  { group: 'modules', key: 'practiceNoWatchlistDay', en: 'No practice day trades picked from the watchlist (they kept losing)', vi: 'Không mở lệnh trong ngày từ danh sách theo dõi (nhóm này thua nhiều)' },
  { group: 'modules', key: 'practiceLetWinnersRun', en: 'Practice lets winners run: stop moves to the entry price once a trade is up 1R, and a trade in profit is not closed by the 12-bar time limit', vi: 'Luyện tập để lệnh thắng chạy: lãi bằng 1R thì dời cắt lỗ về giá vào, lệnh đang lãi không bị đóng sau 12 nến' },
  { group: 'modules', key: 'practiceMinPrice10', en: 'Practice never buys a stock under $10 (cheap stocks slip past their stop)', vi: 'Luyện tập không mua cổ phiếu dưới $10 (mã rẻ hay trượt qua cắt lỗ)' },
  { group: 'modules', key: 'practiceVolatilityHalf', en: 'Practice halves the size in high volatility (off: long trades are already half size)', vi: 'Luyện tập giảm nửa khối lượng khi biến động cao (tắt: lệnh dài hạn đã giảm nửa)' },
  { group: 'modules', key: 'practiceLeadersFirst', en: 'When trade slots are short, stocks from the nightly Leaders top 100 get them first', vi: 'Khi thiếu lượt mua, mã trong top 100 "Dẫn đầu" được ưu tiên trước' },
  { group: 'modules', key: 'practiceVolFloor15', en: 'Practice buys only when 15m volume is at least 1.5x normal (live results: 1.5x+ with a 2%+ stop kept PF 1.56, the rest PF 0.74)', vi: 'Luyện tập chỉ mua khi khối lượng 15 phút ít nhất 1,5 lần bình thường (kết quả thật: nhóm này PF 1,56, phần còn lại PF 0,74)' },
  { group: 'modules', key: 'practiceMinStop2', en: 'Practice skips a buy when the planned stop is under 2% from the entry (normal noise hits it)', vi: 'Luyện tập bỏ lệnh khi cắt lỗ dự kiến cách giá vào dưới 2% (dao động bình thường cũng chạm)' },
  { group: 'modules', key: 'practiceSetupBrake', en: 'Practice halves the size of a setup (day/long + scanner source) whose last 30 closed trades have profit factor under 0.8, until it recovers', vi: 'Luyện tập giảm một nửa khối lượng của nhóm lệnh (trong ngày/dài hạn + nguồn quét) có PF dưới 0,8 trong 30 lệnh gần nhất, đến khi hồi phục' },
  { group: 'modules', key: 'practiceLongHalf', en: 'Practice long-term trades at half size (overnight gaps can jump past the stop)', vi: 'Lệnh luyện tập dài hạn vào nửa khối lượng (giá có thể nhảy qua cắt lỗ qua đêm)' },
  { group: 'modules', key: 'officeView', en: 'Max page: little animated office (Muse, Hermes, Ubuntu machine)', vi: 'Trang Max: văn phòng nhỏ có hoạt hình (Muse, Hermes, máy Ubuntu)' },
  { group: 'modules', key: 'potentialListOn', en: 'Show "Potential" list (stocks with good BUY signals from the scanner)', vi: 'Hiện danh sách "Tiềm năng" (cổ phiếu có tín hiệu MUA tốt từ máy quét)' },
]

const KEY = 'arc.aiRules.v1'
const ONBOARD_KEY = 'arc.aiRules.onboard.v2'
/** Switched on once for browsers that saved rules before these were on by default; the user can still turn them off after. */
const TURN_ON_ONCE: BoolKey[] = ['autoLearn', 'learnFromScanner', 'watchlistScan', 'practiceMode', 'practiceAutoPick', 'practiceMovers', 'practiceServer', 'practicePenny', 'practiceCryptoMovers', 'signalValidator', 'jarvisOn', 'briefAi', 'newsEnabled']
const EVENT = 'arc:aiRules'

export function sanitize(raw: unknown): AiRules {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const out = { ...DEFAULT_AI_RULES }
  for (const f of RULE_FIELDS) {
    const v = r[f.key]
    if (f.min != null && f.max != null) {
      const n = Number(v)
      if (v !== '' && v != null && Number.isFinite(n)) out[f.key as NumKey] = Math.min(f.max, Math.max(f.min, n))
    } else if (typeof v === 'boolean') {
      out[f.key as BoolKey] = v
    }
  }
  return out
}

async function loadFromServer(): Promise<AiRules | null> {
  try {
    const res = await fetch('/api/ai-rules', { signal: AbortSignal.timeout(3000) })
    if (!res.ok) return null
    const data = await res.json()
    return sanitize(data)
  } catch {
    return null
  }
}

function load(): AiRules {
  try {
    // Try localStorage cache first (fast path)
    const cached = localStorage.getItem(KEY)
    if (cached) {
      const r = sanitize(JSON.parse(cached))
      // Also fetch from server in background to keep in sync
      if (typeof window !== 'undefined') {
        loadFromServer().then((serverRules) => {
          if (serverRules) {
            current = serverRules
            localStorage.setItem(KEY, JSON.stringify(serverRules))
            window.dispatchEvent(new Event(EVENT))
          }
        })
      }
      return r
    }

    // If no cache, try server first
    if (typeof window !== 'undefined') {
      // Note: sync fetch is not possible, so we return defaults and let the app update once server responds
      loadFromServer().then((serverRules) => {
        if (serverRules) {
          current = serverRules
          localStorage.setItem(KEY, JSON.stringify(serverRules))
          window.dispatchEvent(new Event(EVENT))
        }
      })
    }

    // For first-time setup, handle TURN_ON_ONCE like before
    const r = { ...DEFAULT_AI_RULES }
    if (!localStorage.getItem(ONBOARD_KEY)) {
      for (const k of TURN_ON_ONCE) r[k] = true
      localStorage.setItem(KEY, JSON.stringify(r))
      localStorage.setItem(ONBOARD_KEY, '1')
    }
    return r
  } catch {
    return DEFAULT_AI_RULES
  }
}

let current: AiRules | null = null

export function getAiRules(): AiRules {
  if (!current) current = load()
  return current
}

export function setAiRules(r: AiRules) {
  current = sanitize(r)
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    /* storage blocked: the rules still apply for this visit */
  }
  window.dispatchEvent(new Event(EVENT))

  // Save to server in background (no await, fire-and-forget)
  if (typeof window !== 'undefined') {
    fetch('/api/ai-rules', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(current)
    }).catch(() => {
      /* server save failed, but local cache is still valid */
    })
  }
}

export function useAiRules(): AiRules {
  return useSyncExternalStore((cb) => {
    window.addEventListener(EVENT, cb)
    return () => window.removeEventListener(EVENT, cb)
  }, getAiRules)
}

/** Long-term practice trades open at this fraction of the normal size when practiceLongHalf is on. */
export const LONG_SIZE_MULT = 0.5

/** Trade-count and loss limits for practice entries, from the rules (shared by the browser and the server). */
export function practiceLimits(r: AiRules) {
  return {
    unlimited: r.practiceUnlimited,
    dayLossLimitPct: r.practiceDayLossOn ? r.practiceDayLossPct : 0,
    maxOpenPositions: r.practiceUnlimited ? r.practiceMaxOpen : r.maxOpenPositions,
    volFilter: r.practiceVolFilter,
    setupBrake: r.practiceSetupBrake,
    minVolMult: r.practiceVolFloor15 ? 1.5 : undefined,
    minStopPct: r.practiceMinStop2 ? 2 : undefined,
    noWatchlistDay: r.practiceNoWatchlistDay,
    noMiddayDay: r.practiceNoMiddayDay,
    letWinnersRun: r.practiceLetWinnersRun,
    minPrice10: r.practiceMinPrice10,
    volatilityHalf: r.practiceVolatilityHalf,
    longSizeMult: r.practiceLongHalf ? LONG_SIZE_MULT : 1,
  }
}
