import { ask } from '../src/data/assistant';
import { DIRECTORY, searchDirectory } from '../src/data/directory';
import { SAVED } from '../src/data/saved';
import { isAdviceQuestion, localAnswer } from '../src/logic/guide';
import { LESSON_PRICES, rsi, sma } from '../src/logic/indicators';
import { buildFlow, buildItems } from '../src/logic/numbers';
import { parse } from '../src/logic/richtext';
import { positionSize } from '../src/logic/position';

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
