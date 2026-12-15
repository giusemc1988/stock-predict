# Atlas ledger (auto, no AI)

As of 2026-12-15T15:00:30.355Z. All: 500 trades, WR 40%, PF 0.87, net $-384.69, costs $250.53. Last 50: WR 32%, PF 0.83, net $-84.04.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-14: Atlas -0.38% vs SPY buy-and-hold -9.41%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-384.69 vs SPY $312.85.
- All: avg per trade -0.02% vs SPY 0.014% in the same minutes = **-0.034%** (t -0.23, 500 trades).
- Last 50: avg per trade 0.034% vs SPY -0.302% in the same minutes = **+0.336%** (t 0.57, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.87
- NO  profit factor lower bound (5% bootstrap) above 1: 0.67
- NO  at least 90 days of history: 53
- OK  max drawdown under $3,000: 747
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.034% t -0.23

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 465 | 40.4% | 0.88 | -312.37 | 238.47 |
| long | 35 | 34.3% | 0.78 | -72.32 | 12.06 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 419 | 39.9% | 0.92 | -227.76 | 218.1 |
| watchlist | 37 | 29.7% | 0.22 | -126.21 | 17.73 |
| active | 44 | 50% | 0.82 | -30.72 | 14.7 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 180 | 40.6% | 0.89 | -169.71 | 101.37 |
| 11:00 | 51 | 37.3% | 0.55 | -151.14 | 27.69 |
| 10:00 | 95 | 36.8% | 0.86 | -73.99 | 43.92 |
| 15:00 | 34 | 38.2% | 0.54 | -57.78 | 23.87 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 39 | 38.5% | 0.85 | -6.92 | 9.08 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 146 | 44.5% | 0.73 | -219.39 | 57.2 |
| Tue | 80 | 38.8% | 0.55 | -153.12 | 33.73 |
| Wed | 108 | 44.4% | 0.83 | -139.36 | 75.49 |
| Fri | 42 | 42.9% | 1.14 | 38.8 | 19.39 |
| Mon | 124 | 30.6% | 1.11 | 88.38 | 64.72 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 161 | 44.1% | 0.9 | -133.64 | 99.81 |
| 1-2% | 155 | 41.3% | 0.85 | -94.71 | 78.04 |
| <1% | 43 | 34.9% | 0.18 | -90.23 | 16.86 |
| 3%+ | 141 | 35.5% | 0.93 | -66.11 | 55.82 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 170 | 40% | 0.74 | -357.22 | 102.98 |
| 1-1.5x | 70 | 44.3% | 0.79 | -74.96 | 37.45 |
| <1x | 104 | 38.5% | 0.71 | -36.89 | 16.75 |
| 1.5-3x | 156 | 39.1% | 1.07 | 84.38 | 93.35 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 133 | 35.3% | 0.56 | -412.4 | 64.97 |
| $100+ | 168 | 42.9% | 0.96 | -29.18 | 85.08 |
| <$10 | 93 | 36.6% | 0.96 | -28.05 | 50.1 |
| $30-100 | 106 | 44.3% | 1.16 | 84.94 | 50.38 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 75 | 17.3% | 0.32 | -869.9 | 58.5 |
| 30-90m | 131 | 35.1% | 0.88 | -108.04 | 62.78 |
| 4h+ | 56 | 48.2% | 1.93 | 236.99 | 30.03 |
| 1.5-4h | 238 | 47.9% | 1.57 | 356.26 | 99.22 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 195 | 0% | 0 | -2676.17 | 127.86 |
| time | 120 | 53.3% | 0.83 | -36.75 | 47.86 |
| signal | 5 | 20% | 0.08 | -16.37 | 1.54 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 103 | 57.3% | 4.51 | 356.72 | 46.35 |
| target | 74 | 100% | 99 | 1966.69 | 25.44 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 245 | 42.4% | 0.86 | -218.19 | 108.83 |
| normal | 245 | 38.4% | 0.92 | -118.89 | 136.09 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 283 | 40.6% | 0.69 | -506.05 | 132.4 |
| A | 154 | 36.4% | 0.93 | -81.09 | 83.52 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 62 | 45.2% | 1.71 | 197.85 | 34.14 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 500 | 40% | 0.87 | -384.69 | 250.53 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 435 | 41.4% | 0.86 | -356.4 | 212.27 |
| no company news | 49 | 24.5% | 0.82 | -86.53 | 29.14 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: fda | 1 | 0% | 0 | -1.52 | 0.99 |
| news: analyst | 7 | 42.9% | 1.93 | 24.36 | 3.16 |
| news: deal | 4 | 75% | 14.52 | 47.05 | 2.38 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 271 | 34.3% | 0.86 | -357.12 | 183.38 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 194 | 51% | 1.36 | 78.13 | 29.41 |
