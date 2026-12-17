# Atlas ledger (auto, no AI)

As of 2026-12-17T23:43:44.107Z. All: 500 trades, WR 39.6%, PF 0.88, net $-381.04, costs $255.43. Last 50: WR 22%, PF 0.54, net $-207.43.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-17: Atlas -0.38% vs SPY buy-and-hold -6.02%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-381.04 vs SPY $360.51.
- All: avg per trade 0% vs SPY 0.04% in the same minutes = **-0.04%** (t -0.28, 500 trades).
- Last 50: avg per trade -0.71% vs SPY -0.108% in the same minutes = **-0.602%** (t -1.28, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.88
- NO  profit factor lower bound (5% bootstrap) above 1: 0.66
- NO  at least 90 days of history: 56
- OK  max drawdown under $3,000: 827
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.04% t -0.28

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 463 | 40.2% | 0.89 | -295.65 | 242.6 |
| long | 37 | 32.4% | 0.75 | -85.39 | 12.83 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 421 | 39.2% | 0.92 | -226.45 | 223.3 |
| watchlist | 36 | 30.6% | 0.22 | -124.22 | 17.53 |
| active | 43 | 51.2% | 0.83 | -30.37 | 14.6 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 184 | 39.1% | 0.87 | -199.12 | 104.84 |
| 11:00 | 49 | 38.8% | 0.57 | -140.94 | 27.3 |
| 15:00 | 36 | 36.1% | 0.49 | -69.87 | 25 |
| 12:00 | 44 | 45.5% | 0.63 | -53.52 | 19.41 |
| 10:00 | 92 | 37% | 0.92 | -41.73 | 44.81 |
| 14:00 | 36 | 47.2% | 0.5 | -29.47 | 5.87 |
| 13:00 | 39 | 38.5% | 0.85 | -6.92 | 9.08 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 138 | 44.9% | 0.79 | -170.03 | 58.3 |
| Wed | 113 | 43.4% | 0.8 | -168.44 | 77.98 |
| Tue | 81 | 38.3% | 0.53 | -165.01 | 34.17 |
| Fri | 42 | 42.9% | 1.14 | 38.8 | 19.39 |
| Mon | 126 | 30.2% | 1.11 | 83.64 | 65.59 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 169 | 42.6% | 0.88 | -167.05 | 104.54 |
| <1% | 41 | 31.7% | 0.17 | -91.22 | 16.66 |
| 1-2% | 145 | 42.1% | 0.86 | -87.3 | 76.52 |
| 3%+ | 145 | 35.9% | 0.96 | -35.47 | 57.71 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 173 | 37.6% | 0.72 | -409.84 | 106.73 |
| 1-1.5x | 67 | 46.3% | 0.83 | -57.33 | 36.86 |
| <1x | 103 | 38.8% | 0.73 | -34.24 | 16.55 |
| 1.5-3x | 157 | 39.5% | 1.1 | 120.37 | 95.29 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 133 | 33.8% | 0.57 | -422.57 | 65.84 |
| $100+ | 165 | 41.8% | 0.95 | -39.06 | 85.43 |
| $30-100 | 111 | 43.2% | 1.05 | 30 | 54.21 |
| <$10 | 91 | 39.6% | 1.07 | 50.59 | 49.95 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 76 | 17.1% | 0.31 | -888.32 | 59.44 |
| 30-90m | 129 | 35.7% | 0.89 | -97.9 | 63.14 |
| 4h+ | 60 | 48.3% | 2.03 | 267.67 | 31.67 |
| 1.5-4h | 235 | 46.8% | 1.51 | 337.51 | 101.18 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 193 | 0% | 0 | -2698.21 | 128.71 |
| time | 119 | 50.4% | 0.69 | -79.34 | 49.71 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 107 | 57% | 4.34 | 380.05 | 48.25 |
| target | 74 | 100% | 99 | 2009.65 | 25.94 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 245 | 40.4% | 0.83 | -272.27 | 111.94 |
| normal | 245 | 39.6% | 0.96 | -61.16 | 137.88 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 284 | 40.1% | 0.68 | -542.12 | 135.58 |
| A | 152 | 36.2% | 0.97 | -30.84 | 84.66 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 63 | 44.4% | 1.64 | 187.32 | 34.72 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 496 | 39.5% | 0.87 | -404 | 253.68 |
| within 0.3% | 3 | 33.3% | 1.29 | 3.56 | 1.47 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 421 | 41.8% | 0.88 | -288.23 | 210.79 |
| no company news | 57 | 24.6% | 0.82 | -92.8 | 32.66 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: analyst | 9 | 33.3% | 1.21 | 8.95 | 3.97 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 288 | 33.7% | 0.85 | -386.69 | 190.77 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 177 | 52.5% | 1.63 | 111.35 | 26.92 |
