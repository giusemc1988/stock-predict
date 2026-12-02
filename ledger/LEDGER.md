# Atlas ledger (auto, no AI)

As of 2026-12-02T16:17:39.983Z. All: 500 trades, WR 39.6%, PF 0.86, net $-367.32, costs $224.03. Last 50: WR 18%, PF 0.32, net $-373.22.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-10-19 to 2026-12-02: Atlas -0.37% vs SPY buy-and-hold -3.59%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-367.32 vs SPY $399.55.
- All: avg per trade -0.106% vs SPY 0.02% in the same minutes = **-0.126%** (t -0.94, 500 trades).
- Last 50: avg per trade -1.23% vs SPY -0.022% in the same minutes = **-1.207%** (t -2.07, 50 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- OK  at least 200 trades under the current rules: 500
- NO  profit factor at least 1.3: 0.86
- NO  profit factor lower bound (5% bootstrap) above 1: 0.64
- NO  at least 90 days of history: 44
- OK  max drawdown under $3,000: 726
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -0.126% t -0.94

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 472 | 39.8% | 0.86 | -334.67 | 214.67 |
| long | 28 | 35.7% | 0.87 | -32.65 | 9.36 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 406 | 40.1% | 0.91 | -199.27 | 189.53 |
| watchlist | 52 | 25% | 0.21 | -138.14 | 20.65 |
| active | 42 | 52.4% | 0.8 | -29.91 | 13.85 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 152 | 40.1% | 0.82 | -219.31 | 80.71 |
| 11:00 | 51 | 37.3% | 0.59 | -127.37 | 26.86 |
| 12:00 | 45 | 44.4% | 0.62 | -56.21 | 19.61 |
| 15:00 | 41 | 43.9% | 0.59 | -51.06 | 24.55 |
| 13:00 | 69 | 33.3% | 0.65 | -32.26 | 14.7 |
| 14:00 | 39 | 46.2% | 0.49 | -32.2 | 6.37 |
| 10:00 | 83 | 37.3% | 0.97 | -9.44 | 32.11 |
| 08:00 | 20 | 40% | 1.62 | 160.53 | 19.12 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Thu | 144 | 38.9% | 0.49 | -359.46 | 49.84 |
| Tue | 70 | 38.6% | 0.38 | -166.19 | 26.08 |
| Wed | 133 | 45.9% | 0.84 | -125.18 | 75.65 |
| Fri | 35 | 48.6% | 1.48 | 87.87 | 14.4 |
| Mon | 118 | 31.4% | 1.3 | 195.64 | 58.06 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 140 | 44.3% | 0.87 | -131.72 | 80.47 |
| 1-2% | 184 | 41.3% | 0.84 | -104.79 | 82.58 |
| <1% | 58 | 29.3% | 0.18 | -98.22 | 19.78 |
| 3%+ | 118 | 36.4% | 0.96 | -32.59 | 41.2 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 3x+ | 140 | 41.4% | 0.75 | -261.06 | 80.37 |
| 1-1.5x | 77 | 45.5% | 0.79 | -78.1 | 38.58 |
| <1x | 134 | 35.1% | 0.61 | -65.44 | 22.55 |
| unknown | 1 | 0% | 0 | -0.2 | 0.2 |
| 1.5-3x | 148 | 39.2% | 1.04 | 37.48 | 82.33 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 124 | 36.3% | 0.54 | -347.86 | 54.25 |
| $100+ | 179 | 39.7% | 0.87 | -92.9 | 80.67 |
| <$10 | 101 | 36.6% | 0.97 | -21.59 | 50.65 |
| $30-100 | 96 | 46.9% | 1.26 | 95.03 | 38.46 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| <30m | 81 | 16% | 0.34 | -735.06 | 52.26 |
| 30-90m | 137 | 35.8% | 0.8 | -162.96 | 59.35 |
| 4h+ | 39 | 51.3% | 1.89 | 169.46 | 21.79 |
| 1.5-4h | 243 | 47.7% | 1.78 | 361.24 | 90.63 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 194 | 0% | 0 | -2290.11 | 111.53 |
| signal | 2 | 0% | 0 | -2.71 | 0.3 |
| time | 113 | 56.6% | 1.06 | 10.29 | 41.9 |
| hold | 1 | 100% | 99 | 18.31 | 0.4 |
| close | 124 | 54% | 3.46 | 287.79 | 48.01 |
| target | 66 | 100% | 99 | 1609.11 | 21.89 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| high | 228 | 42.5% | 0.84 | -203.93 | 89.71 |
| normal | 260 | 38.1% | 0.91 | -113.35 | 128.31 |
| calm | 12 | 16.7% | 0.02 | -50.04 | 6.01 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 293 | 40.3% | 0.69 | -426.7 | 120.11 |
| A | 149 | 36.9% | 0.95 | -48.84 | 75.46 |
| D | 1 | 100% | 99 | 4.6 | 0.47 |
| C | 57 | 42.1% | 1.43 | 103.62 | 27.99 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 493 | 39.8% | 0.85 | -392.65 | 221.28 |
| no company news | 4 | 0% | 0 | -23.64 | 1.77 |
| news: analyst | 2 | 50% | 98.4 | 24.35 | 0.71 |
| news: deal | 1 | 100% | 99 | 24.62 | 0.27 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 212 | 35.4% | 0.86 | -272.66 | 146.85 |
| no | 35 | 22.9% | 0.6 | -105.7 | 37.74 |
| untagged | 253 | 45.5% | 1.03 | 11.04 | 39.44 |
