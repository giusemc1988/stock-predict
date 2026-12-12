# Atlas ledger (auto, no AI)

As of 2026-12-12T10:39:54.653Z. All: 500 trades, WR 39.8%, PF 0.87, net $-395.25, costs $249.55. Last 50: WR 32%, PF 0.84, net $-80.14.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-11: Atlas -0.4% vs SPY buy-and-hold -8.37%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-395.25 vs SPY $332.84.
- All: avg per trade -0.035% vs SPY 0.021% in the same minutes = **-0.056%** (t -0.38, 500 trades).
- Last 50: avg per trade 0.048% vs SPY -0.221% in the same minutes = **+0.269%** (t 0.45, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.87
- NO  profit factor lower bound (5% bootstrap) above 1: 0.66
- NO  at least 90 days of history: 50
- OK  max drawdown under $3,000: 742
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.056% t -0.38

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 466 | 40.3% | 0.88 | -314.66 | 238.01 |
| long | 34 | 32.4% | 0.75 | -80.59 | 11.54 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 418 | 39.7% | 0.91 | -236.84 | 216.92 |
| watchlist | 38 | 28.9% | 0.21 | -127.69 | 17.93 |
| active | 44 | 50% | 0.82 | -30.72 | 14.7 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 178 | 40.4% | 0.89 | -166.05 | 100.01 |
| 11:00 | 52 | 36.5% | 0.54 | -158.21 | 27.88 |
| 10:00 | 96 | 36.5% | 0.85 | -81.14 | 44.11 |
| 15:00 | 34 | 38.2% | 0.54 | -57.78 | 23.87 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 39 | 38.5% | 0.85 | -6.92 | 9.08 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 149 | 43.6% | 0.71 | -235.09 | 57.78 |
| Tue | 79 | 38% | 0.53 | -161.39 | 33.21 |
| Wed | 108 | 44.4% | 0.83 | -139.36 | 75.49 |
| Fri | 42 | 42.9% | 1.14 | 38.8 | 19.39 |
| Mon | 122 | 31.1% | 1.13 | 101.79 | 63.68 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 158 | 44.3% | 0.9 | -128.5 | 98.25 |
| 1-2% | 155 | 41.3% | 0.85 | -94.71 | 78.04 |
| <1% | 44 | 34.1% | 0.18 | -91.71 | 17.06 |
| 3%+ | 143 | 35% | 0.92 | -80.33 | 56.2 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 169 | 40.2% | 0.74 | -350.96 | 102.13 |
| 1-1.5x | 71 | 43.7% | 0.78 | -82.03 | 37.64 |
| <1x | 105 | 38.1% | 0.7 | -38.37 | 16.95 |
| 1.5-3x | 155 | 38.7% | 1.07 | 76.11 | 92.83 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 133 | 35.3% | 0.56 | -412.4 | 64.97 |
| <$10 | 95 | 35.8% | 0.95 | -42.27 | 50.48 |
| $100+ | 168 | 42.9% | 0.98 | -17.63 | 84.69 |
| $30-100 | 104 | 44.2% | 1.14 | 77.05 | 49.41 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 77 | 16.9% | 0.31 | -884.12 | 58.88 |
| 30-90m | 132 | 34.8% | 0.87 | -109.52 | 62.98 |
| 4h+ | 54 | 48.1% | 1.9 | 229.1 | 29.06 |
| 1.5-4h | 237 | 48.1% | 1.6 | 369.29 | 98.63 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 196 | 0% | 0 | -2678.46 | 127.4 |
| time | 120 | 53.3% | 0.83 | -36.75 | 47.86 |
| signal | 5 | 20% | 0.08 | -16.37 | 1.54 |
| hold | 2 | 50% | 3.4 | 12.92 | 0.96 |
| close | 103 | 57.3% | 4.51 | 356.72 | 46.35 |
| target | 74 | 100% | 99 | 1966.69 | 25.44 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 244 | 42.6% | 0.86 | -217.81 | 108.38 |
| normal | 246 | 37.8% | 0.91 | -129.83 | 135.56 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 284 | 40.1% | 0.69 | -516.99 | 131.87 |
| A | 153 | 36.6% | 0.93 | -80.71 | 83.07 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 62 | 45.2% | 1.71 | 197.85 | 34.14 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 438 | 41.1% | 0.85 | -372.1 | 212.85 |
| no company news | 47 | 25.5% | 0.84 | -73.12 | 28.1 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: fda | 1 | 0% | 0 | -1.52 | 0.99 |
| news: analyst | 7 | 42.9% | 1.93 | 24.36 | 3.16 |
| news: deal | 3 | 66.7% | 12.14 | 38.78 | 1.86 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 268 | 34.3% | 0.86 | -351.98 | 181.82 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 197 | 50.3% | 1.27 | 62.43 | 29.99 |
