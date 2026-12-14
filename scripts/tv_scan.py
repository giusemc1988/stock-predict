"""Tiny client for TradingView's free stock screener (the same POST the tradingview-screener library sent).

The library (tradingview-screener==3.2.2) was removed from PyPI around 2026-12-01, so `pip install` failed and the
leaders and scanner-candidates workflows stopped. This file needs only the Python standard library.
Filters use the screener's own JSON form: {'left': column, 'operation': 'egreater' | 'equal' | 'in_range', 'right': value}.
"""
import json
import math
import urllib.request

URL = 'https://scanner.tradingview.com/america/scan'


def scan(columns, filters, sort=None, limit=10000, timeout=60):
    """Return (total_matches, rows) where each row is a dict {column: value}; NaN becomes None."""
    body = {'columns': columns, 'filter': filters, 'range': [0, limit], 'options': {'lang': 'en'}, 'markets': ['america']}
    if sort:
        body['sort'] = {'sortBy': sort[0], 'sortOrder': 'asc' if sort[1] else 'desc'}
    req = urllib.request.Request(
        URL, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (atlas screener)'}
    )
    with urllib.request.urlopen(req, timeout=timeout) as res:
        data = json.load(res)
    rows = []
    for item in data.get('data') or []:
        vals = [None if isinstance(v, float) and math.isnan(v) else v for v in item['d']]
        row = dict(zip(columns, vals))
        # the library returned the plain ticker in 'name' (item['s'] is 'NASDAQ:AAPL')
        if 'name' in row and not row['name'] and ':' in item.get('s', ''):
            row['name'] = item['s'].split(':', 1)[1]
        rows.append(row)
    return int(data.get('totalCount') or 0), rows


def ge(column, value):
    return {'left': column, 'operation': 'egreater', 'right': value}


def eq(column, value):
    return {'left': column, 'operation': 'equal', 'right': value}


def isin(column, values):
    return {'left': column, 'operation': 'in_range', 'right': list(values)}
