import { ask } from '../src/data/assistant';
import { DIRECTORY, searchDirectory } from '../src/data/directory';
import { SAVED } from '../src/data/saved';
import { isAdviceQuestion, localAnswer } from '../src/logic/guide';
import { LESSON_PRICES, rsi, sma } from '../src/logic/indicators';
import { buildFlow, buildItems } from '../src/logic/numbers';
import { parse } from '../src/logic/richtext';
import { positionSize } from '../src/logic/position';
import { compound } from '../src/logic/compound';
import { aiTurns, unverified } from '../src/logic/aiPrompt';
import content from '../content/concepts.he.json';
import { LESSONS } from '../src/data/lessons';
import { PAPER, totals, trade, type Portfolio } from '../src/logic/portfolio';

const bare = (s: string) => s.replace(/[\u2066\u2069]/g, '');

test('the lesson indicators equal quant/indicators.py on the same series', () => {
  const r = rsi(LESSON_PRICES, 14);
  const m = sma(LESSON_PRICES, 20);
  [85.383387, 86.572977, 49.12563, 78.480108].forEach((v, i) => expect(r[[14, 15, 40, 89][i]]).toBeCloseTo(v, 5));
  expect(m[19]).toBeCloseTo(107.378, 5);
  expect(m[89]).toBeCloseTo(112.954, 5);
  expect(r.filter((x) => x == null)).toHaveLength(14);
});

test('position size, worked out by hand', () => {
  // 1% of 10,000 is 100; 4 dollars to the stop; 25 shares
  expect(positionSize(10000, 1, 50, 46)).toMatchObject({ shares: 25, cost: 1250, loss: 100, capped: false });
  // a close stop would ask for more than the account can buy
  expect(positionSize(1000, 2, 100, 99)).toMatchObject({ shares: 10, capped: true });
  expect(positionSize(10000, 1, 50, 50)).toBeNull();
  expect(positionSize(0, 1, 50, 40)).toBeNull();
});

test('every saved company builds, and nothing shows as NaN or undefined', () => {
  expect(Object.keys(SAVED).sort()).toEqual(DIRECTORY.map((d) => d.ticker).sort());
  for (const c of Object.values(SAVED)) {
    const text = JSON.stringify([buildItems(c), buildFlow(c)]);
    expect(text).not.toMatch(/NaN|undefined|Infinity/);
    const flow = buildFlow(c);
    if (flow) expect(flow.slice(1).reduce((s, r) => s + r.share, 0)).toBeCloseTo(100, 0);
  }
});

test('a bank shows why instead of a misleading number', () => {
  const jpm = buildItems(SAVED.JPM);
  for (const id of ['gross', 'operating', 'fcf', 'current', 'netcash']) {
    const item = jpm.find((i) => i.id === id)!;
    expect(item.value).toBe('לא מתאים');
    expect(item.why).toBeTruthy();
  }
  expect(buildFlow(SAVED.JPM)).toBeNull();
});

test('the guide never advises', () => {
  for (const q of ['כדאי לי לקנות את אפל?', 'מתי למכור?', 'Should I buy TSLA?', 'מה מחיר היעד?', 'איזו מניה טובה']) {
    expect(isAdviceQuestion(q)).toBe(true);
    expect(localAnswer(q).text).toContain('אני לא אומר');
  }
  expect(isAdviceQuestion('מה ההכנסות של אפל?')).toBe(false);
});

test('the guide answers from the filings and the glossary', async () => {
  expect(bare(localAnswer('מה ההכנסות של אפל?').text)).toContain('478.8');
  expect(bare(localAnswer('What is the revenue of MSFT?').sources[0])).toContain('MSFT');
  expect(localAnswer('מה זה מכפיל רווח?').text).toContain('P/E');
  expect(localAnswer('מה מזג האוויר').sources).toEqual([]);
  const a = await ask('מה זה תזרים חופשי?');
  expect(a.by).toBe('local');
});

test('search finds by Hebrew, English and ticker', () => {
  expect(searchDirectory('טסלה')[0].ticker).toBe('TSLA');
  expect(searchDirectory('coca')[0].ticker).toBe('KO');
  expect(searchDirectory('zzzz')).toEqual([]);
  expect(parse('a [[x|b]]')).toHaveLength(2);
});

test('portfolio: average cost, selling and the practice cash, by hand', () => {
  let p = trade(PAPER, { side: 'buy', ticker: 'aapl', qty: 10, price: 100 }) as Portfolio;
  p = trade(p, { side: 'buy', ticker: 'AAPL', qty: 10, price: 200 }) as Portfolio;
  expect(p.holdings).toEqual([{ ticker: 'AAPL', qty: 20, avg: 150, price: 200 }]);
  expect(p.cash).toBe(7000);
  p = trade(p, { side: 'sell', ticker: 'AAPL', qty: 5, price: 180 }) as Portfolio;
  expect(p).toMatchObject({ cash: 7900, realized: 150 });
  expect(totals(p)).toMatchObject({ value: 2700, cost: 2250, open: 450, total: 10600 });
  expect(typeof trade(p, { side: 'sell', ticker: 'AAPL', qty: 99, price: 1 })).toBe('string');
  expect(typeof trade(p, { side: 'buy', ticker: 'MSFT', qty: 1000, price: 100 })).toBe('string');
  expect(typeof trade(p, { side: 'buy', ticker: '12', qty: 1, price: 1 })).toBe('string');
});

test('compound interest', () => {
  expect(compound(1000, 100, 0, 2)!.value).toBeCloseTo(3400, 6);
  // 1000 at 12% a year, monthly: 1000 * 1.01^12
  expect(compound(1000, 0, 12, 1)!.value).toBeCloseTo(1126.825, 3);
  expect(compound(0, 100, 12, 1)!.value).toBeCloseTo(1268.25, 2);
  expect(compound(1000, 0, 5, 0)).toBeNull();
  expect(compound(NaN, 0, 5, 3)).toBeNull();
});

test('every lesson is complete: unique, answerable, and its terms exist', () => {
  const known = { ...content.terms, ...content.concepts } as Record<string, unknown>;
  expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  for (const l of LESSONS) {
    expect(l.steps.some((s) => s.quiz)).toBe(true);
    for (const s of l.steps) {
      if (s.quiz) expect(s.quiz.answer).toBeLessThan(s.quiz.options.length);
      for (const t of s.terms ?? []) expect(known[t]).toBeTruthy();
    }
  }
});

test('the model gets the rules, the filed figures and the last company, and no price', () => {
  const first = aiTurns('מה ההכנסות של אפל?', []);
  expect(first.context).toContain('478.8');
  expect(first.context).not.toContain('מכפיל רווח:');
  expect(first.sources[0]).toContain('AAPL');
  const next = aiTurns('ומה עם התזרים?', [{ role: 'user', content: 'מה ההכנסות של אפל?' }, { role: 'assistant', content: 'x' }]);
  expect(next.context).toContain('(AAPL)');
  expect(next.turns[0].content).toContain('אסור להמליץ');
  expect(next.turns).toHaveLength(4);
});

test('a number the data does not hold is flagged', () => {
  const sent = 'הכנסות: 478.8 מיליארד $ שולי רווח: 48.8%';
  expect(unverified('ההכנסות 478.8 מיליארד, כ-49 מתוך 100, בשנת 2026', sent)).toEqual([]);
  expect(unverified('ההכנסות 512 מיליארד', sent)).toEqual(['512']);
});
