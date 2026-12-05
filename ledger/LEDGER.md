# Atlas ledger (auto, no AI)

As of 2026-12-05T02:33:33.250Z. All: 500 trades, WR 41.2%, PF 0.93, net $-185.94, costs $229. Last 50: WR 36%, PF 1.78, net $185.6.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-21 to 2026-12-04: Atlas -0.19% vs SPY buy-and-hold -5.57%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-185.94 vs SPY $394.9.
- All: avg per trade 0.015% vs SPY 0.022% in the same minutes = **-0.007%** (t -0.05, 500 trades).
- Last 50: avg per trade 0.872% vs SPY 0.266% in the same minutes = **+0.606%** (t 0.91, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.93
- NO  profit factor lower bound (5% bootstrap) above 1: 0.71
- NO  at least 90 days of history: 44
- OK  max drawdown under $3,000: 726
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.007% t -0.05

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 469 | 41.8% | 0.95 | -127.56 | 218.72 |
| long | 31 | 32.3% | 0.79 | -58.38 | 10.28 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| watchlist | 43 | 25.6% | 0.2 | -135.4 | 18.93 |
| gainer | 413 | 41.6% | 0.99 | -26.08 | 195.42 |
| active | 44 | 52.3% | 0.86 | -24.46 | 14.65 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 11:00 | 51 | 37.3% | 0.59 | -127.37 | 26.86 |
| 09:00 | 169 | 41.4% | 0.94 | -80.3 | 86.85 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 15:00 | 38 | 42.1% | 0.59 | -50.65 | 24.03 |
| 14:00 | 37 | 48.6% | 0.52 | -28.47 | 6.07 |
| 13:00 | 52 | 42.3% | 0.89 | -6.71 | 11.58 |
| 10:00 | 88 | 37.5% | 1.01 | 3.24 | 34.88 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 159 | 41.5% | 0.74 | -206.54 | 55.91 |
| Tue | 71 | 38% | 0.38 | -166.32 | 26.29 |
| Wed | 119 | 48.7% | 0.84 | -126.06 | 73.76 |
| Fri | 37 | 48.6% | 1.52 | 110.4 | 15.78 |
| Mon | 114 | 32.5% | 1.32 | 202.58 | 57.26 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <1% | 48 | 31.3% | 0.17 | -95.28 | 17.86 |
| 1-2% | 174 | 43.1% | 0.86 | -88.35 | 80.86 |
| 3%+ | 129 | 36.4% | 0.95 | -41.43 | 46.35 |
| 2-3% | 149 | 46.3% | 1.04 | 39.12 | 83.93 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 152 | 43.4% | 0.87 | -145.03 | 84.64 |
| 1-1.5x | 74 | 44.6% | 0.78 | -82.08 | 38.14 |
| <1x | 119 | 38.7% | 0.7 | -43.81 | 19.65 |
| 1.5-3x | 155 | 39.4% | 1.08 | 84.98 | 86.57 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 126 | 38.1% | 0.6 | -314.77 | 56.23 |
| $100+ | 178 | 41.6% | 0.98 | -13.25 | 82.03 |
| <$10 | 98 | 37.8% | 0.99 | -11.08 | 50.15 |
| $30-100 | 98 | 48% | 1.38 | 153.16 | 40.59 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 80 | 17.5% | 0.35 | -734.68 | 53.28 |
| 30-90m | 138 | 35.5% | 0.82 | -158.52 | 61.37 |
| 4h+ | 47 | 48.9% | 1.99 | 214.36 | 24.57 |
| 1.5-4h | 235 | 51.1% | 2.08 | 492.9 | 89.78 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 192 | 0% | 0 | -2391.17 | 114.39 |
| signal | 3 | 0% | 0 | -12.27 | 0.53 |
| time | 113 | 56.6% | 1.06 | 10.29 | 41.9 |
| hold | 1 | 100% | 99 | 18.31 | 0.4 |
| close | 118 | 57.6% | 4.09 | 340.87 | 47.4 |
| target | 73 | 100% | 99 | 1848.03 | 24.38 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| normal | 255 | 38.8% | 0.93 | -87.56 | 129.78 |
| high | 235 | 44.7% | 0.96 | -50.77 | 93.61 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 294 | 41.5% | 0.76 | -358.17 | 124.25 |
| A | 148 | 38.5% | 0.98 | -17.98 | 75.96 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 57 | 45.6% | 1.8 | 185.61 | 28.32 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 471 | 41% | 0.86 | -362.96 | 217.34 |
| news: earnings | 1 | 100% | 99 | 5.57 | 0.32 |
| news: deal | 1 | 100% | 99 | 24.62 | 0.27 |
| news: analyst | 5 | 40% | 84.76 | 48.58 | 1.59 |
| no company news | 22 | 40.9% | 1.59 | 98.25 | 9.48 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 234 | 36.8% | 0.94 | -120.97 | 155.76 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 231 | 48.5% | 1.15 | 40.73 | 35.5 |
