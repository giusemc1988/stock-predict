# Atlas confluence screener: design, backtest, shadow job (2026-12-14)

Ask (Chanh, 14/12): let Atlas find by itself stocks whose chart has many winning factors at once, free data only, reasoned strictly.
Built shadow-only in 2.0.52 (Atlas 1.3.17). Nothing is bought and the live bot is unchanged.

## Design
- Daily bars, decided at the close, entered at the next open. The live bot loses mostly to 15-minute data delay; a daily setup does not care.
- 8 factors, thresholds fixed from public method descriptions BEFORE any test (no tuning): trend template (C>SMA50>SMA150>SMA200, SMA200 rising),
  RS percentile >= 80 (leaders.ts formula), breakout over the 20-day high, volume >= 1.5x 50-day on an up day, ATR10/ATR50 <= 0.75 before today,
  catalyst PROXY (gap >= 3% on >= 2x volume in the last 10 days; no free point-in-time earnings history), SPY above SMA50 and SMA200, within 10% of the 52-week high.
- Liquidity is a gate as it was on each day: price >= $5, 20-day $ volume >= $26M.
- Code: `src/lib/confluence.ts` (shared by backtest and nightly job), `scripts/confluence-backtest.ts`, `scripts/confluence.ts`, tests `scripts/confluence.test.ts`.

## Backtest (run 14/12, reproducible)
`npm run confluence:backtest -- <universe.json> <cacheDir> out.json --fetch --ledger=<practice.json>`; `CONF_HOLD=21|63` for other holds.
- Universe: 1,724 names that pass Atlas's filters today (TradingView screener), Yahoo daily bars 2015-12 .. 2026-12-11, 2.64M scored stock-days.
- Return = next open to close h days later, minus 0.2% round trip. Excess vs SPY and vs the average of all liquid names the same day
  (random-entry control with the same survivorship bias). t-stats: Newey-West over days (overlapping holds).
- DEV = up to 2022-12-31, OOS = 2023-01-01 on, both printed in the same single run; nothing was changed after seeing OOS.

| 10-day hold | DEV n | DEV WR | DEV excess vs universe (t) | OOS n | OOS WR | OOS excess vs universe (t) |
|---|---|---|---|---|---|---|
| all liquid | 1,368,074 | 52.6% | 0 | 1,271,842 | 51.1% | 0 |
| count >= 5 | 45,559 | 50.0% | -0.12% (-0.69) | 46,004 | 51.8% | -0.07% (-0.32) |
| count >= 6 | 8,573 | 49.1% | -0.06% (-0.23) | 10,222 | 51.6% | -0.05% (-0.16) |
| count >= 7 | 1,554 | 50.6% | +0.12% (0.22) | 2,146 | 49.7% | +0.52% (0.98) |

- No count bucket and no single factor reaches |t| >= 2 at 10 or 21 days in DEV or OOS. Breakout and near-high are slightly NEGATIVE.
- 63-day hold: RS >= 80 is the only factor positive in both halves (DEV +1.25% vs universe t 1.89, OOS +1.86% t 1.72, all t 2.54),
  i.e. classic medium-term momentum. Survivorship bias inflates exactly this factor, so treat it as a weak hint, not a proof.
- Strategy (breakout + count >= 5, top 5 a day, stop 2xATR14, exit close < SMA20, max 30 days): DEV WR 35.9% PF 1.07 +0.24%/trade,
  OOS WR 36.6% PF 1.13 +0.60%/trade (2x cost +0.40%), random-entry control +0.05%, but vs SPY over the same days -0.18% (DEV) / -0.05% (OOS).
  The gap to the control comes from holding ~14 days in a rising market, not from picking.
- Walk-forward (K chosen yearly on earlier years): 2019 +0.43, 2020 +3.62, 2021 -2.83, 2022 -1.58, 2023 +0.43, 2024 +0.81, 2025 +1.60, 2026 -0.39 %/trade. Unstable.

## Atlas's own trades (in-sample, 395 stock trades 22/10-12/12, count at the prior close)
- count >= 4: n 41, WR 48.8%, PF 1.72, +0.74%/trade; count < 4: n 264, WR 39.0%, PF 0.90, -0.09%; 90 unscored (new or illiquid names).
- regime ON: n 97, WR 49.5%, PF 1.79; regime OFF: n 208, WR 36.1%, PF 0.86 (same story as the SPY-below-open finding of 20/11).
- Difference t ~1.7, threshold picked without a prior test, one 7-week window: NOT proven. The nightly job now checks it forward
  (trades opened from 2026-12-15 are `forward: true` in `public/confluence.json`).

