# Atlas ledger (auto, no AI)

As of 2026-12-30T01:25:36.702Z. All: 500 trades, WR 35.6%, PF 0.69, net $-1263.47, costs $284.79. Last 50: WR 14%, PF 0.19, net $-818.08.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-29: Atlas -1.26% vs SPY buy-and-hold -3.58%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-1263.47 vs SPY $411.04.
- All: avg per trade -0.272% vs SPY 0.069% in the same minutes = **-0.341%** (t -2.15, 500 trades).
- Last 50: avg per trade -2.097% vs SPY 0.35% in the same minutes = **-2.447%** (t -3.95, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.69
- NO  profit factor lower bound (5% bootstrap) above 1: 0.53
- NO  at least 90 days of history: 68
- OK  max drawdown under $3,000: 1629
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.341% t -2.15

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 457 | 36.1% | 0.7 | -1074.81 | 269.24 |
| long | 43 | 30.2% | 0.59 | -188.66 | 15.55 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 421 | 35.2% | 0.73 | -981.25 | 249.39 |
| active | 44 | 45.5% | 0.48 | -156.96 | 18.07 |
| watchlist | 35 | 28.6% | 0.21 | -125.26 | 17.33 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 209 | 36.4% | 0.7 | -636.53 | 123.28 |
| 10:00 | 102 | 32.4% | 0.64 | -279.83 | 54.2 |
| 11:00 | 40 | 32.5% | 0.5 | -169.27 | 25.81 |
| 13:00 | 33 | 27.3% | 0.17 | -124.64 | 12.66 |
| 15:00 | 32 | 34.4% | 0.44 | -83.58 | 24.69 |
| 14:00 | 26 | 42.3% | 0.18 | -76.85 | 6.42 |
| 12:00 | 38 | 44.7% | 0.63 | -53.3 | 18.61 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Wed | 121 | 41.3% | 0.57 | -577.21 | 93.83 |
| Tue | 97 | 32% | 0.3 | -444.27 | 45 |
| Thu | 100 | 39% | 0.71 | -250.66 | 53.57 |
| Fri | 53 | 37.7% | 0.93 | -27.76 | 24.24 |
| Mon | 129 | 29.5% | 1.04 | 36.43 | 68.15 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 198 | 36.4% | 0.6 | -855.22 | 135.08 |
| 3%+ | 152 | 34.2% | 0.82 | -216.02 | 62.21 |
| <1% | 34 | 20.6% | 0.1 | -98.72 | 15.46 |
| 1-2% | 116 | 40.5% | 0.84 | -93.51 | 72.04 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 196 | 33.2% | 0.49 | -1080.02 | 129.37 |
| 1-1.5x | 59 | 42.4% | 0.81 | -65.36 | 35.86 |
| 1.5-3x | 172 | 37.2% | 0.96 | -61.88 | 107.99 |
| <1x | 73 | 32.9% | 0.5 | -56.21 | 11.57 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 141 | 30.5% | 0.42 | -772.49 | 79.03 |
| $30-100 | 110 | 36.4% | 0.68 | -286.1 | 58.32 |
| <$10 | 97 | 37.1% | 0.84 | -150.43 | 58.65 |
| $100+ | 152 | 38.8% | 0.94 | -54.45 | 88.79 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 85 | 16.5% | 0.28 | -1113.69 | 68.26 |
| 30-90m | 132 | 31.1% | 0.65 | -407.35 | 73.68 |
| 4h+ | 67 | 46.3% | 1.13 | 68.91 | 38.24 |
| 1.5-4h | 216 | 42.6% | 1.24 | 188.66 | 104.61 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 222 | 0% | 0 | -3595.26 | 155.58 |
| time | 107 | 46.7% | 0.56 | -125.81 | 50.52 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 90 | 56.7% | 3.72 | 412.38 | 49.74 |
| target | 74 | 100% | 99 | 2038.41 | 26.13 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 244 | 37.3% | 0.66 | -704.1 | 123.91 |
| normal | 246 | 34.6% | 0.74 | -511.76 | 155.27 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 287 | 36.9% | 0.55 | -1028.57 | 152.77 |
| A | 150 | 31.3% | 0.8 | -264.5 | 90.5 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 62 | 38.7% | 1.06 | 25 | 41.05 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 492 | 35.8% | 0.69 | -1250.6 | 280.25 |
| within 0.3% | 7 | 14.3% | 0.33 | -32.27 | 4.26 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| no company news | 80 | 18.8% | 0.45 | -625.26 | 53.39 |
| untagged | 392 | 39.3% | 0.8 | -537.04 | 214.68 |
| news: analyst | 15 | 26.7% | 0.39 | -92.21 | 8.71 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 330 | 30.6% | 0.66 | -1239.34 | 226.81 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 135 | 51.1% | 1.51 | 81.57 | 20.24 |
