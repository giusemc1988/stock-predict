# Atlas ledger (auto, no AI)

As of 2026-12-01T09:28:05.326Z. All: 500 trades, WR 39.8%, PF 0.85, net $-390.54, costs $222.02. Last 50: WR 24%, PF 0.46, net $-349.8.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-19 to 2026-11-30: Atlas -0.39% vs SPY buy-and-hold -4.42%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-390.54 vs SPY $381.41.
- All: avg per trade -0.121% vs SPY 0.01% in the same minutes = **-0.131%** (t -0.99, 500 trades).
- Last 50: avg per trade -0.783% vs SPY -0.154% in the same minutes = **-0.629%** (t -0.9, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.85
- NO  profit factor lower bound (5% bootstrap) above 1: 0.64
- NO  at least 90 days of history: 42
- OK  max drawdown under $3,000: 726
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.131% t -0.99

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 474 | 39.9% | 0.84 | -370.75 | 213.12 |
| long | 26 | 38.5% | 0.92 | -19.79 | 8.9 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 405 | 40.5% | 0.91 | -199.09 | 187.41 |
| watchlist | 53 | 24.5% | 0.21 | -138.62 | 20.85 |
| active | 42 | 52.4% | 0.65 | -52.83 | 13.76 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 147 | 40.1% | 0.79 | -245.31 | 78.99 |
| 11:00 | 50 | 38% | 0.59 | -127.31 | 26.75 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 15:00 | 47 | 40.4% | 0.58 | -54.99 | 25.75 |
| 13:00 | 73 | 34.2% | 0.62 | -38.81 | 15.3 |
| 14:00 | 40 | 45% | 0.48 | -33.66 | 6.47 |
| 10:00 | 78 | 39.7% | 1.01 | 5.22 | 30.03 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 144 | 38.9% | 0.49 | -359.46 | 49.84 |
| Tue | 61 | 41% | 0.22 | -190.33 | 22.63 |
| Wed | 133 | 45.9% | 0.84 | -125.18 | 75.65 |
| Fri | 34 | 50% | 1.58 | 100.67 | 14.05 |
| Mon | 128 | 31.3% | 1.28 | 183.76 | 59.85 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 137 | 44.5% | 0.84 | -166.62 | 78.78 |
| 1-2% | 188 | 41.5% | 0.84 | -104.3 | 83.38 |
| <1% | 59 | 28.8% | 0.18 | -98.7 | 19.98 |
| 3%+ | 116 | 37.1% | 0.97 | -20.92 | 39.88 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 132 | 42.4% | 0.72 | -286.2 | 77.3 |
| 1-1.5x | 79 | 44.3% | 0.79 | -79.5 | 38.98 |
| <1x | 141 | 35.5% | 0.6 | -72.48 | 23.75 |
| unknown | 1 | 0% | 0 | -0.2 | 0.2 |
| 1.5-3x | 147 | 39.5% | 1.05 | 47.84 | 81.79 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 124 | 37.9% | 0.54 | -351.2 | 53.67 |
| $100+ | 176 | 39.8% | 0.85 | -97.08 | 79.06 |
| <$10 | 103 | 36.9% | 0.97 | -21.95 | 50.95 |
| $30-100 | 97 | 45.4% | 1.22 | 79.69 | 38.34 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 85 | 15.3% | 0.34 | -727.98 | 52.77 |
| 30-90m | 137 | 36.5% | 0.8 | -160.03 | 59.17 |
| 4h+ | 34 | 55.9% | 1.9 | 158.17 | 20.27 |
| 1.5-4h | 244 | 48% | 1.73 | 339.3 | 89.81 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 185 | 0% | 0 | -2252.17 | 108.18 |
| signal | 2 | 0% | 0 | -2.71 | 0.3 |
| time | 113 | 56.6% | 1.06 | 10.29 | 41.9 |
| hold | 1 | 100% | 99 | 18.31 | 0.4 |
| close | 135 | 51.9% | 3.05 | 275.85 | 49.91 |
| target | 64 | 100% | 99 | 1559.89 | 21.33 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 231 | 42.4% | 0.84 | -205.34 | 90.01 |
| normal | 259 | 38.2% | 0.89 | -136.35 | 126.7 |
| calm | 10 | 20% | 0.02 | -48.85 | 5.31 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 293 | 40.6% | 0.66 | -458.05 | 118.56 |
| A | 149 | 36.9% | 0.95 | -52.05 | 75.25 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 57 | 42.1% | 1.5 | 114.96 | 27.74 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 500 | 39.8% | 0.85 | -390.54 | 222.02 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 201 | 36.3% | 0.86 | -283.94 | 142.94 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 264 | 44.7% | 1 | -0.9 | 41.34 |
