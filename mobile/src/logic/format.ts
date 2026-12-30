// Numbers, percentages and tickers read left to right inside Hebrew text: each one is wrapped
// in a Unicode "left-to-right isolate" so a minus sign or a % never jumps to the other side.
export const ltr = (s: string) => `\u2066${s}\u2069`;
export const NO_DATA = 'אין נתון';

type N = number | null | undefined;
const has = (x: N): x is number => typeof x === 'number' && Number.isFinite(x);

export function group(x: number, digits: number): string {
  const [int, frac] = Math.abs(x).toFixed(digits).split('.');
  const withCommas = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = x < 0 && Number(x.toFixed(digits)) !== 0 ? '-' : '';
  return sign + withCommas + (frac ? '.' + frac : '');
}
export const num = (x: N, digits = 1) => (has(x) ? ltr(group(x, digits)) : NO_DATA);
export const billions = (x: N) => (has(x) ? `${ltr(group(x / 1e9, 1))} מיליארד $` : NO_DATA);
export const billionsShort = (x: N) => num(has(x) ? x / 1e9 : null, 1);
export const percent = (x: N, digits = 1) => (has(x) ? ltr(group(x * 100, digits) + '%') : NO_DATA);
export const usd = (x: N) => (has(x) ? ltr((x < 0 ? '-$' : '$') + group(Math.abs(x), 2)) : NO_DATA);

const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
export function hebrewDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ב${MONTHS[m - 1]} ${y}`;
}

const arrow = (a: number, b: number) => (a > b ? '▲' : a < b ? '▼' : '=');

/** Change in percent against the prior year. Only over a positive base. */
export function growth(a: N, b: N, year: number): string {
  if (!has(a) || !has(b)) return 'אין נתון להשוואה';
  if (b <= 0) return `אין השוואה באחוזים ל-${year}`;
  return `${arrow(a, b)} ${percent(Math.abs(a / b - 1))} מול ${ltr(String(year))}`;
}
/** Change of a margin, in percentage points. */
export function points(a: N, b: N): string {
  if (!has(a) || !has(b)) return 'אין נתון להשוואה';
  return `${arrow(a, b)} ${num(Math.abs(a - b) * 100)} נק׳ אחוז`;
}
/** Price over earnings. A multiple over a loss or zero has no meaning. */
export const peRatio = (price: number, eps: N) => (has(eps) && eps > 0 ? price / eps : null);
