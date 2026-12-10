# Atlas ledger (auto, no AI)

As of 2026-12-10T08:56:08.127Z. All: 500 trades, WR 39.8%, PF 0.9, net $-292.55, costs $243.87. Last 50: WR 34%, PF 1.16, net $64.55.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-09: Atlas -0.29% vs SPY buy-and-hold -6.86%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-292.55 vs SPY $365.76.
- All: avg per trade -0.003% vs SPY 0.021% in the same minutes = **-0.024%** (t -0.17, 500 trades).
- Last 50: avg per trade 0.693% vs SPY -0.09% in the same minutes = **+0.783%** (t 1.39, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.9
- NO  profit factor lower bound (5% bootstrap) above 1: 0.69
- NO  at least 90 days of history: 48
- OK  max drawdown under $3,000: 726
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.024% t -0.17

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 468 | 40.2% | 0.91 | -247.35 | 232.7 |
| long | 32 | 34.4% | 0.84 | -45.2 | 11.17 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 417 | 39.8% | 0.95 | -133.16 | 211.04 |
| watchlist | 39 | 28.2% | 0.21 | -128.67 | 18.13 |
| active | 44 | 50% | 0.82 | -30.72 | 14.7 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 11:00 | 52 | 36.5% | 0.54 | -158.21 | 27.88 |
| 09:00 | 177 | 40.7% | 0.94 | -84.42 | 95.99 |
| 10:00 | 97 | 36.1% | 0.88 | -60.07 | 42.45 |
| 15:00 | 34 | 38.2% | 0.54 | -57.78 | 23.87 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 39 | 38.5% | 0.85 | -6.92 | 9.08 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 153 | 42.5% | 0.75 | -198.6 | 55.15 |
| Tue | 79 | 38% | 0.53 | -161.39 | 33.21 |
| Wed | 108 | 44.4% | 0.83 | -139.36 | 75.49 |
| Mon | 122 | 31.1% | 1.13 | 101.79 | 63.68 |
| Fri | 38 | 47.4% | 1.48 | 105.01 | 16.34 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 1-2% | 161 | 40.4% | 0.84 | -101.78 | 78.7 |
| <1% | 45 | 33.3% | 0.18 | -92.69 | 17.26 |
| 2-3% | 155 | 45.2% | 0.94 | -75.69 | 94.28 |
| 3%+ | 139 | 35.3% | 0.98 | -22.39 | 53.63 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 167 | 40.7% | 0.77 | -304.94 | 98.42 |
| 1-1.5x | 72 | 43.1% | 0.77 | -85.7 | 37.84 |
| <1x | 105 | 38.1% | 0.7 | -38.37 | 16.95 |
| 1.5-3x | 156 | 38.5% | 1.12 | 136.46 | 90.66 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 131 | 36.6% | 0.61 | -347.49 | 63.02 |
| <$10 | 96 | 35.4% | 0.94 | -49.01 | 50.67 |
| $100+ | 173 | 41.6% | 1 | -0.38 | 84.49 |
| $30-100 | 100 | 45% | 1.21 | 104.33 | 45.69 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 80 | 16.3% | 0.32 | -866.62 | 58.57 |
| 30-90m | 135 | 34.8% | 0.87 | -111.73 | 61.82 |
| 4h+ | 52 | 50% | 2.21 | 264.49 | 28.69 |
| 1.5-4h | 233 | 48.5% | 1.75 | 421.31 | 94.79 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 197 | 0% | 0 | -2577.73 | 123.58 |
| time | 119 | 53.8% | 0.84 | -35.21 | 46.7 |
| signal | 4 | 0% | 0 | -17.87 | 0.78 |
| hold | 2 | 50% | 3.4 | 12.92 | 0.96 |
| close | 103 | 57.3% | 4.51 | 356.72 | 46.35 |
| target | 75 | 100% | 99 | 1968.62 | 25.5 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 244 | 42.6% | 0.89 | -157.24 | 105.19 |
| normal | 246 | 37.8% | 0.94 | -87.7 | 133.07 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 290 | 39.3% | 0.7 | -497.51 | 132.01 |
| A | 150 | 38% | 0.98 | -23.3 | 79.9 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 59 | 45.8% | 1.89 | 223.66 | 31.49 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 447 | 40.5% | 0.85 | -389.12 | 214 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| no company news | 41 | 29.3% | 1.06 | 20.86 | 23.83 |
| news: deal | 3 | 66.7% | 12.14 | 38.78 | 1.86 |
| news: analyst | 5 | 40% | 84.76 | 48.58 | 1.59 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 259 | 35.1% | 0.9 | -232.26 | 174.99 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 206 | 48.5% | 1.18 | 45.41 | 31.14 |
