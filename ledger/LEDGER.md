# Atlas ledger (auto, no AI)

As of 2026-12-16T09:15:27.168Z. All: 500 trades, WR 39.8%, PF 0.87, net $-397.73, costs $251.27. Last 50: WR 28%, PF 0.7, net $-149.67.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-15: Atlas -0.4% vs SPY buy-and-hold -10.45%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-397.73 vs SPY $305.82.
- All: avg per trade -0.027% vs SPY 0.012% in the same minutes = **-0.039%** (t -0.27, 500 trades).
- Last 50: avg per trade -0.239% vs SPY -0.333% in the same minutes = **+0.094%** (t 0.16, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.87
- NO  profit factor lower bound (5% bootstrap) above 1: 0.67
- NO  at least 90 days of history: 54
- OK  max drawdown under $3,000: 763
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.039% t -0.27

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 465 | 40.2% | 0.88 | -325.41 | 239.21 |
| long | 35 | 34.3% | 0.78 | -72.32 | 12.06 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 419 | 39.6% | 0.91 | -240.8 | 218.84 |
| watchlist | 37 | 29.7% | 0.22 | -126.21 | 17.73 |
| active | 44 | 50% | 0.82 | -30.72 | 14.7 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 180 | 40.6% | 0.89 | -169.71 | 101.37 |
| 11:00 | 51 | 37.3% | 0.55 | -151.14 | 27.69 |
| 10:00 | 94 | 36.2% | 0.84 | -82.48 | 44.11 |
| 15:00 | 35 | 37.1% | 0.52 | -62.33 | 24.42 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 39 | 38.5% | 0.85 | -6.92 | 9.08 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 144 | 44.4% | 0.73 | -215.99 | 56.95 |
| Tue | 81 | 38.3% | 0.53 | -165.01 | 34.17 |
| Wed | 108 | 44.4% | 0.83 | -139.36 | 75.49 |
| Fri | 42 | 42.9% | 1.14 | 38.8 | 19.39 |
| Mon | 125 | 30.4% | 1.11 | 83.83 | 65.27 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 163 | 43.6% | 0.89 | -150.08 | 100.8 |
| 1-2% | 154 | 40.9% | 0.84 | -98.36 | 77.98 |
| <1% | 43 | 34.9% | 0.18 | -90.23 | 16.86 |
| 3%+ | 140 | 35.7% | 0.94 | -59.06 | 55.63 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 169 | 39.6% | 0.73 | -365.71 | 103.17 |
| 1-1.5x | 70 | 44.3% | 0.79 | -74.96 | 37.45 |
| <1x | 104 | 38.5% | 0.71 | -36.89 | 16.75 |
| 1.5-3x | 157 | 38.9% | 1.07 | 79.83 | 93.9 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 133 | 34.6% | 0.55 | -427.94 | 65.35 |
| $100+ | 168 | 42.9% | 0.96 | -29.18 | 85.08 |
| <$10 | 92 | 37% | 0.97 | -21 | 49.91 |
| $30-100 | 107 | 43.9% | 1.15 | 80.39 | 50.93 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 75 | 17.3% | 0.32 | -869.9 | 58.5 |
| 30-90m | 129 | 34.9% | 0.88 | -104.64 | 62.53 |
| 4h+ | 57 | 47.4% | 1.9 | 232.44 | 30.58 |
| 1.5-4h | 239 | 47.7% | 1.54 | 344.37 | 99.66 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 194 | 0% | 0 | -2669.12 | 127.67 |
| time | 121 | 52.9% | 0.79 | -48.64 | 48.3 |
| signal | 5 | 20% | 0.08 | -16.37 | 1.54 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 104 | 56.7% | 4.32 | 352.17 | 46.9 |
| target | 73 | 100% | 99 | 1963.04 | 25.38 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 246 | 41.9% | 0.85 | -238.28 | 109.76 |
| normal | 244 | 38.5% | 0.92 | -111.84 | 135.9 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 285 | 40.4% | 0.69 | -522.49 | 133.39 |
| A | 152 | 36.2% | 0.93 | -77.69 | 83.27 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 62 | 45.2% | 1.71 | 197.85 | 34.14 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 500 | 39.8% | 0.87 | -397.73 | 251.27 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 433 | 41.3% | 0.86 | -353 | 212.02 |
| no company news | 50 | 24% | 0.81 | -91.08 | 29.69 |
| news: fda | 2 | 0% | 0 | -13.41 | 1.43 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: analyst | 7 | 42.9% | 1.93 | 24.36 | 3.16 |
| news: deal | 4 | 75% | 14.52 | 47.05 | 2.38 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 273 | 34.1% | 0.85 | -373.56 | 184.37 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 192 | 51% | 1.39 | 81.53 | 29.16 |
