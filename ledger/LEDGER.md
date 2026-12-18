# Atlas ledger (auto, no AI)

As of 2026-12-18T23:47:10.549Z. All: 500 trades, WR 38.6%, PF 0.84, net $-518.84, costs $259.13. Last 50: WR 18%, PF 0.38, net $-273.87.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-18: Atlas -0.52% vs SPY buy-and-hold -4.85%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-518.84 vs SPY $411.61.
- All: avg per trade -0.055% vs SPY 0.065% in the same minutes = **-0.12%** (t -0.82, 500 trades).
- Last 50: avg per trade -1.061% vs SPY 0.183% in the same minutes = **-1.244%** (t -2.7, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.84
- NO  profit factor lower bound (5% bootstrap) above 1: 0.64
- NO  at least 90 days of history: 57
- OK  max drawdown under $3,000: 903
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.12% t -0.82

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 463 | 39.1% | 0.85 | -433.45 | 246.3 |
| long | 37 | 32.4% | 0.75 | -85.39 | 12.83 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 420 | 38.1% | 0.89 | -318.33 | 226.07 |
| watchlist | 36 | 30.6% | 0.22 | -124.22 | 17.53 |
| active | 44 | 50% | 0.65 | -76.29 | 15.53 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 190 | 38.4% | 0.84 | -260.6 | 107.72 |
| 11:00 | 40 | 35% | 0.53 | -153.56 | 25.8 |
| 10:00 | 94 | 35.1% | 0.84 | -92.41 | 46.54 |
| 15:00 | 37 | 35.1% | 0.45 | -82.89 | 25.59 |
| 12:00 | 44 | 45.5% | 0.63 | -53.52 | 19.41 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 39 | 38.5% | 0.85 | -6.92 | 9.08 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 130 | 43.8% | 0.75 | -218.09 | 57.94 |
| Wed | 113 | 43.4% | 0.8 | -168.44 | 77.98 |
| Tue | 81 | 38.3% | 0.53 | -165.01 | 34.17 |
| Fri | 50 | 36% | 0.86 | -50.94 | 23.45 |
| Mon | 126 | 30.2% | 1.11 | 83.64 | 65.59 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 179 | 40.2% | 0.8 | -302.88 | 109.71 |
| <1% | 41 | 31.7% | 0.17 | -91.22 | 16.66 |
| 1-2% | 135 | 41.5% | 0.85 | -89.7 | 75.02 |
| 3%+ | 145 | 35.9% | 0.96 | -35.04 | 57.74 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 179 | 36.3% | 0.67 | -507.27 | 109.89 |
| 1-1.5x | 64 | 45.3% | 0.83 | -59.29 | 36.46 |
| <1x | 99 | 38.4% | 0.65 | -43.89 | 15.95 |
| 1.5-3x | 158 | 38.6% | 1.08 | 91.61 | 96.83 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 134 | 33.6% | 0.55 | -462.83 | 67.35 |
| $100+ | 163 | 41.1% | 0.91 | -69.51 | 86.03 |
| $30-100 | 112 | 41.1% | 0.98 | -15.08 | 55.41 |
| <$10 | 91 | 38.5% | 1.04 | 28.58 | 50.34 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 77 | 16.9% | 0.31 | -901.63 | 59.89 |
| 30-90m | 131 | 35.1% | 0.86 | -127.27 | 64.19 |
| 4h+ | 63 | 47.6% | 1.76 | 231 | 33.01 |
| 1.5-4h | 229 | 45.4% | 1.39 | 279.06 | 102.04 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 200 | 0% | 0 | -2816.62 | 132.36 |
| time | 111 | 48.6% | 0.6 | -108.15 | 49.53 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 108 | 57.4% | 4.42 | 389.47 | 48.48 |
| target | 74 | 100% | 99 | 2009.65 | 25.94 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 242 | 40.1% | 0.82 | -292.3 | 112.39 |
| normal | 248 | 37.9% | 0.88 | -178.93 | 141.13 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 286 | 39.9% | 0.66 | -611.63 | 137.98 |
| A | 153 | 34.6% | 0.92 | -89.24 | 86.46 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 60 | 41.7% | 1.61 | 177.43 | 34.22 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 494 | 38.7% | 0.84 | -519.82 | 256.38 |
| within 0.3% | 5 | 20% | 0.47 | -18.42 | 2.47 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 412 | 41.3% | 0.87 | -325.58 | 210.19 |
| no company news | 61 | 23% | 0.74 | -144.52 | 34.65 |
| news: analyst | 14 | 28.6% | 0.6 | -39.78 | 6.28 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 299 | 32.8% | 0.82 | -513.1 | 196.17 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 166 | 52.4% | 1.58 | 99.96 | 25.22 |
