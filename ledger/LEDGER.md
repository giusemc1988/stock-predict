# Atlas ledger (auto, no AI)

As of 2026-12-25T00:27:54.329Z. All: 500 trades, WR 37%, PF 0.71, net $-1119.61, costs $281.11. Last 50: WR 14%, PF 0.18, net $-840.59.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-22 to 2026-12-24: Atlas -1.12% vs SPY buy-and-hold -3.18%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-1119.61 vs SPY $418.5.
- All: avg per trade -0.159% vs SPY 0.07% in the same minutes = **-0.23%** (t -1.54, 500 trades).
- Last 50: avg per trade -1.84% vs SPY 0.33% in the same minutes = **-2.17%** (t -4.7, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.71
- NO  profit factor lower bound (5% bootstrap) above 1: 0.55
- NO  at least 90 days of history: 63
- OK  max drawdown under $3,000: 1516
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.23% t -1.54

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 459 | 37.7% | 0.73 | -925.63 | 265.67 |
| long | 41 | 29.3% | 0.57 | -193.98 | 15.44 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 420 | 36.7% | 0.75 | -850.34 | 245.77 |
| active | 45 | 46.7% | 0.5 | -144.01 | 18.01 |
| watchlist | 35 | 28.6% | 0.21 | -125.26 | 17.33 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 198 | 37.4% | 0.72 | -581.36 | 119.25 |
| 10:00 | 97 | 34% | 0.7 | -212.43 | 51.66 |
| 11:00 | 39 | 33.3% | 0.52 | -156.18 | 25.7 |
| 13:00 | 39 | 33.3% | 0.21 | -119.74 | 13.66 |
| 15:00 | 36 | 33.3% | 0.44 | -84.1 | 25.39 |
| 14:00 | 33 | 45.5% | 0.25 | -73.03 | 7.72 |
| 12:00 | 38 | 44.7% | 0.63 | -53.3 | 18.61 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Wed | 121 | 41.3% | 0.57 | -577.21 | 93.83 |
| Tue | 84 | 36.9% | 0.39 | -298.23 | 39.57 |
| Thu | 117 | 41% | 0.72 | -242.46 | 56.57 |
| Fri | 50 | 36% | 0.86 | -50.94 | 23.45 |
| Mon | 128 | 29.7% | 1.06 | 49.23 | 67.69 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 188 | 38.3% | 0.63 | -750.65 | 129.5 |
| 3%+ | 148 | 34.5% | 0.84 | -183.77 | 61.71 |
| <1% | 38 | 26.3% | 0.15 | -93.85 | 16.16 |
| 1-2% | 126 | 41.3% | 0.85 | -91.34 | 73.74 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 187 | 34.8% | 0.52 | -978.02 | 125.36 |
| 1-1.5x | 60 | 41.7% | 0.81 | -65.79 | 35.96 |
| <1x | 89 | 37.1% | 0.59 | -47.58 | 14.47 |
| 1.5-3x | 164 | 37.8% | 0.98 | -28.22 | 105.32 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 139 | 32.4% | 0.44 | -698.26 | 76.63 |
| $30-100 | 110 | 39.1% | 0.73 | -236.21 | 56.93 |
| <$10 | 93 | 36.6% | 0.85 | -134.58 | 57.96 |
| $100+ | 158 | 39.9% | 0.94 | -50.56 | 89.59 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 80 | 16.3% | 0.27 | -1078.71 | 66.29 |
| 30-90m | 131 | 33.6% | 0.71 | -313.47 | 71.32 |
| 4h+ | 67 | 46.3% | 1.13 | 68.91 | 38.24 |
| 1.5-4h | 222 | 43.7% | 1.26 | 203.66 | 105.26 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 208 | 0% | 0 | -3428.23 | 149.6 |
| time | 106 | 47.2% | 0.57 | -120.52 | 50.19 |
| signal | 4 | 25% | 0.09 | -14.38 | 1.34 |
| hold | 3 | 66.7% | 4.93 | 21.19 | 1.48 |
| close | 107 | 56.1% | 3.68 | 420.58 | 52.74 |
| target | 72 | 100% | 99 | 2001.75 | 25.76 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 241 | 38.2% | 0.66 | -682.05 | 121.88 |
| normal | 249 | 36.5% | 0.79 | -389.95 | 153.62 |
| calm | 10 | 20% | 0.02 | -47.61 | 5.61 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 286 | 38.5% | 0.56 | -958.15 | 151.34 |
| A | 150 | 32.7% | 0.85 | -192.48 | 88.15 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 63 | 39.7% | 1.06 | 26.42 | 41.15 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 493 | 37.1% | 0.71 | -1112.03 | 276.9 |
| within 0.3% | 6 | 16.7% | 0.37 | -26.98 | 3.93 |
| ran +0.3..1% | 1 | 100% | 99 | 19.4 | 0.28 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| no company news | 70 | 21.4% | 0.49 | -518.69 | 48.26 |
| untagged | 402 | 40% | 0.81 | -499.75 | 216.13 |
| news: analyst | 15 | 26.7% | 0.39 | -92.21 | 8.71 |
| news: fda | 3 | 0% | 0 | -20.95 | 2.01 |
| news: earnings | 4 | 50% | 0.58 | -11.65 | 2.59 |
| news: deal | 6 | 50% | 1.88 | 23.64 | 3.41 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 313 | 31.6% | 0.68 | -1103.68 | 220.13 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 152 | 51.3% | 1.55 | 89.77 | 23.24 |
