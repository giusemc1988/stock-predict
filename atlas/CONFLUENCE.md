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
