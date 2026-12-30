"""The ten numbers of the mobile app's company screen, from SEC company facts.

Builds on fundamentals.py (same tags, same "latest filing wins" rule) and adds the lines the ten
numbers need that the website does not show. Every ratio is computed here; a ratio missing any
input is None. Ratios are fractions (0.25 = 25%), money is in dollars.
"""
import fundamentals as F

EXTRA_FLOWS = {
    'sga': ['SellingGeneralAndAdministrativeExpense'],
    'other_income': ['NonoperatingIncomeExpense'],
}
EXTRA_INSTANTS = {
    'current_assets': ['AssetsCurrent'],
    'current_liabilities': ['LiabilitiesCurrent'],
    'st_securities': ['MarketableSecuritiesCurrent', 'ShortTermInvestments',
                      'AvailableForSaleSecuritiesDebtSecuritiesCurrent'],
    'lt_securities': ['MarketableSecuritiesNoncurrent', 'AvailableForSaleSecuritiesDebtSecuritiesNoncurrent'],
}
# numbers that mislead for businesses whose raw material is money or property
NOT_FOR_FINANCE = ['gross_margin', 'operating_margin', 'fcf', 'current_ratio', 'net_cash']
RAW = ['revenue', 'cost_of_revenue', 'gross_profit', 'rnd', 'sga', 'operating_income', 'other_income',
       'income_tax', 'net_income', 'eps_diluted', 'shares_diluted', 'cfo', 'capex', 'current_assets',
       'current_liabilities', 'cash', 'st_securities', 'lt_securities', 'debt', 'equity']


def _sum(*xs):
    return None if any(x is None for x in xs) else sum(xs)


def _ratio(a, b):
    """a / b, only over a positive base: a margin or a multiple over zero or a negative number
    would read as a meaningful figure when it is not."""
    return a / b if a is not None and b is not None and b > 0 else None


def _rows(facts):
    forms = ('10-K', '10-K/A')
    rows = F.annual(facts, years=2)
    flows = {k: F._flow(facts, tags, 330, 400, forms) for k, tags in EXTRA_FLOWS.items()}
    insts = {k: F._instant(facts, tags, forms) for k, tags in EXTRA_INSTANTS.items()}
    for r in rows:
        for k, v in flows.items():
            r[k] = v.get((r['period_start'], r['period_end']))
        for k, v in insts.items():
            r[k] = v.get(r['period_end'])
        # long-term debt under a tag we do not read must not count as no long-term debt
        if all(r.get(k) is None for k in ('lt_debt', 'lt_debt_noncurrent', 'lt_debt_current')):
            r['debt'] = None
    return rows


def sector_kind(sic):
    """'bank', 'insurance' or 'property' from the SEC industry code, else None."""
    try:
        code = int(sic)
    except (TypeError, ValueError):
        return None
    if 6000 <= code < 6300:
        return 'bank'
    if 6300 <= code < 6500:
        return 'insurance'
    if 6500 <= code < 6600 or code == 6798:
        return 'property'
    return None


def _metrics(r, prev):
    liquid = _sum(r.get('cash'), r.get('st_securities'), r.get('lt_securities'))
    fcf = None if r.get('cfo') is None or r.get('capex') is None else r['cfo'] - r['capex']
    eq0, eq1 = (prev or {}).get('equity'), r.get('equity')
    avg_equity = (eq0 + eq1) / 2 if eq0 is not None and eq1 is not None and eq0 > 0 and eq1 > 0 else None
    return {
        'revenue': r.get('revenue'),
        'gross_margin': _ratio(r.get('gross_profit'), r.get('revenue')),
        'operating_margin': _ratio(r.get('operating_income'), r.get('revenue')),
        'net_income': r.get('net_income'),
        'eps': r.get('eps_diluted'),
        'fcf': fcf,
        'current_ratio': _ratio(r.get('current_assets'), r.get('current_liabilities')),
        'liquid': liquid,
        'net_cash': None if liquid is None or r.get('debt') is None else liquid - r['debt'],
        'avg_equity': avg_equity,
        'roe': _ratio(r.get('net_income'), avg_equity),
    }


def _filing(facts, cik, period_end):
    """The 10-K that reported this year's net income (the latest one, if it was restated)."""
    hits = [x for x in F._entries(facts, 'NetIncomeLoss') + F._entries(facts, 'ProfitLoss')
            if x.get('end') == period_end and x.get('form') in ('10-K', '10-K/A') and x.get('accn')]
    if not hits:
        return None
    x = max(hits, key=lambda e: e.get('filed', ''))
    return {'form': x['form'], 'filed': x['filed'], 'accession': x['accn'],
            'url': f"https://www.sec.gov/Archives/edgar/data/{cik}/{x['accn'].replace('-', '')}/{x['accn']}-index.htm"}


def build(ticker, cik, facts, sic=None):
    """The answer for one company, or None when it has no annual statements."""
    rows = _rows(facts)
    if not rows:
        return None
    before = F.annual(facts, years=3)          # the prior year's ROE needs the year before it
    years = []
    for r in rows:
        prior = next((p for p in reversed(before) if p['period_end'] < r['period_end']), None)
        years.append({'fiscal_year': r['fiscal_year'], 'period_end': r['period_end'],
                      'values': {k: r.get(k) for k in RAW}, 'metrics': _metrics(r, prior)})
    kind = sector_kind(sic)
    if kind:
        for y in years:
            y['metrics'].update({k: None for k in NOT_FOR_FINANCE})
    return {
        'ok': True, 'ticker': ticker.upper(), 'name': facts.get('entityName') or ticker.upper(), 'cik': cik,
        'current': years[-1], 'prior': years[-2] if len(years) > 1 else None, 'kind': kind,
        'filing': _filing(facts, cik, years[-1]['period_end']),
        'source': 'SEC EDGAR XBRL company facts (10-K filings)',
    }


def report(ticker):
    cik, facts = F.company_facts(ticker)
    if not facts:
        return None
    sub = F._get(f'https://data.sec.gov/submissions/CIK{cik:010d}.json') or {}
    return build(ticker, cik, facts, sub.get('sic'))
