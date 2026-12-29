# Atlas ledger (auto, no AI)

As of 2026-12-29T03:05:43.699Z. All: 500 trades, WR 36.8%, PF 0.72, net $-1113.65, costs $281.76. Last 50: WR 18%, PF 0.22, net $-754.03.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-28: Atlas -1.11% vs SPY buy-and-hold -3.5%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-1113.65 vs SPY $417.84.
- All: avg per trade -0.148% vs SPY 0.071% in the same minutes = **-0.218%** (t -1.44, 500 trades).
- Last 50: avg per trade -1.351% vs SPY 0.346% in the same minutes = **-1.697%** (t -3.18, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.72
- NO  profit factor lower bound (5% bootstrap) above 1: 0.54
- NO  at least 90 days of history: 67
- OK  max drawdown under $3,000: 1516
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.218% t -1.44

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 458 | 37.3% | 0.73 | -931.94 | 266.25 |
| long | 42 | 31% | 0.59 | -181.71 | 15.51 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 419 | 36.5% | 0.76 | -831.58 | 245.96 |
| active | 46 | 45.7% | 0.48 | -156.81 | 18.47 |
| watchlist | 35 | 28.6% | 0.21 | -125.26 | 17.33 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 201 | 37.8% | 0.73 | -558.18 | 120.04 |
| 10:00 | 98 | 33.7% | 0.69 | -225.23 | 52.12 |
| 11:00 | 39 | 33.3% | 0.52 | -156.18 | 25.7 |
| 13:00 | 38 | 31.6% | 0.2 | -121.05 | 13.56 |
| 15:00 | 35 | 34.3% | 0.44 | -83.45 | 25.19 |
| 14:00 | 31 | 41.9% | 0.21 | -76.79 | 7.42 |
| 12:00 | 38 | 44.7% | 0.63 | -53.3 | 18.61 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Wed | 121 | 41.3% | 0.57 | -577.21 | 93.83 |
| Tue | 84 | 36.9% | 0.39 | -298.23 | 39.57 |
| Thu | 113 | 39.8% | 0.72 | -246.88 | 55.97 |
| Fri | 53 | 37.7% | 0.93 | -27.76 | 24.24 |
| Mon | 129 | 29.5% | 1.04 | 36.43 | 68.15 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 191 | 38.2% | 0.63 | -752.54 | 130.68 |
| 3%+ | 149 | 34.9% | 0.85 | -171.5 | 61.78 |
| <1% | 37 | 24.3% | 0.14 | -95.33 | 16.06 |
| 1-2% | 123 | 40.7% | 0.84 | -94.28 | 73.24 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 187 | 34.8% | 0.52 | -978.02 | 125.36 |
| 1-1.5x | 60 | 41.7% | 0.81 | -65.79 | 35.96 |
| <1x | 85 | 35.3% | 0.55 | -52 | 13.87 |
| 1.5-3x | 168 | 38.1% | 0.99 | -17.84 | 106.57 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 139 | 31.7% | 0.44 | -713.34 | 76.89 |
| $30-100 | 110 | 39.1% | 0.73 | -236.21 | 56.93 |
| <$10 | 96 | 37.5% | 0.88 | -111.4 | 58.75 |
| $100+ | 155 | 39.4% | 0.94 | -52.7 | 89.19 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 82 | 17.1% | 0.28 | -1067.8 | 67.01 |
| 30-90m | 129 | 32.6% | 0.7 | -329.38 | 71.28 |
| 4h+ | 67 | 46.3% | 1.13 | 68.91 | 38.24 |
| 1.5-4h | 222 | 43.7% | 1.28 | 214.62 | 105.23 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 210 | 0% | 0 | -3454.51 | 150.48 |
| time | 106 | 47.2% | 0.57 | -120.52 | 50.19 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 103 | 55.3% | 3.66 | 416.16 | 52.14 |
| target | 74 | 100% | 99 | 2038.41 | 26.13 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 242 | 38% | 0.67 | -661.66 | 122.47 |
| normal | 248 | 36.3% | 0.78 | -404.38 | 153.68 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 285 | 37.9% | 0.56 | -963.75 | 151.47 |
| A | 151 | 33.1% | 0.86 | -180.92 | 88.67 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 63 | 39.7% | 1.06 | 26.42 | 41.15 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 493 | 36.9% | 0.71 | -1106.07 | 277.55 |
| within 0.3% | 6 | 16.7% | 0.37 | -26.98 | 3.93 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| no company news | 70 | 21.4% | 0.49 | -518.69 | 48.26 |
| untagged | 402 | 39.8% | 0.81 | -493.79 | 216.78 |
| news: analyst | 15 | 26.7% | 0.39 | -92.21 | 8.71 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 317 | 31.9% | 0.69 | -1093.3 | 221.38 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 148 | 50.7% | 1.52 | 85.35 | 22.64 |
