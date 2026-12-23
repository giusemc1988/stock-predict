# Overnight search for a real edge (2026-12-23)

Chanh asked for every possible way to make Atlas signals profitable, new ideas included. Paper only.
Scripts: `/mnt/project-files/atlas/overnight-2026-12-23/`. Rules and the split date were written before the results were seen. Costs: crypto 0.3% per side (also 0.6%), ETFs 0.05% per side (also 0.1%).

## Round 1: trend rules, daily bars
- ETFs, 2017 to now: SPY Sharpe 0.83. SPY>SMA200 0.68, dual momentum 0.43, 9-ETF trend 0.74, top-3 momentum 0.71, TQQQ>SMA200 0.83 with a 70% drawdown. **None beats SPY after risk.**
- Crypto, 2021 to now: BTC held Sharpe 0.41. BTC>SMA200 0.51, 28-day momentum 0.78, Donchian 0.48, **BTC+ETH ensemble trend 0.78**, the same with a volatility target 0.75, top-3 coins 0.99 (coins picked with hindsight, 66% drawdown, -40% in the last 12 months).

## Round 2: new ideas, hourly bars, 11 coins, DEV before 2023, OOS after
| Idea | OOS net per trade | Verdict |
|---|---|---|
| Negative funding, long 3 days | -0.17% | dead |
| 3 lowest-funding coins minus basket, weekly | -0.34% | dead |
| BTC jumps, buy the laggards / the leaders | -0.45% / -0.25% | dead |
| Best BTC 2-hour window (picked on DEV) | -0.54% | real pattern (+0.06% gross, t 3), far under the fee |
| Friday to Sunday, BTC / alts | -0.35% / -0.25% | dead |
| 80% of coins down 10% in 3 days, hold 7 days | +1.08%, 21 events | too few, t 0.5 |
| Trend only when funding is not hot | Sharpe 0.49 vs 0.90 without the filter | worse |
| Hourly liquidation flush, hold 24h | +0.34% through November | **killed by the stress test** |

The flush looked best (t 2.8 against random). It then failed: entering 1 hour later leaves +0.08%, without the best 5 days it is -0.08%, the untouched December data gave -4.46% per trade (16 trades on 2 days), and a 5-slot account lost 11% since 2023.
Funding carry (own the coin, short the perpetual) is the one structural income found, but it shrank to 3.1% (BTC) and 2.0% (ETH) before fees in 2026.

## Kept: BTC + ETH ensemble trend, as a forward paper test
Half the account per coin, a quarter of that half for each of the 20/50/100/200-day averages the last finished close is above. Simulated the way the Worker runs it (weekdays, 20:00 UTC bar, previous day's close):

| Period, 0.3% per side | Signal | Hold BTC+ETH |
|---|---|---|
| Aug 2019 to Dec 2026 | +332%, Sharpe 1.14, maxDD -56% | +240%, 0.85, -77% |
| 2023 to Dec 2026 | +139%, 0.83, -39% | +103%, 0.60, -68% |
| Last 12 months | +2%, 0.20, -15% | -47%, -0.90, -58% |

At 0.6% per side the 2023+ result is +94% against +103% for holding. Daily alpha over BTC has t about 1.6, below 2 even before counting the 23 ideas tried, so this is **not a proven edge**. Its likely benefit is smaller falls, not higher returns.

Forward test: KV `crypto:trend`, runner `src/worker/cryptoTrend.ts`. Decision rule, set now: after 6 months keep it only if its drawdown is smaller AND its Sharpe is higher than holding; otherwise turn it off. No tuning meanwhile.