## Verdict
Counting "winning chart" factors does not find stocks that win more often (win rates stay 49-55% in every bucket) and does not beat
the universe or SPY over 10-21 days. Do not promote it to live. What is worth watching: (1) the forward ledger split, (2) RS at 2-3 month holds,
(3) catalyst with REAL earnings dates (PEAD, plan of 30/11 #4), which the price proxy here cannot test.

## Nightly shadow job
Step in `.github/workflows/leaders.yml` after the leaders paper step: TradingView rows -> Yahoo 2y bars for names above SMA50 (~700) ->
`public/confluence.json` (tonight's >= 5 list with stops, counts 0-8, grades at 10/21 days vs SPY, ledger labels). Live RS uses the
TradingView percentile (the backtest used Yahoo bars). A failure keeps the old file and does not stop the leaders commit.

## Also fixed in 2.0.52
`tradingview-screener==3.2.2` vanished from PyPI (~1 Dec), so `leaders.yml` and `scanner-candidates.yml` failed every run and the live
scanner fell back to Yahoo movers. `scripts/tv_scan.py` posts to the screener directly with the standard library.

## Round 2 (14/12, same night): setups picked for a HIGH WIN RATE, rules fixed from published work before the run
`npm run setups:backtest -- <universe.json> <cacheDir> <earningsDir> out.json [--robust]`. Earnings dates: Nasdaq earnings calendar
(free, `api.nasdaq.com/api/calendar/earnings?date=`), 2,855 weekdays 2016-2026, 158,582 rows, EPS surprise included.
Control = a random liquid stock above its SMA200 on the same day with the same entry and exit; t = Newey-West over days.

| Setup | Period | n | Win rate | PF | %/trade | vs random control (t) | vs SPY same days (t) |
|---|---|---|---|---|---|---|---|
| P pullback in uptrend (RSI2<10, >SMA200, exit close>SMA5, max 10d) | DEV | 70,596 | 64.3% | 1.09 | +0.11 | +0.05 (0.39) | -0.20 (-2.0) |
| | OOS | 71,463 | 63.3% | 1.17 | +0.22 | +0.15 (2.77) | -0.12 (-1.56) |
| **PL same, only RS leaders (RS >= 80)** | DEV | 18,651 | 65.0% | 1.14 | +0.24 | +0.18 (1.35) | -0.03 (-0.27) |
| | OOS | 18,824 | **66.6%** | **1.48** | **+0.77** | **+0.45 (3.80)** | +0.11 (0.91) |
| | ALL | 37,475 | 65.8% | 1.31 | +0.50 (2x cost +0.30) | +0.29 (3.12) | +0.03 (0.31) |
| E earnings beat (surprise > 0, +4% over 2 days, 2x volume), hold 20d | ALL | 6,189 | 54.5% | 1.25 | +0.87 | +0.02 (0.06) | -0.27 (-1.26) |
| E same, hold 60d | DEV / OOS | 2,995 / 3,194 | 58.8% / 56.7% | 1.56 / 1.66 | +2.86 / +3.68 | +0.51 / -1.11 | +1.06 (1.7) / -1.51 (-2.34) |

PL robustness (not used to choose anything): every neighbour (RSI2 < 5 / 15, RS >= 70 / 90) beats the control in both halves
(DEV t 0.8-1.7, OOS t 2.1-3.5) with win rate 65-68%. Positive vs control in 7 of 10 years (2018, 2019, 2022 flat or negative).
Weak when SPY < SMA200 in DEV (PF 0.95). Worst 1% of trades about -21% (no stop), and survivorship hides some of the worst ones.

Verdict round 2:
- PL is the first Atlas idea that wins ~2 trades in 3 AND beats random entries out of sample (t 3.8). It does NOT beat SPY over the same days
  (t 0.3): most of the gain is the market's own bounce after dips. Honest label: "high win rate timing, edge vs random stocks, no proven edge vs SPY".
- PEAD with real earnings dates: no edge (dead, do not retry with these rules).
- Number of ideas tested tonight: 8 factors + counts (round 1), 4 setups + 5 neighbours (round 2). PL's OOS t 3.8 survives a rough Bonferroni
  for ~20 tests (needs t > ~3.0); DEV t 1.35 does not.
- Shadow from 2.0.53: `public/confluence.json` -> `pullback` (signals each night, exit rule graded, vs SPY). Promotion to paper slot only after
  >= 60 graded signals with win rate >= 60% and average vs SPY > 0, and Chanh's OK.

## Round 3 (14/12): try to beat SPY, not only random stocks
`--variants`: 9 variants listed before the run, winner chosen on DEV only (best average vs SPY, n >= 1000), OOS read once.

| Variant | DEV vs SPY (t) | OOS WR | OOS PF | OOS %/trade | OOS vs SPY (t) | OOS vs control (t) |
|---|---|---|---|---|---|---|
| V0 PL as is | -0.03 (-0.27) | 66.6% | 1.48 | +0.77 | +0.11 (0.91) | +0.45 (3.75) |
| V1 + SPY > SMA200 | -0.01 | 66.0% | 1.37 | +0.63 | +0.09 | +0.36 |
| V2 + stop 3xATR | -0.08 | 66.5% | 1.41 | +0.69 | +0.06 | +0.32 |
| **V3 exit on close above yesterday's high (CHOSEN)** | **+0.06 (0.45)** | **68.0%** | **1.50** | **+0.84** | **+0.15 (1.17)** | **+0.34 (2.79)** |
| V4 RSI2<5 and RS>=90 | -0.08 | 67.9% | 1.58 | +1.07 | +0.05 | +0.24 (1.0) |
| V5 top 3 a day, lowest RSI2 | +0.02 | 63.5% | 1.21 | +0.37 | +0.06 | +0.39 |
| V6 top 3 a day, highest RS | +0.02 | 66.3% | 1.46 | +0.95 | +0.62 (2.67) | +0.82 (3.33) |
| V7 + above SMA50 | -0.19 | 66.0% | 1.32 | +0.50 | +0.03 | +0.24 |
| V8 + SPY RSI2 < 30 | -0.07 | 69.1% | 1.76 | +1.09 | +0.38 (2.44) | +0.63 (4.24) |

- V3 all years: n 37,475, WR 67.0%, PF 1.35, +0.59%/trade (2x cost +0.39), vs control +0.31% (t 3.43), vs SPY +0.10% (t 1.05).
- V6 and V8 beat SPY out of sample (t 2.7 / 2.4) but were NOT the DEV winner; picking them now would be choosing on the test data.
  They are recorded as labels (`rsRank`, `spyDip`) on every shadow signal so the forward data decides.
- Shadow exit switched to V3 in 2.0.54 (no graded signals existed yet under the old exit).

## Round 3b (14/12): the whole account, the real bar (`--portfolio`)
$100k from 2017; idle money in SPY; up to 10 slots of 10% for pullback-leader signals (V3 exit); seeded random pick when signals
outnumber free slots; 0.1% a side on stock trades. Same sleeve fed random uptrend stocks as control.

| Period | SPY CAGR / Sharpe / max DD | SPY + pullback slots | SPY + random-stock slots |
|---|---|---|---|
| 2017-2022 | 9.2% / 0.54 / -34% | 0.3% / 0.15 / -47% | 1.4% / 0.17 / -46% |
| 2023-2026 | 16.9% / 1.09 / -19% | 18.4% / 0.77 / -21% | 11.1% / 0.62 / -24% |
| 2017-2026 | **12.2% / 0.72 / -34%** | **7.1% / 0.39 / -47%** | 5.2% / 0.34 / -46% |

- The account LOSES to SPY. Trades taken by the account averaged only +0.14% (4,911 trades, WR 63.6%) vs +0.59% for all signals:
  signals bunch up in sell-offs, the 10 slots fill on the first dip days (which keep falling, e.g. March 2020: ZG, Z, LW -35..-42%)
  and are full when the better late signals come. Per-trade averages over all signals overstate what an account can capture.
- Turnover cost is the other killer: a slot that trades every ~4 days pays 0.2% about 60 times a year, roughly 12% a year per slot
  before any edge. Short-hold setups need a much bigger per-trade edge than +0.1-0.3% to beat buy-and-hold.
- Final verdict after 3 rounds: no setup tested tonight beats SPY at the account level with free daily data. Keep SPY as the core
  (plan of 30/11). Pullback stays a shadow label: its edge over random stocks is real in the data (t 3.4) but too small and too
  crash-exposed to beat simply holding SPY.
