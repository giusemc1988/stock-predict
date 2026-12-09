# Atlas ledger (auto, no AI)

As of 2026-12-09T04:55:57.528Z. All: 500 trades, WR 40.2%, PF 0.89, net $-302.85, costs $237.6. Last 50: WR 34%, PF 1.19, net $73.48.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-21 to 2026-12-08: Atlas -0.3% vs SPY buy-and-hold -6.32%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-302.85 vs SPY $378.32.
- All: avg per trade -0.01% vs SPY 0.019% in the same minutes = **-0.029%** (t -0.21, 500 trades).
- Last 50: avg per trade 0.888% vs SPY 0.061% in the same minutes = **+0.827%** (t 1.31, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.89
- NO  profit factor lower bound (5% bootstrap) above 1: 0.67
- NO  at least 90 days of history: 48
- OK  max drawdown under $3,000: 726
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.029% t -0.21

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 468 | 40.6% | 0.9 | -269.09 | 227.01 |
| long | 32 | 34.4% | 0.88 | -33.76 | 10.59 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 415 | 40.5% | 0.95 | -138.14 | 204.37 |
| watchlist | 41 | 26.8% | 0.21 | -133.99 | 18.53 |
| active | 44 | 50% | 0.82 | -30.72 | 14.7 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 11:00 | 52 | 36.5% | 0.54 | -158.21 | 27.88 |
| 09:00 | 176 | 40.9% | 0.93 | -90.39 | 91.95 |
| 10:00 | 93 | 36.6% | 0.87 | -63.62 | 39.42 |
| 15:00 | 37 | 40.5% | 0.54 | -57.98 | 24.37 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 41 | 39% | 0.85 | -7.5 | 9.38 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 159 | 41.5% | 0.74 | -206.54 | 55.91 |
| Tue | 77 | 37.7% | 0.48 | -178.4 | 31.27 |
| Wed | 105 | 47.6% | 0.83 | -130.1 | 70.96 |
| Mon | 122 | 31.1% | 1.13 | 101.79 | 63.68 |
| Fri | 37 | 48.6% | 1.52 | 110.4 | 15.78 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 1-2% | 167 | 40.7% | 0.84 | -103.94 | 79.46 |
| <1% | 46 | 32.6% | 0.18 | -93.87 | 17.46 |
| 2-3% | 154 | 44.8% | 0.94 | -70.11 | 91.05 |
| 3%+ | 133 | 36.8% | 0.96 | -34.93 | 49.63 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 163 | 41.7% | 0.8 | -250.78 | 93.87 |
| 1-1.5x | 73 | 43.8% | 0.78 | -82.14 | 37.94 |
| <1x | 108 | 38% | 0.69 | -41.24 | 17.45 |
| 1.5-3x | 156 | 38.5% | 1.07 | 71.31 | 88.34 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 129 | 37.2% | 0.56 | -391.25 | 61.03 |
| <$10 | 97 | 36.1% | 0.94 | -45.45 | 50.77 |
| $100+ | 177 | 41.2% | 0.99 | -4.31 | 82.97 |
| $30-100 | 97 | 46.4% | 1.3 | 138.16 | 42.83 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 85 | 16.5% | 0.32 | -848.42 | 58.1 |
| 30-90m | 137 | 35% | 0.82 | -161.36 | 61.95 |
| 4h+ | 49 | 51% | 2.15 | 249.67 | 25.6 |
| 1.5-4h | 229 | 49.8% | 1.87 | 457.26 | 91.95 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 199 | 0% | 0 | -2551.98 | 121.09 |
| signal | 4 | 0% | 0 | -17.87 | 0.78 |
| time | 115 | 55.7% | 0.92 | -15.7 | 44.08 |
| hold | 1 | 100% | 99 | 18.31 | 0.4 |
| close | 106 | 57.5% | 4.3 | 342.44 | 46.06 |
| target | 75 | 100% | 99 | 1921.95 | 25.19 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 244 | 43.4% | 0.87 | -195.37 | 101.54 |
| normal | 246 | 37.8% | 0.96 | -59.87 | 130.45 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 292 | 39.7% | 0.69 | -506.77 | 129.52 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| A | 148 | 38.5% | 1.02 | 23.41 | 76.8 |
| C | 59 | 45.8% | 1.69 | 175.91 | 30.81 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 458 | 40.4% | 0.84 | -397.84 | 215.56 |
| news: earnings | 3 | 66.7% | 0.63 | -9.46 | 1.86 |
| news: deal | 1 | 100% | 99 | 24.62 | 0.27 |
| no company news | 33 | 33.3% | 1.1 | 31.25 | 18.32 |
| news: analyst | 5 | 40% | 84.76 | 48.58 | 1.59 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 248 | 35.9% | 0.9 | -233.84 | 167.16 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 217 | 47.9% | 1.14 | 36.69 | 32.7 |
