# Atlas ledger (auto, no AI)

As of 2026-12-03T20:37:33.220Z. All: 500 trades, WR 40.8%, PF 0.9, net $-266.97, costs $227.19. Last 50: WR 30%, PF 1.18, net $51.19.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-21 to 2026-12-03: Atlas -0.27% vs SPY buy-and-hold -4.49%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-266.97 vs SPY $412.7.
- All: avg per trade -0.008% vs SPY 0.026% in the same minutes = **-0.033%** (t -0.24, 500 trades).
- Last 50: avg per trade 0.236% vs SPY 0.31% in the same minutes = **-0.074%** (t -0.11, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.9
- NO  profit factor lower bound (5% bootstrap) above 1: 0.68
- NO  at least 90 days of history: 43
- OK  max drawdown under $3,000: 726
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.033% t -0.24

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 470 | 41.3% | 0.91 | -221.34 | 217.21 |
| long | 30 | 33.3% | 0.83 | -45.63 | 9.98 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| watchlist | 49 | 26.5% | 0.21 | -134.8 | 20.05 |
| gainer | 407 | 41.3% | 0.95 | -107.71 | 192.49 |
| active | 44 | 52.3% | 0.86 | -24.46 | 14.65 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 11:00 | 51 | 37.3% | 0.59 | -127.37 | 26.86 |
| 09:00 | 164 | 40.9% | 0.91 | -120.21 | 84.52 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 15:00 | 40 | 45% | 0.6 | -49.07 | 24.35 |
| 10:00 | 87 | 36.8% | 0.91 | -38.48 | 34.28 |
| 14:00 | 37 | 48.6% | 0.52 | -28.47 | 6.07 |
| 13:00 | 56 | 39.3% | 0.87 | -7.69 | 12.38 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 155 | 40.6% | 0.66 | -265.64 | 54.36 |
| Tue | 71 | 38% | 0.38 | -166.32 | 26.29 |
| Wed | 125 | 48% | 0.84 | -125.46 | 74.88 |
| Fri | 35 | 48.6% | 1.48 | 87.87 | 14.4 |
| Mon | 114 | 32.5% | 1.32 | 202.58 | 57.26 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <1% | 54 | 31.5% | 0.19 | -94.68 | 18.98 |
| 1-2% | 174 | 43.1% | 0.86 | -88.35 | 80.86 |
| 3%+ | 125 | 36% | 0.94 | -49.22 | 44.31 |
| 2-3% | 147 | 45.6% | 0.97 | -34.72 | 83.04 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 149 | 43% | 0.85 | -162.41 | 83.69 |
| 1-1.5x | 75 | 45.3% | 0.78 | -81.61 | 38.26 |
| <1x | 124 | 37.9% | 0.7 | -43.68 | 20.65 |
| 1.5-3x | 152 | 38.8% | 1.02 | 20.73 | 84.59 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 125 | 38.4% | 0.62 | -288.02 | 55.41 |
| $100+ | 183 | 41% | 0.95 | -37.21 | 82.82 |
| <$10 | 98 | 37.8% | 0.99 | -11.08 | 50.15 |
| $30-100 | 94 | 46.8% | 1.18 | 69.34 | 38.81 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 80 | 17.5% | 0.35 | -734.68 | 53.28 |
| 30-90m | 139 | 36.7% | 0.85 | -130.19 | 60.87 |
| 4h+ | 43 | 46.5% | 1.76 | 155.26 | 23.02 |
| 1.5-4h | 238 | 50% | 1.97 | 442.64 | 90.02 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 190 | 0% | 0 | -2351.67 | 113.27 |
| signal | 3 | 0% | 0 | -12.27 | 0.53 |
| time | 113 | 56.6% | 1.06 | 10.29 | 41.9 |
| hold | 1 | 100% | 99 | 18.31 | 0.4 |
| close | 121 | 55.4% | 3.64 | 293.71 | 47.48 |
| target | 72 | 100% | 99 | 1774.66 | 23.61 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 232 | 44% | 0.91 | -122.62 | 92.36 |
| normal | 258 | 38.8% | 0.92 | -96.74 | 129.22 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 296 | 41.6% | 0.75 | -359.38 | 123.45 |
| A | 147 | 37.4% | 0.95 | -48.52 | 75.51 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 56 | 44.6% | 1.58 | 136.33 | 27.76 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 477 | 40.9% | 0.86 | -362.36 | 218.46 |
| news: analyst | 4 | 25% | 42.41 | 24.02 | 1.26 |
| news: deal | 1 | 100% | 99 | 24.62 | 0.27 |
| no company news | 18 | 38.9% | 1.37 | 46.75 | 7.2 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 228 | 36% | 0.9 | -202.6 | 152.83 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 237 | 48.1% | 1.15 | 41.33 | 36.62 |
