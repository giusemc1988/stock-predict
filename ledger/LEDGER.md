# Atlas ledger (auto, no AI)

As of 2027-01-02T01:24:16.051Z. All: 500 trades, WR 35.2%, PF 0.68, net $-1295.15, costs $285.99. Last 50: WR 12%, PF 0.17, net $-843.59.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-26 to 2026-12-31: Atlas -1.3% vs SPY buy-and-hold -5.22%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-1295.15 vs SPY $397.77.
- All: avg per trade -0.295% vs SPY 0.062% in the same minutes = **-0.357%** (t -2.26, 500 trades).
- Last 50: avg per trade -2.229% vs SPY 0.206% in the same minutes = **-2.436%** (t -3.96, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.68
- NO  profit factor lower bound (5% bootstrap) above 1: 0.53
- NO  at least 90 days of history: 66
- OK  max drawdown under $3,000: 1663
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.357% t -2.26

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 455 | 35.8% | 0.7 | -1098.14 | 269.9 |
| long | 45 | 28.9% | 0.58 | -197.01 | 16.09 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 423 | 34.8% | 0.72 | -1011.12 | 250.91 |
| active | 42 | 45.2% | 0.47 | -158.77 | 17.75 |
| watchlist | 35 | 28.6% | 0.21 | -125.26 | 17.33 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 212 | 35.4% | 0.69 | -663.24 | 124.91 |
| 10:00 | 100 | 32% | 0.64 | -276.29 | 53.95 |
| 11:00 | 39 | 33.3% | 0.5 | -166.01 | 25.61 |
| 13:00 | 34 | 26.5% | 0.16 | -137.18 | 12.88 |
| 15:00 | 31 | 35.5% | 0.44 | -82.81 | 24.49 |
| 14:00 | 26 | 42.3% | 0.18 | -76.85 | 6.42 |
| 12:00 | 38 | 44.7% | 0.63 | -53.3 | 18.61 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Wed | 123 | 40.7% | 0.57 | -578.47 | 94.67 |
| Tue | 97 | 32% | 0.3 | -444.27 | 45 |
| Thu | 101 | 38.6% | 0.69 | -275.36 | 54.2 |
| Fri | 53 | 37.7% | 0.93 | -27.76 | 24.24 |
| Mon | 126 | 28.6% | 1.04 | 30.71 | 67.88 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 200 | 35.5% | 0.6 | -873.32 | 136.58 |
| 3%+ | 153 | 34% | 0.81 | -228.56 | 62.43 |
| <1% | 33 | 21.2% | 0.1 | -97.95 | 15.26 |
| 1-2% | 114 | 40.4% | 0.84 | -95.32 | 71.72 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 196 | 32.7% | 0.49 | -1089.77 | 130.33 |
| 1.5-3x | 174 | 36.2% | 0.94 | -87.84 | 108.63 |
| 1-1.5x | 58 | 43.1% | 0.82 | -62.1 | 35.66 |
| <1x | 72 | 33.3% | 0.5 | -55.44 | 11.37 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 142 | 30.3% | 0.41 | -785.42 | 79.64 |
| $30-100 | 109 | 35.8% | 0.68 | -283.46 | 58.31 |
| <$10 | 97 | 36.1% | 0.83 | -168.04 | 58.75 |
| $100+ | 152 | 38.8% | 0.93 | -58.23 | 89.29 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 83 | 16.9% | 0.28 | -1104.85 | 67.87 |
| 30-90m | 132 | 30.3% | 0.64 | -434.09 | 74.25 |
| 4h+ | 69 | 44.9% | 1.11 | 61.1 | 39.14 |
| 1.5-4h | 216 | 42.1% | 1.23 | 182.69 | 104.73 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 225 | 0% | 0 | -3618.11 | 157.16 |
| time | 107 | 46.7% | 0.56 | -125.81 | 50.52 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 89 | 57.3% | 3.73 | 413.15 | 49.54 |
| target | 72 | 100% | 99 | 2028.81 | 25.95 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 245 | 36.7% | 0.65 | -721.53 | 124.67 |
| normal | 245 | 34.3% | 0.73 | -526.01 | 155.71 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 285 | 36.8% | 0.54 | -1042.15 | 152.47 |
| A | 151 | 31.1% | 0.8 | -264.24 | 91.21 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 63 | 36.5% | 1.01 | 6.64 | 41.84 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 492 | 35.4% | 0.68 | -1282.28 | 281.45 |
| within 0.3% | 7 | 14.3% | 0.33 | -32.27 | 4.26 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| no company news | 84 | 17.9% | 0.44 | -646.9 | 55.14 |
| untagged | 388 | 39.2% | 0.8 | -547.08 | 214.13 |
| news: analyst | 15 | 26.7% | 0.39 | -92.21 | 8.71 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 335 | 30.1% | 0.65 | -1273.52 | 228.78 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 130 | 51.5% | 1.57 | 84.07 | 19.47 |
