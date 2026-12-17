# Atlas ledger (auto, no AI)

As of 2026-12-17T01:29:35.923Z. All: 500 trades, WR 39.6%, PF 0.86, net $-429.82, costs $252.84. Last 50: WR 22%, PF 0.57, net $-216.25.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-16: Atlas -0.43% vs SPY buy-and-hold -9.83%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-429.82 vs SPY $303.27.
- All: avg per trade -0.033% vs SPY 0.01% in the same minutes = **-0.043%** (t -0.3, 500 trades).
- Last 50: avg per trade -0.804% vs SPY -0.408% in the same minutes = **-0.396%** (t -0.84, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.86
- NO  profit factor lower bound (5% bootstrap) above 1: 0.65
- NO  at least 90 days of history: 55
- OK  max drawdown under $3,000: 809
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.043% t -0.3

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 463 | 40.2% | 0.87 | -344.43 | 240.01 |
| long | 37 | 32.4% | 0.75 | -85.39 | 12.83 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 420 | 39.3% | 0.9 | -274.88 | 220.61 |
| watchlist | 36 | 30.6% | 0.22 | -124.22 | 17.53 |
| active | 44 | 50% | 0.82 | -30.72 | 14.7 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 180 | 40% | 0.88 | -183.28 | 101.88 |
| 11:00 | 50 | 38% | 0.56 | -143.59 | 27.5 |
| 10:00 | 94 | 36.2% | 0.81 | -101.01 | 44.78 |
| 15:00 | 36 | 36.1% | 0.49 | -69.87 | 25 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 39 | 38.5% | 0.85 | -6.92 | 9.08 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 139 | 45.3% | 0.74 | -202.79 | 56.2 |
| Wed | 112 | 42.9% | 0.78 | -184.46 | 77.49 |
| Tue | 81 | 38.3% | 0.53 | -165.01 | 34.17 |
| Fri | 42 | 42.9% | 1.14 | 38.8 | 19.39 |
| Mon | 126 | 30.2% | 1.11 | 83.64 | 65.59 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 165 | 43% | 0.87 | -178.82 | 102.31 |
| 1-2% | 151 | 41.1% | 0.85 | -94.92 | 77.52 |
| <1% | 43 | 34.9% | 0.18 | -90.23 | 16.86 |
| 3%+ | 141 | 35.5% | 0.93 | -65.85 | 56.15 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 170 | 38.8% | 0.72 | -393.43 | 104.07 |
| 1-1.5x | 69 | 44.9% | 0.8 | -71.02 | 37.25 |
| <1x | 104 | 38.5% | 0.71 | -36.89 | 16.75 |
| 1.5-3x | 157 | 38.9% | 1.06 | 71.52 | 94.77 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 133 | 34.6% | 0.55 | -427.94 | 65.35 |
| $100+ | 165 | 43% | 0.96 | -27.47 | 84.72 |
| <$10 | 90 | 37.8% | 0.99 | -9.51 | 49.52 |
| $30-100 | 112 | 42% | 1.06 | 35.1 | 53.25 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 75 | 17.3% | 0.32 | -869.89 | 58.89 |
| 30-90m | 130 | 34.6% | 0.86 | -127.73 | 63.17 |
| 4h+ | 58 | 46.6% | 1.89 | 232.25 | 30.9 |
| 1.5-4h | 237 | 47.7% | 1.52 | 335.55 | 99.88 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 194 | 0% | 0 | -2682.64 | 128.34 |
| time | 122 | 52.5% | 0.75 | -59.17 | 48.88 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 105 | 56.2% | 4.03 | 344.63 | 47.48 |
| target | 72 | 100% | 99 | 1960.55 | 25.32 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 247 | 41.3% | 0.83 | -269.51 | 111.21 |
| normal | 243 | 38.7% | 0.92 | -112.7 | 136.02 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 284 | 40.5% | 0.68 | -534.77 | 133.92 |
| A | 152 | 35.5% | 0.92 | -86.97 | 83.73 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 63 | 44.4% | 1.64 | 187.32 | 34.72 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 499 | 39.7% | 0.86 | -419.29 | 252.26 |
| within 0.3% | 1 | 0% | 0 | -10.53 | 0.58 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 429 | 41.5% | 0.86 | -353.95 | 211.66 |
| no company news | 51 | 23.5% | 0.81 | -91.27 | 30.01 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |
| news: analyst | 7 | 42.9% | 1.93 | 24.36 | 3.16 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 278 | 33.5% | 0.84 | -418.85 | 186.69 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 187 | 51.9% | 1.49 | 94.73 | 28.41 |
