"""A server for the mobile app only: the AI guide and SEC figures. None of the website is in it.

Deployed by itself (render.mobile.yaml), so the live site is not touched. No market prices.
Needs GEMINI_API_KEY for the guide and SEC_CONTACT (an e-mail) for companies the app has not saved.
"""
import os
import time

from flask import Flask, jsonify, request

import fundamentals
import mobile_api
import mobile_assistant

app = Flask(__name__)
app.json.ensure_ascii = False

PER_IP, WINDOW = 10, 600
# one key pays for everybody, so the whole server stops at a daily number of questions
DAILY = int(os.environ.get('AI_DAILY_LIMIT', '200'))
_hits = {}
_day = {'n': 0, 'date': None}


@app.after_request
def _cors(resp):
    # public, read-only, no cookies: the web preview of the app may call it from any origin
    resp.headers['Access-Control-Allow-Origin'] = '*'
    resp.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return resp


@app.route('/health')
def health():
    return jsonify({'ok': True, 'ai': bool(os.environ.get('GEMINI_API_KEY')),
                    'sec': '@' in os.environ.get('SEC_CONTACT', '')})


@app.route('/api/mobile/company/<ticker>')
def company(ticker):
    t = ticker.strip().upper()
    if not t or len(t) > 12 or not all(c.isalnum() or c in '.-' for c in t):
        return jsonify({'ok': False, 'error': 'סימול לא תקין.'}), 400
    try:
        out = mobile_api.report(t)
    except fundamentals.Unavailable as exc:
        return jsonify({'ok': False, 'error': str(exc)}), 503
    if not out:
        return jsonify({'ok': False, 'error': 'אין דוח כזה.'}), 404
    return jsonify(out)


def _limited(ip, now):
    today = time.strftime('%Y-%m-%d', time.gmtime(now))
    if _day['date'] != today:
        _day.update(n=0, date=today)
        _hits.clear()
    if _day['n'] >= DAILY:
        return 'המכסה היומית של המדריך נגמרה. אפשר לנסות שוב מחר.'
    recent = [t for t in _hits.get(ip, []) if t > now - WINDOW]
    if len(recent) >= PER_IP:
        return 'עשר שאלות בעשר דקות. נסה שוב בעוד כמה דקות.'
    _hits[ip] = recent + [now]
    _day['n'] += 1
    return None


@app.route('/api/mobile/assistant', methods=['POST'])
def assistant():
    d = request.get_json(silent=True)
    question = str((d or {}).get('question') or '').strip() if isinstance(d, dict) else ''
    if not 3 <= len(question) <= 500:
        return jsonify({'error': 'שאלה באורך 3 עד 500 תווים.'}), 400
    ip = (request.headers.get('X-Forwarded-For') or request.remote_addr or '').split(',')[0].strip()
    refused = _limited(ip, time.time())
    if refused:
        return jsonify({'error': refused}), 429
    body, status = mobile_assistant.answer(question)
    return jsonify(body), status
