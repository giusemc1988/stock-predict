# Atlas ledger (auto, no AI)

As of 2026-12-31T01:10:55.718Z. All: 500 trades, WR 35.4%, PF 0.69, net $-1268.41, costs $285.42. Last 50: WR 12%, PF 0.17, net $-835.87.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-26 to 2026-12-30: Atlas -1.27% vs SPY buy-and-hold -3.93%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-1268.41 vs SPY $398.89.
- All: avg per trade -0.274% vs SPY 0.062% in the same minutes = **-0.336%** (t -2.12, 500 trades).
- Last 50: avg per trade -2.161% vs SPY 0.254% in the same minutes = **-2.415%** (t -3.94, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.69
- NO  profit factor lower bound (5% bootstrap) above 1: 0.53
- NO  at least 90 days of history: 65
- OK  max drawdown under $3,000: 1638
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.336% t -2.12

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 455 | 36% | 0.7 | -1071.4 | 269.33 |
| long | 45 | 28.9% | 0.58 | -197.01 | 16.09 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 422 | 35.1% | 0.73 | -981.12 | 250.14 |
| active | 43 | 44.2% | 0.46 | -162.03 | 17.95 |
| watchlist | 35 | 28.6% | 0.21 | -125.26 | 17.33 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 211 | 35.5% | 0.7 | -650.31 | 124.3 |
| 10:00 | 101 | 32.7% | 0.64 | -271.76 | 54.01 |
| 11:00 | 40 | 32.5% | 0.5 | -169.27 | 25.81 |
| 13:00 | 33 | 27.3% | 0.17 | -124.64 | 12.66 |
| 15:00 | 31 | 35.5% | 0.44 | -82.81 | 24.49 |
| 14:00 | 26 | 42.3% | 0.18 | -76.85 | 6.42 |
| 12:00 | 38 | 44.7% | 0.63 | -53.3 | 18.61 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Wed | 123 | 40.7% | 0.57 | -578.47 | 94.67 |
| Tue | 97 | 32% | 0.3 | -444.27 | 45 |
| Thu | 99 | 39.4% | 0.71 | -249.89 | 53.37 |
| Fri | 53 | 37.7% | 0.93 | -27.76 | 24.24 |
| Mon | 128 | 28.9% | 1.04 | 31.98 | 68.14 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 200 | 36% | 0.6 | -855.86 | 136.03 |
| 3%+ | 152 | 34.2% | 0.82 | -216.02 | 62.21 |
| 1-2% | 115 | 40% | 0.83 | -98.58 | 71.92 |
| <1% | 33 | 21.2% | 0.1 | -97.95 | 15.26 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 196 | 33.2% | 0.49 | -1072.31 | 129.78 |
| 1.5-3x | 173 | 36.4% | 0.95 | -75.3 | 108.41 |
| 1-1.5x | 59 | 42.4% | 0.81 | -65.36 | 35.86 |
| <1x | 72 | 33.3% | 0.5 | -55.44 | 11.37 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 141 | 30.5% | 0.42 | -772.49 | 79.03 |
| $30-100 | 110 | 36.4% | 0.69 | -278.93 | 58.37 |
| <$10 | 96 | 36.5% | 0.84 | -155.5 | 58.53 |
| $100+ | 153 | 38.6% | 0.93 | -61.49 | 89.49 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 83 | 16.9% | 0.28 | -1104.85 | 67.87 |
| 30-90m | 132 | 31.1% | 0.65 | -407.35 | 73.68 |
| 4h+ | 69 | 44.9% | 1.11 | 61.1 | 39.14 |
| 1.5-4h | 216 | 42.1% | 1.23 | 182.69 | 104.73 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 224 | 0% | 0 | -3595.9 | 156.53 |
| time | 107 | 46.7% | 0.56 | -125.81 | 50.52 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 89 | 57.3% | 3.73 | 413.15 | 49.54 |
| target | 73 | 100% | 99 | 2033.34 | 26.01 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 245 | 37.1% | 0.66 | -704.46 | 124.51 |
| normal | 245 | 34.3% | 0.73 | -516.34 | 155.3 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 285 | 36.8% | 0.55 | -1032.87 | 152.45 |
| A | 151 | 31.1% | 0.8 | -264.24 | 91.21 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 63 | 38.1% | 1.05 | 24.1 | 41.29 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 492 | 35.6% | 0.69 | -1255.54 | 280.88 |
| within 0.3% | 7 | 14.3% | 0.33 | -32.27 | 4.26 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| no company news | 83 | 18.1% | 0.44 | -633.97 | 54.53 |
| untagged | 389 | 39.3% | 0.8 | -533.27 | 214.17 |
| news: analyst | 15 | 26.7% | 0.39 | -92.21 | 8.71 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 333 | 30.3% | 0.66 | -1248.05 | 227.95 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 132 | 51.5% | 1.57 | 85.34 | 19.73 |
