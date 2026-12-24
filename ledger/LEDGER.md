# Atlas ledger (auto, no AI)

As of 2026-12-24T00:34:27.991Z. All: 500 trades, WR 37.2%, PF 0.72, net $-1102.65, costs $280.56. Last 50: WR 14%, PF 0.18, net $-827.95.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-23: Atlas -1.1% vs SPY buy-and-hold -3.98%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-1102.65 vs SPY $418.78.
- All: avg per trade -0.149% vs SPY 0.07% in the same minutes = **-0.219%** (t -1.47, 500 trades).
- Last 50: avg per trade -1.797% vs SPY 0.286% in the same minutes = **-2.083%** (t -4.43, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.72
- NO  profit factor lower bound (5% bootstrap) above 1: 0.54
- NO  at least 90 days of history: 62
- OK  max drawdown under $3,000: 1516
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.219% t -1.47

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 460 | 37.8% | 0.73 | -922.85 | 265.73 |
| long | 40 | 30% | 0.59 | -179.8 | 14.83 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 421 | 36.8% | 0.75 | -847.56 | 245.83 |
| active | 44 | 47.7% | 0.53 | -129.83 | 17.4 |
| watchlist | 35 | 28.6% | 0.21 | -125.26 | 17.33 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 198 | 37.4% | 0.72 | -581.36 | 119.25 |
| 10:00 | 96 | 34.4% | 0.71 | -198.25 | 51.05 |
| 11:00 | 39 | 33.3% | 0.52 | -156.18 | 25.7 |
| 13:00 | 39 | 33.3% | 0.21 | -119.74 | 13.66 |
| 15:00 | 36 | 33.3% | 0.44 | -84.1 | 25.39 |
| 14:00 | 34 | 47.1% | 0.27 | -70.25 | 7.78 |
| 12:00 | 38 | 44.7% | 0.63 | -53.3 | 18.61 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Wed | 121 | 41.3% | 0.57 | -577.21 | 93.83 |
| Tue | 84 | 36.9% | 0.39 | -298.23 | 39.57 |
| Thu | 117 | 41.9% | 0.74 | -225.5 | 56.02 |
| Fri | 50 | 36% | 0.86 | -50.94 | 23.45 |
| Mon | 128 | 29.7% | 1.06 | 49.23 | 67.69 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 187 | 38.5% | 0.64 | -736.47 | 128.89 |
| 3%+ | 148 | 34.5% | 0.84 | -183.77 | 61.71 |
| <1% | 38 | 26.3% | 0.15 | -93.85 | 16.16 |
| 1-2% | 127 | 41.7% | 0.85 | -88.56 | 73.8 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 186 | 34.9% | 0.52 | -963.84 | 124.75 |
| 1-1.5x | 60 | 41.7% | 0.81 | -65.79 | 35.96 |
| <1x | 90 | 37.8% | 0.62 | -44.8 | 14.53 |
| 1.5-3x | 164 | 37.8% | 0.98 | -28.22 | 105.32 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 139 | 32.4% | 0.44 | -698.26 | 76.63 |
| $30-100 | 110 | 39.1% | 0.73 | -236.21 | 56.93 |
| <$10 | 92 | 37% | 0.87 | -120.4 | 57.35 |
| $100+ | 159 | 40.3% | 0.94 | -47.78 | 89.65 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 80 | 16.3% | 0.27 | -1078.71 | 66.29 |
| 30-90m | 131 | 33.6% | 0.71 | -313.47 | 71.32 |
| 4h+ | 67 | 46.3% | 1.13 | 68.91 | 38.24 |
| 1.5-4h | 222 | 44.1% | 1.29 | 220.62 | 104.71 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 207 | 0% | 0 | -3414.05 | 148.99 |
| time | 106 | 47.2% | 0.57 | -120.52 | 50.19 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 107 | 56.1% | 3.68 | 420.58 | 52.74 |
| target | 73 | 100% | 99 | 2004.53 | 25.82 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 241 | 38.6% | 0.67 | -665.09 | 121.33 |
| normal | 249 | 36.5% | 0.79 | -389.95 | 153.62 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 286 | 38.8% | 0.57 | -941.19 | 150.79 |
| A | 150 | 32.7% | 0.85 | -192.48 | 88.15 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 63 | 39.7% | 1.06 | 26.42 | 41.15 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 493 | 37.3% | 0.71 | -1095.07 | 276.35 |
| within 0.3% | 6 | 16.7% | 0.37 | -26.98 | 3.93 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| no company news | 70 | 21.4% | 0.49 | -518.69 | 48.26 |
| untagged | 402 | 40.3% | 0.82 | -482.79 | 215.58 |
| news: analyst | 15 | 26.7% | 0.39 | -92.21 | 8.71 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 312 | 31.7% | 0.68 | -1089.5 | 219.52 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 153 | 51.6% | 1.56 | 92.55 | 23.3 |
