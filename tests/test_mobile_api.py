"""The mobile company route against figures worked out by hand."""
import pytest

import fundamentals
import mobile_api

Y1, Y0, Ym = ('2025-01-01', '2025-12-31'), ('2024-01-01', '2024-12-31'), ('2023-01-01', '2023-12-31')


def fact(val, period, instant=False, filed='2026-02-01'):
    x = {'val': val, 'end': period[1], 'form': '10-K', 'filed': filed, 'accn': '0000000001-26-000001'}
    if not instant:
        x['start'] = period[0]
    return x


def company(**drop):
    flows = {
        'Revenues': (1000, 800, 700), 'CostOfRevenue': (600, 500, 450),
        'ResearchAndDevelopmentExpense': (50, 40, 30), 'SellingGeneralAndAdministrativeExpense': (100, 90, 80),
        'OperatingIncomeLoss': (250, 170, 140), 'NonoperatingIncomeExpense': (10, 5, 5),
        'IncomeTaxExpenseBenefit': (52, 35, 29), 'NetIncomeLoss': (208, 140, 116),
        'EarningsPerShareDiluted': (2.08, 1.40, 1.16),
        'NetCashProvidedByUsedInOperatingActivities': (300, 200, 180),
        'PaymentsToAcquirePropertyPlantAndEquipment': (80, 60, 50),
    }
    instants = {
        'AssetsCurrent': (500, 450, 400), 'LiabilitiesCurrent': (400, 500, 420),
        'CashAndCashEquivalentsAtCarryingValue': (100, 90, 80), 'MarketableSecuritiesCurrent': (50, 40, 30),
        'MarketableSecuritiesNoncurrent': (200, 150, 100), 'LongTermDebt': (150, 200, 220),
        'ShortTermBorrowings': (30, 20, 10), 'StockholdersEquity': (900, 700, 500),
    }
    gaap = {}
    for tag, vals in flows.items():
        gaap[tag] = {'units': {'USD': [fact(v, p) for v, p in zip(vals, (Y1, Y0, Ym))]}}
    for tag, vals in instants.items():
        gaap[tag] = {'units': {'USD': [fact(v, p, True) for v, p in zip(vals, (Y1, Y0, Ym))]}}
    for tag in drop.get('tags', ()):
        del gaap[tag]
    return {'entityName': 'Hand Co', 'facts': {'us-gaap': gaap}}


def test_ten_numbers_by_hand():
    out = mobile_api.build('hand', 1, company())
    m = out['current']['metrics']
    assert m['revenue'] == 1000
    assert m['gross_margin'] == pytest.approx(0.40)          # (1000 - 600) / 1000
    assert m['operating_margin'] == pytest.approx(0.25)
    assert m['net_income'] == 208
    assert m['eps'] == 2.08
    assert m['fcf'] == 220                                   # 300 - 80
    assert m['current_ratio'] == pytest.approx(1.25)         # 500 / 400
    assert m['liquid'] == 350                                # 100 + 50 + 200
    assert m['net_cash'] == 170                              # 350 - (150 + 30)
    assert m['avg_equity'] == 800
    assert m['roe'] == pytest.approx(0.26)                   # 208 / 800
    assert out['prior']['metrics']['roe'] == pytest.approx(140 / 600)
    assert out['prior']['metrics']['net_cash'] == 280 - 220
    assert out['filing']['url'].endswith('/1/000000000126000001/0000000001-26-000001-index.htm')


def test_missing_line_is_none_never_zero():
    m = mobile_api.build('hand', 1, company(tags=['MarketableSecuritiesNoncurrent', 'LiabilitiesCurrent']))['current']['metrics']
    assert m['liquid'] is None and m['net_cash'] is None and m['current_ratio'] is None
    assert m['revenue'] == 1000


def test_route(monkeypatch):
    import app as A
    monkeypatch.setattr(fundamentals, 'company_facts', lambda t: (1, company()) if t == 'HAND' else (None, None))
    monkeypatch.setattr(fundamentals, '_get', lambda url, timeout=20: {'sic': '3571'})
    c = A.app.test_client()
    r = c.get('/api/mobile/company/hand')
    assert r.status_code == 200 and r.get_json()['current']['metrics']['fcf'] == 220
    assert r.headers['X-Data-Set'] == 'company' and r.headers['X-Data-Status'] == 'reported'
    assert c.get('/api/mobile/company/NOPE').status_code == 404
    assert c.get('/api/mobile/company/<bad>').status_code == 400


def test_banks_get_no_misleading_numbers():
    out = mobile_api.build('hand', 1, company(), sic='6021')
    assert out['kind'] == 'bank'
    m = out['current']['metrics']
    assert m['gross_margin'] is None and m['net_cash'] is None and m['current_ratio'] is None
    assert m['revenue'] == 1000 and m['roe'] == pytest.approx(0.26)


def test_debt_is_unknown_when_long_term_debt_is_not_tagged():
    m = mobile_api.build('hand', 1, company(tags=['LongTermDebt']))['current']['metrics']
    assert m['net_cash'] is None


def test_guide_context_has_filings_and_glossary_but_no_prices(monkeypatch):
    import mobile_assistant as G
    monkeypatch.setattr(mobile_api, 'report', lambda t: mobile_api.build(t, 1, company()))
    ctx = G.context('מה זה מכפיל רווח, ומה ההכנסות של אפל?')
    assert 'GLOSSARY:pe' in ctx and 'SEC:AAPL:FY2025' in ctx
    assert not any(k.startswith('PRICE') for k in ctx)
    assert G.tickers_in('How did MSFT do?') == ['MSFT']
    body, status = G.answer('מה השעה עכשיו')
    assert status == 200 and body['sources'] == []


def test_guide_route(monkeypatch):
    import app as A
    import assistant
    monkeypatch.setattr(assistant, 'answer', lambda q, ctx: {'answer': 'x', 'sources': list(ctx), 'unverified': []})
    r = A.app.test_client().post('/api/mobile/assistant', json={'question': 'מה זה מכפיל רווח'})
    assert r.status_code == 200 and 'GLOSSARY:pe' in r.get_json()['sources']
