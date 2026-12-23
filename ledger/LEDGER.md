# Atlas ledger (auto, no AI)

As of 2026-12-23T00:36:38.942Z. All: 5 trades, WR 0%, PF 0, net $-167.63, costs $7.5. Last 50: WR 0%, PF 0, net $-167.63.

Buckets under 30 trades are noise. Sorted worst net first.

## vs SPY (same dates and minutes, Atlas after costs)
- Whole account 2026-12-21 to 2026-12-22: Atlas -0.17% vs SPY buy-and-hold 0.03%. Atlas keeps most of the account in cash, so this line mostly shows the cash, not the picks.
- Same money in SPY for the same minutes: Atlas $-167.63 vs SPY $-12.44.
- All: avg per trade -2.444% vs SPY -0.152% in the same minutes = **-2.292%** (t -4.09, 5 trades).
- Last 50: avg per trade -2.444% vs SPY -0.152% in the same minutes = **-2.292%** (t -4.09, 5 trades).
- Beats SPY only when the average excess is above 0 with t at least 2 (a few hundred trades at today's noise).

## Go-live gate: NOT READY (real money stays off unless every line is ok; trades counted are all-time, so re-baseline when rules change)
- NO  at least 200 trades under the current rules: 5
- NO  profit factor at least 1.3: 0
- NO  profit factor lower bound (5% bootstrap) above 1: 0
- NO  at least 90 days of history: 1
- OK  max drawdown under $3,000: 168
- NO  beats SPY in the same minutes after costs (avg excess above 0, t at least 2): -2.292% t -4.09

## kind
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| day | 3 | 0% | 0 | -114.51 | 5.96 |
| long | 2 | 0% | 0 | -53.12 | 1.54 |

## source
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| gainer | 4 | 0% | 0 | -114.11 | 5.43 |
| active | 1 | 0% | 0 | -53.52 | 2.07 |

## hour ET
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 09:00 | 4 | 0% | 0 | -114.11 | 5.43 |
| 10:00 | 1 | 0% | 0 | -53.52 | 2.07 |

## weekday
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| Tue | 3 | 0% | 0 | -133.22 | 5.4 |
| Mon | 2 | 0% | 0 | -34.41 | 2.1 |

## stop %
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 2-3% | 3 | 0% | 0 | -133.22 | 5.4 |
| 3%+ | 2 | 0% | 0 | -34.41 | 2.1 |

## volume x
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 1.5-3x | 3 | 0% | 0 | -87.93 | 4.17 |
| 3x+ | 2 | 0% | 0 | -79.7 | 3.33 |

## price
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| $10-30 | 4 | 0% | 0 | -114.11 | 5.43 |
| $100+ | 1 | 0% | 0 | -53.52 | 2.07 |

## held min
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| 30-90m | 3 | 0% | 0 | -133.22 | 5.4 |
| 4h+ | 1 | 0% | 0 | -25.85 | 0.64 |
| 1.5-4h | 1 | 0% | 0 | -8.56 | 1.46 |

## exit reason
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| stop | 4 | 0% | 0 | -159.07 | 6.04 |
| time | 1 | 0% | 0 | -8.56 | 1.46 |

## regime
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| normal | 5 | 0% | 0 | -167.63 | 7.5 |

## grade
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| B | 3 | 0% | 0 | -86.84 | 4.53 |
| C | 1 | 0% | 0 | -53.52 | 2.07 |
| A | 1 | 0% | 0 | -27.27 | 0.9 |

## real-time gap at entry
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| untagged | 4 | 0% | 0 | -159.07 | 6.04 |
| within 0.3% | 1 | 0% | 0 | -8.56 | 1.46 |

## catalyst
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| no company news | 4 | 0% | 0 | -115.2 | 5.07 |
| news: analyst | 1 | 0% | 0 | -52.43 | 2.43 |

## passes filters
| bucket | n | WR | PF | net $ | costs $ |
|---|---|---|---|---|---|
| yes | 5 | 0% | 0 | -167.63 | 7.5 |
