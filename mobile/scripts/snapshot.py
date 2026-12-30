"""Saves the server's answer for one company into the app (mobile/src/data/<TICKER>.json).

Stage 1 ships a saved copy, so nothing has to be deployed. Run from the repository root:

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
ap.add_argument('--retrieved', default=date.today().isoformat(), help='the day the figures were downloaded')
a = ap.parse_args()

if a.facts:
    with open(a.facts) as fh:
        out = mobile_api.build(a.ticker, a.cik, json.load(fh))
else:
    out = mobile_api.report(a.ticker.upper())
if not out:
    sys.exit('No annual statements for ' + a.ticker)
out['retrieved'] = a.retrieved
path = os.path.join(ROOT, 'mobile', 'src', 'data', a.ticker.upper() + '.json')
os.makedirs(os.path.dirname(path), exist_ok=True)
with open(path, 'w') as fh:
    json.dump(out, fh, indent=1)
    fh.write('\n')
print('wrote', os.path.relpath(path, ROOT))
