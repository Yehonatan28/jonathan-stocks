import content from '../content/concepts.he.json';
import aapl from '../src/data/companies/AAPL.json';
import type { Company } from '../src/data/types';
import { group, growth, hebrewDate, peRatio, points, billions, percent, NO_DATA } from '../src/logic/format';
import { buildFlow, buildItems, companyContent, isStale, ORDER } from '../src/logic/numbers';
import { parse } from '../src/logic/richtext';

const company = aapl as unknown as Company;
const bare = (s: string) => s.replace(/[\u2066\u2069]/g, '');
const clone = (): Company => JSON.parse(JSON.stringify(company));
const value = (c: Company, id: string) => bare(buildItems(c).find((i) => i.id === id)!.value);
const change = (c: Company, id: string) => bare(buildItems(c).find((i) => i.id === id)!.change);

test('the ten numbers of AAPL match the 10-K, worked out by hand', () => {
  expect(ORDER.map((id) => [id, value(company, id)])).toEqual([
    ['revenue', '478.8 מיליארד $'],
    ['gross', '48.8%'], // 233,602 / 478,834
    ['operating', '33.0%'], // 158,063 / 478,834
    ['net', '132.2 מיליארד $'],
    ['eps', '$8.98'],
    ['pe', 'תלוי במחיר'],
    ['fcf', '136.1 מיליארד $'], // 145,097 - 9,041
    ['current', '1.02'], // 173,857 / 169,915
    ['netcash', '56.8 מיליארד $'], // 36,305 + 20,417 + 80,213 - 80,111
    ['roe', '142.3%'], // 132,175 / ((112,093 + 73,733) / 2)
  ]);
  expect(change(company, 'revenue')).toBe('▲ 15.1% מול 2025');
  expect(change(company, 'gross')).toBe('▲ 1.9 נק׳ אחוז');
  expect(change(company, 'eps')).toBe('▲ 20.4% מול 2025');
  expect(change(company, 'current')).toBe('▲ מ-0.89 ב-2025');
  expect(bare(billions(peRatio(200, 8.98)! * 1e9))).toBe('22.3 מיליארד $'); // 200 / 8.98 = 22.27
});

test('every company note number that can be derived agrees with the figures', () => {
  const { current: a, prior: b } = company;
  expect(((a.values.revenue! - b!.values.revenue!) / 1e9).toFixed(1)).toBe('62.7');
  expect(((b!.values.debt! - a.values.debt!) / 1e9).toFixed(1)).toBe('18.5');
  const parts = content.companies.AAPL.revenueBreakdown.rows.reduce((s, r) => s + Number(r[1]), 0);
  expect(parts).toBe(a.values.revenue);
});

test('out of every 100 dollars', () => {
  const rows = buildFlow(company)!;
  expect(rows.map((r) => r.share.toFixed(1))).toEqual(['100.0', '51.2', '9.6', '6.2', '5.4', '27.6']);
  expect(rows.slice(1).reduce((s, r) => s + r.share, 0)).toBeCloseTo(100, 5);
});

test('a missing figure reads "no data", never zero, and draws no chart', () => {
  const c = clone();
  c.current.values.cost_of_revenue = null;
  c.current.values.operating_income = null;
  c.current.metrics.net_cash = null;
  c.prior = null;
  expect(buildFlow(c)).toBeNull();
  expect(value(c, 'netcash')).toBe(NO_DATA);
  expect(change(c, 'revenue')).toBe('אין נתון להשוואה');
});

test('text rules around zero and negative numbers', () => {
  expect(bare(growth(5, -1, 2025))).toBe('אין השוואה באחוזים ל-2025');
  expect(bare(growth(90, 100, 2025))).toBe('▼ 10.0% מול 2025');
  expect(bare(growth(100, 100, 2025))).toBe('= 0.0% מול 2025');
  expect(bare(points(0.2, 0.25))).toBe('▼ 5.0 נק׳ אחוז');
  expect(peRatio(100, -2)).toBeNull();
  expect(peRatio(100, 0)).toBeNull();
  expect(group(-1234567.891, 1)).toBe('-1,234,567.9');
  expect(group(-0.01, 1)).toBe('0.0');
  expect(percent(null)).toBe(NO_DATA);
  expect(hebrewDate('2026-09-26')).toBe('26 בספטמבר 2026');
});

test('hand-written text is not shown for another fiscal year', () => {
  const c = clone();
  c.current.period_end = '2027-09-25';
  expect(companyContent(c)).toBeUndefined();
  expect(buildItems(c).every((i) => i.text.h === undefined)).toBe(true);
});

test('a year old report is not stale, fifteen months is', () => {
  expect(isStale('2026-09-26', new Date('2027-10-01'))).toBe(false);
  expect(isStale('2026-09-26', new Date('2028-01-01'))).toBe(true);
});

test('every clickable term in the content file and on screen leads to an explanation', () => {
  const known = new Set([...Object.keys(content.concepts), ...Object.keys(content.terms)]);
  const strings: string[] = [JSON.stringify(content.concepts), JSON.stringify(content.terms), JSON.stringify(content.companies),
    ...buildItems(company).flatMap((i) => i.calc.map((r) => r.label))];
  const ids = strings.flatMap((s) => parse(s).flatMap((p) => (p.id ? [p.id] : [])));
  expect(ids.length).toBeGreaterThan(20);
  expect(ids.filter((id) => !known.has(id))).toEqual([]);
});
