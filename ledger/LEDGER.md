# Atlas ledger (auto, no AI)

As of 2026-12-08T06:48:38.074Z. All: 500 trades, WR 40.4%, PF 0.89, net $-321.2, costs $233.71. Last 50: WR 34%, PF 1.19, net $64.15.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-21 to 2026-12-07: Atlas -0.32% vs SPY buy-and-hold -7.07%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-321.2 vs SPY $374.45.
- All: avg per trade -0.025% vs SPY 0.018% in the same minutes = **-0.043%** (t -0.3, 500 trades).
- Last 50: avg per trade 0.844% vs SPY 0.186% in the same minutes = **+0.658%** (t 1.06, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.89
- NO  profit factor lower bound (5% bootstrap) above 1: 0.67
- NO  at least 90 days of history: 47
- OK  max drawdown under $3,000: 726
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.043% t -0.3

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 469 | 40.9% | 0.9 | -262.82 | 223.43 |
| long | 31 | 32.3% | 0.79 | -58.38 | 10.28 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 414 | 40.6% | 0.94 | -157.15 | 200.28 |
| watchlist | 41 | 26.8% | 0.21 | -133.99 | 18.53 |
| active | 45 | 51.1% | 0.83 | -30.06 | 14.9 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 173 | 40.5% | 0.9 | -138.59 | 90.32 |
| 11:00 | 51 | 37.3% | 0.59 | -127.37 | 26.86 |
| 10:00 | 91 | 36.3% | 0.87 | -63.88 | 37.52 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 15:00 | 36 | 41.7% | 0.57 | -52.9 | 23.63 |
| 14:00 | 37 | 48.6% | 0.52 | -28.47 | 6.07 |
| 13:00 | 47 | 40.4% | 0.76 | -14.31 | 10.58 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 159 | 41.5% | 0.74 | -206.54 | 55.91 |
| Tue | 71 | 38% | 0.38 | -166.32 | 26.29 |
| Wed | 112 | 48.2% | 0.82 | -135.91 | 72.36 |
| Mon | 121 | 30.6% | 1.1 | 77.17 | 63.37 |
| Fri | 37 | 48.6% | 1.52 | 110.4 | 15.78 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 1-2% | 170 | 41.8% | 0.84 | -100.23 | 80.06 |
| <1% | 46 | 32.6% | 0.18 | -93.87 | 17.46 |
| 3%+ | 131 | 35.9% | 0.92 | -72.61 | 47.25 |
| 2-3% | 153 | 45.1% | 0.95 | -54.49 | 88.94 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 158 | 41.8% | 0.8 | -244.86 | 90.1 |
| 1-1.5x | 74 | 44.6% | 0.78 | -82.08 | 38.14 |
| <1x | 114 | 38.6% | 0.67 | -47.11 | 18.65 |
| 1.5-3x | 154 | 38.3% | 1.05 | 52.85 | 86.82 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 130 | 36.9% | 0.56 | -382.66 | 60.09 |
| $100+ | 177 | 41.8% | 0.98 | -17.44 | 81.88 |
| <$10 | 97 | 37.1% | 0.98 | -13.95 | 49.95 |
| $30-100 | 96 | 45.8% | 1.21 | 92.85 | 41.79 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 82 | 17.1% | 0.34 | -786.78 | 55.52 |
| 30-90m | 137 | 35% | 0.82 | -161.36 | 61.95 |
| 4h+ | 47 | 48.9% | 1.99 | 214.36 | 24.57 |
| 1.5-4h | 234 | 50% | 1.78 | 412.58 | 91.67 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 197 | 0% | 0 | -2495.42 | 119.25 |
| signal | 4 | 0% | 0 | -17.87 | 0.78 |
| time | 114 | 56.1% | 0.97 | -5.27 | 42.9 |
| hold | 1 | 100% | 99 | 18.31 | 0.4 |
| close | 111 | 57.7% | 4.06 | 331.02 | 46 |
| target | 73 | 100% | 99 | 1848.03 | 24.38 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 240 | 43.8% | 0.9 | -144.42 | 98.24 |
| normal | 250 | 38% | 0.9 | -129.17 | 129.86 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 294 | 40.5% | 0.7 | -464.03 | 127.39 |
| A | 146 | 38.4% | 0.98 | -20.81 | 75.56 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 59 | 44.1% | 1.61 | 159.04 | 30.29 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 464 | 40.7% | 0.85 | -372.81 | 215.94 |
| no company news | 29 | 31% | 0.91 | -27.16 | 15.59 |
| news: earnings | 1 | 100% | 99 | 5.57 | 0.32 |
| news: deal | 1 | 100% | 99 | 24.62 | 0.27 |
| news: analyst | 5 | 40% | 84.76 | 48.58 | 1.59 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 241 | 35.7% | 0.89 | -246.38 | 161.87 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 224 | 48.2% | 1.11 | 30.88 | 34.1 |
