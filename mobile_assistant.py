"""The mobile app's AI guide: explains, from SEC filings and the app's glossary only.

It reuses assistant.py (same model, same rules, same check of every number), with one difference
that matters for a public app: no market prices are put in the context, so none can come out.
"""
import json
import os
import re

import assistant
import mobile_api

CONTENT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mobile', 'content', 'concepts.he.json')
NAMES = {
    'apple': 'AAPL', 'אפל': 'AAPL', 'microsoft': 'MSFT', 'מיקרוסופט': 'MSFT', 'google': 'GOOGL', 'גוגל': 'GOOGL',
    'amazon': 'AMZN', 'אמזון': 'AMZN', 'nvidia': 'NVDA', 'אנבידיה': 'NVDA', 'meta': 'META', 'מטא': 'META',
    'tesla': 'TSLA', 'טסלה': 'TSLA', 'coca': 'KO', 'קוקה': 'KO', 'netflix': 'NFLX', 'נטפליקס': 'NFLX',
}
KEEP = ['revenue', 'gross_margin', 'operating_margin', 'net_income', 'eps', 'fcf', 'current_ratio', 'net_cash', 'roe']


def tickers_in(question):
    words = re.findall(r'\$?[A-Za-z][A-Za-z.\-]*|[\u0590-\u05FF]+', question)
    out = []
    for w in words:
        key = w.lstrip('$')
        t = NAMES.get(key.lower()) or next((v for n, v in NAMES.items() if key.endswith(n) and len(key) - len(n) <= 2), None)
        if not t and key.isupper() and 1 < len(key) <= 5 and key not in assistant.STOP:
            t = key
        if t and t not in out:
            out.append(t)
    return out[:2]


def glossary(question):
    """Entries whose Hebrew or English name appears in the question."""
    try:
        with open(CONTENT, encoding='utf-8') as fh:
            data = json.load(fh)
    except OSError:
        return {}
    q = question.lower()
    out = {}
    for key, e in {**data['terms'], **data['concepts']}.items():
        if e['he'].lower() in q or e['en'].lower() in q:
            out[f'GLOSSARY:{key}'] = {k: re.sub(r'\[\[\w+\|(.+?)\]\]', r'\1', e[k]) for k in ('he', 'en', 's', 'x') if k in e}
    return dict(list(out.items())[:6])


def context(question):
    ctx = glossary(question)
    for t in tickers_in(question):
        try:
            rep = mobile_api.report(t)
        except mobile_api.F.Unavailable:
            rep = None
        if not rep:
            continue
        for y in (rep['current'], rep['prior']):
            if y:
                ctx[f"SEC:{t}:FY{y['fiscal_year']}"] = {'source': f"{rep['name']} 10-K (SEC EDGAR)", 'period_end': y['period_end'],
                                                       'note': 'margins, ratios and roe are fractions: 0.25 means 25%',
                                                       **{k: y['metrics'][k] for k in KEEP}}
    return ctx


def answer(question):
    """(body, status). Nothing is sent to the model when there is nothing to answer from."""
    ctx = context(question)
    if not ctx:
        return {'ok': True, 'answer': 'אין לי כאן מידע על זה. אפשר לשאול על מושג מהמילון (למשל "מה זה מכפיל רווח") '
                                      'או על הדוח של חברה אמריקאית (למשל "ההכנסות של AAPL").',
                'sources': [], 'unverified': []}, 200
    try:
        out = assistant.answer(question, ctx)
    except assistant.AssistantError:
        return {'ok': False, 'error': 'העוזר לא זמין כרגע.'}, 503
    return {'ok': True, **out}, 200
