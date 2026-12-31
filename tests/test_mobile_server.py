import assistant
import mobile_server as S


def _client(monkeypatch):
    monkeypatch.setattr(assistant, 'answer', lambda q, ctx: {'answer': 'x', 'sources': list(ctx), 'unverified': []})
    S._hits.clear()
    S._day.update(n=0, date=None)
    return S.app.test_client()


def test_only_the_mobile_routes_exist():
    rules = {r.rule for r in S.app.url_map.iter_rules() if r.endpoint != 'static'}
    assert rules == {'/health', '/api/mobile/company/<ticker>', '/api/mobile/assistant'}


def test_answers_and_allows_the_web_preview(monkeypatch):
    r = _client(monkeypatch).post('/api/mobile/assistant', json={'question': 'מה זה מכפיל רווח'})
    assert r.status_code == 200 and 'GLOSSARY:pe' in r.get_json()['sources']
    assert r.headers['Access-Control-Allow-Origin'] == '*'


def test_bad_questions(monkeypatch):
    c = _client(monkeypatch)
    for body in ({'question': 'a'}, {'question': 'x' * 501}, ['x'], None):
        assert c.post('/api/mobile/assistant', json=body).status_code == 400


def test_per_address_and_daily_limits(monkeypatch):
    c = _client(monkeypatch)
    ask = lambda ip: c.post('/api/mobile/assistant', json={'question': 'מה זה מכפיל רווח'},
                            headers={'X-Forwarded-For': ip}).status_code
    assert [ask('1.1.1.1') for _ in range(11)] == [200] * 10 + [429]
    monkeypatch.setattr(S, 'DAILY', 11)
    assert ask('2.2.2.2') == 200 and ask('3.3.3.3') == 429
