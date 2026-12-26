# Atlas ledger (auto, no AI)

As of 2026-12-26T00:20:10.325Z. All: 500 trades, WR 36.8%, PF 0.72, net $-1101.5, costs $281.5. Last 50: WR 18%, PF 0.22, net $-767.02.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-25: Atlas -1.1% vs SPY buy-and-hold -3.05%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-1101.5 vs SPY $418.82.
- All: avg per trade -0.143% vs SPY 0.071% in the same minutes = **-0.214%** (t -1.41, 500 trades).
- Last 50: avg per trade -1.352% vs SPY 0.37% in the same minutes = **-1.722%** (t -3.22, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.72
- NO  profit factor lower bound (5% bootstrap) above 1: 0.55
- NO  at least 90 days of history: 64
- OK  max drawdown under $3,000: 1516
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.214% t -1.41

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 458 | 37.3% | 0.73 | -919.79 | 265.99 |
| long | 42 | 31% | 0.59 | -181.71 | 15.51 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 420 | 36.4% | 0.76 | -832.23 | 246.16 |
| active | 45 | 46.7% | 0.5 | -144.01 | 18.01 |
| watchlist | 35 | 28.6% | 0.21 | -125.26 | 17.33 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 201 | 37.8% | 0.73 | -558.18 | 120.04 |
| 10:00 | 97 | 34% | 0.7 | -212.43 | 51.66 |
| 11:00 | 39 | 33.3% | 0.52 | -156.18 | 25.7 |
| 13:00 | 38 | 31.6% | 0.2 | -121.05 | 13.56 |
| 15:00 | 36 | 33.3% | 0.44 | -84.1 | 25.39 |
| 14:00 | 31 | 41.9% | 0.21 | -76.79 | 7.42 |
| 12:00 | 38 | 44.7% | 0.63 | -53.3 | 18.61 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Wed | 121 | 41.3% | 0.57 | -577.21 | 93.83 |
| Tue | 84 | 36.9% | 0.39 | -298.23 | 39.57 |
| Thu | 114 | 39.5% | 0.71 | -247.53 | 56.17 |
| Fri | 53 | 37.7% | 0.93 | -27.76 | 24.24 |
| Mon | 128 | 29.7% | 1.06 | 49.23 | 67.69 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 190 | 38.4% | 0.64 | -739.74 | 130.22 |
| 3%+ | 149 | 34.9% | 0.85 | -171.5 | 61.78 |
| <1% | 37 | 24.3% | 0.14 | -95.33 | 16.06 |
| 1-2% | 124 | 40.3% | 0.84 | -94.93 | 73.44 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 187 | 34.8% | 0.52 | -978.02 | 125.36 |
| 1-1.5x | 60 | 41.7% | 0.81 | -65.79 | 35.96 |
| <1x | 86 | 34.9% | 0.55 | -52.65 | 14.07 |
| 1.5-3x | 167 | 38.3% | 1 | -5.04 | 106.11 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 138 | 31.9% | 0.44 | -700.54 | 76.43 |
| $30-100 | 110 | 39.1% | 0.73 | -236.21 | 56.93 |
| <$10 | 96 | 37.5% | 0.88 | -111.4 | 58.75 |
| $100+ | 156 | 39.1% | 0.94 | -53.35 | 89.39 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 82 | 17.1% | 0.28 | -1067.8 | 67.01 |
| 30-90m | 129 | 32.6% | 0.71 | -317.23 | 71.02 |
| 4h+ | 67 | 46.3% | 1.13 | 68.91 | 38.24 |
| 1.5-4h | 222 | 43.7% | 1.28 | 214.62 | 105.23 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 209 | 0% | 0 | -3441.71 | 150.02 |
| time | 106 | 47.2% | 0.57 | -120.52 | 50.19 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 104 | 54.8% | 3.65 | 415.51 | 52.34 |
| target | 74 | 100% | 99 | 2038.41 | 26.13 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 242 | 38% | 0.67 | -661.66 | 122.47 |
| normal | 248 | 36.3% | 0.79 | -392.23 | 153.42 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 284 | 38% | 0.57 | -950.95 | 151.01 |
| A | 152 | 32.9% | 0.86 | -181.57 | 88.87 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 63 | 39.7% | 1.06 | 26.42 | 41.15 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 493 | 36.9% | 0.72 | -1093.92 | 277.29 |
| within 0.3% | 6 | 16.7% | 0.37 | -26.98 | 3.93 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| no company news | 70 | 21.4% | 0.49 | -518.69 | 48.26 |
| untagged | 402 | 39.8% | 0.82 | -481.64 | 216.52 |
| news: analyst | 15 | 26.7% | 0.39 | -92.21 | 8.71 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 316 | 32% | 0.69 | -1080.5 | 220.92 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 149 | 50.3% | 1.52 | 84.7 | 22.84 |
