# Atlas ledger (auto, no AI)

As of 2026-12-11T10:28:31.560Z. All: 500 trades, WR 40%, PF 0.89, net $-317.43, costs $246.92. Last 50: WR 34%, PF 1.04, net $19.13.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-10: Atlas -0.32% vs SPY buy-and-hold -8.71%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-317.43 vs SPY $316.51.
- All: avg per trade 0.001% vs SPY 0.016% in the same minutes = **-0.015%** (t -0.11, 500 trades).
- Last 50: avg per trade 0.591% vs SPY -0.232% in the same minutes = **+0.824%** (t 1.49, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.89
- NO  profit factor lower bound (5% bootstrap) above 1: 0.66
- NO  at least 90 days of history: 49
- OK  max drawdown under $3,000: 726
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.015% t -0.11

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 468 | 40.4% | 0.9 | -272.23 | 235.75 |
| long | 32 | 34.4% | 0.84 | -45.2 | 11.17 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 418 | 40% | 0.94 | -159.02 | 214.29 |
| watchlist | 38 | 28.9% | 0.21 | -127.69 | 17.93 |
| active | 44 | 50% | 0.82 | -30.72 | 14.7 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 11:00 | 52 | 36.5% | 0.54 | -158.21 | 27.88 |
| 09:00 | 176 | 41.5% | 0.93 | -107.76 | 97.88 |
| 10:00 | 98 | 35.7% | 0.88 | -61.61 | 43.61 |
| 15:00 | 34 | 38.2% | 0.54 | -57.78 | 23.87 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 39 | 38.5% | 0.85 | -6.92 | 9.08 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 153 | 43.1% | 0.73 | -223.48 | 58.2 |
| Tue | 79 | 38% | 0.53 | -161.39 | 33.21 |
| Wed | 108 | 44.4% | 0.83 | -139.36 | 75.49 |
| Mon | 122 | 31.1% | 1.13 | 101.79 | 63.68 |
| Fri | 38 | 47.4% | 1.48 | 105.01 | 16.34 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 1-2% | 159 | 40.9% | 0.84 | -99.04 | 78.5 |
| <1% | 44 | 34.1% | 0.18 | -91.71 | 17.06 |
| 2-3% | 155 | 45.2% | 0.94 | -75 | 95.34 |
| 3%+ | 142 | 35.2% | 0.95 | -51.68 | 56.02 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 167 | 40.7% | 0.77 | -307.71 | 100.2 |
| 1-1.5x | 72 | 43.1% | 0.77 | -85.7 | 37.84 |
| <1x | 105 | 38.1% | 0.7 | -38.37 | 16.95 |
| 1.5-3x | 156 | 39.1% | 1.1 | 114.35 | 91.93 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 132 | 36.4% | 0.6 | -352.56 | 63.84 |
| <$10 | 96 | 35.4% | 0.94 | -49.01 | 50.67 |
| $100+ | 169 | 42.6% | 1.01 | 5.57 | 83.99 |
| $30-100 | 103 | 44.7% | 1.15 | 78.57 | 48.42 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 79 | 16.5% | 0.31 | -888.98 | 59.18 |
| 30-90m | 134 | 35.1% | 0.87 | -114.21 | 62.34 |
| 4h+ | 52 | 50% | 2.21 | 264.49 | 28.69 |
| 1.5-4h | 235 | 48.5% | 1.75 | 421.27 | 96.71 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 195 | 0% | 0 | -2602.57 | 124.71 |
| time | 120 | 53.3% | 0.83 | -36.75 | 47.86 |
| signal | 5 | 20% | 0.08 | -16.37 | 1.54 |
| hold | 2 | 50% | 3.4 | 12.92 | 0.96 |
| close | 103 | 57.3% | 4.51 | 356.72 | 46.35 |
| target | 75 | 100% | 99 | 1968.62 | 25.5 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 244 | 43% | 0.88 | -181.56 | 107.28 |
| normal | 246 | 37.8% | 0.94 | -88.26 | 134.03 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 287 | 39.7% | 0.69 | -517.28 | 132.32 |
| A | 152 | 37.5% | 0.97 | -29.91 | 81.88 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 60 | 46.7% | 1.89 | 225.16 | 32.25 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 443 | 40.9% | 0.85 | -383.17 | 213.5 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| no company news | 43 | 27.9% | 1.04 | 14.25 | 25.81 |
| news: analyst | 7 | 42.9% | 1.93 | 24.36 | 3.16 |
| news: deal | 3 | 66.7% | 12.14 | 38.78 | 1.86 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 263 | 35% | 0.89 | -263.09 | 178.54 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 202 | 49.5% | 1.21 | 51.36 | 30.64 |
