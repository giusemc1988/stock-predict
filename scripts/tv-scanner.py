"""Atlas scanner candidates from TradingView's free screener (scripts/tv_scan.py, no key, no library).

One call returns today's real, liquid movers: price >= $5, market cap >= $300M, relative volume >= 1.5,
NASDAQ/NYSE/AMEX stocks only (no OTC), average volume >= 500k, up at least 1% today. The Worker reads the
JSON from the `scanner-data` branch and falls back to its own Yahoo movers when the file is missing or stale.
Writes scanner-data/candidates.json. Paper trading only; nothing here places an order.
"""
import json
import sys
import time

from tv_scan import eq, ge, isin, scan

OUT = sys.argv[1] if len(sys.argv) > 1 else 'candidates.json'

COLUMNS = ['name', 'close', 'market_cap_basic', 'relative_volume_10d_calc', 'change', 'exchange']
total, found = scan(
    COLUMNS,
    [
        ge('close', 5),
        ge('market_cap_basic', 300e6),
        ge('relative_volume_10d_calc', 1.5),
        isin('exchange', ['NASDAQ', 'NYSE', 'AMEX']),
        eq('type', 'stock'),
        ge('average_volume_30d_calc', 500_000),
        ge('change', 1),
    ],
    sort=('relative_volume_10d_calc', False),
    limit=40,
)
rows = [
    {
        'symbol': r['name'],
        'price': round(float(r['close']), 2),
        'marketCap': int(r['market_cap_basic']),
        'rvol': round(float(r['relative_volume_10d_calc']), 2),
        'changePct': round(float(r['change']), 2),
        'exchange': r['exchange'],
    }
    for r in found
]
with open(OUT, 'w') as f:
    json.dump({'source': 'tradingview-screener', 'generatedAt': int(time.time() * 1000), 'matched': int(total), 'rows': rows}, f, indent=1)
print(f'{len(rows)} candidates of {total} matches')
