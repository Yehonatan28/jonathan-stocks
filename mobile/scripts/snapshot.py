"""Saves the server's answer for one company into the app (mobile/src/data/companies/<TICKER>.json).

The app ships saved copies, so nothing has to be deployed. A new company also needs a line in
mobile/src/data/saved.ts and in directory.ts. Run from the repository root:

    SEC_CONTACT=you@example.com python mobile/scripts/snapshot.py AAPL
    python mobile/scripts/snapshot.py AAPL --facts companyfacts.json --cik 320193
"""
import argparse
import json
import os
import sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, ROOT)

import mobile_api  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('ticker')
ap.add_argument('--facts', help='a companyfacts JSON file already downloaded from data.sec.gov')
ap.add_argument('--cik', type=int)
ap.add_argument('--sic', help='the industry code, needed with --facts for banks and insurers')
ap.add_argument('--retrieved', default=date.today().isoformat(), help='the day the figures were downloaded')
a = ap.parse_args()

if a.facts:
    with open(a.facts) as fh:
        out = mobile_api.build(a.ticker, a.cik, json.load(fh), a.sic)
else:
    out = mobile_api.report(a.ticker.upper())
if not out:
    sys.exit('No annual statements for ' + a.ticker)
out['retrieved'] = a.retrieved
path = os.path.join(ROOT, 'mobile', 'src', 'data', 'companies', a.ticker.upper() + '.json')
os.makedirs(os.path.dirname(path), exist_ok=True)
with open(path, 'w') as fh:
    json.dump(out, fh, separators=(',', ':'))
print('wrote', os.path.relpath(path, ROOT))
