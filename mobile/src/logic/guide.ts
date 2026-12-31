import content from '../../content/concepts.he.json';
import { DIRECTORY } from '../data/directory';
import { SAVED } from '../data/saved';
import { hebrewDate, ltr } from './format';
import { buildItems, displayName, type MetricId } from './numbers';
import { parse } from './richtext';

export type Reply = { text: string; sources: string[] };

const ADVICE = /לקנות|למכור|כדאי|להשקיע|להיכנס|לצאת מ|מחיר ה?יעד|תמליץ|המלצ|איזו מניה|should i|\bbuy\b|\bsell\b|price target|recommend/i;

const METRIC_WORDS: [MetricId, RegExp][] = [
  ['gross', /גולמ|gross/i], ['operating', /תפעול|operating/i], ['fcf', /תזרים|cash flow|\bfcf\b/i], ['eps', /רווח למניה|\beps\b/i],
  ['net', /רווח נקי|net income|הרוויח|רווח/i], ['current', /יחס שוטף|current ratio/i], ['netcash', /מזומן|חוב|net cash|debt/i],
  ['roe', /תשואה להון|\broe\b/i], ['pe', /מכפיל|\bp\/?e\b/i], ['revenue', /הכנסות|מכירות|revenue|sales/i],
];

type Entry = { he: string; en: string; s: string; x?: string };
const GLOSSARY = Object.entries({ ...content.terms, ...content.concepts } as unknown as Record<string, Entry>);
const plain = (s: string) => parse(s).map((p) => p.text).join('');

export function findCompanies(q: string): string[] {
  const words = q.split(/[^A-Za-z\u0590-\u05FF']+/);
  const low = q.toLowerCase();
  return DIRECTORY.filter((d) =>
    words.includes(d.ticker) && d.ticker.length > 1
    || low.includes(d.name.toLowerCase().split(' ')[0]) || q.includes(d.he)).map((d) => d.ticker);
}

export const findCompany = (q: string): string | undefined => findCompanies(q)[0];

export const isAdviceQuestion = (q: string) => ADVICE.test(q);

export const REFUSAL: Reply = {
  text: 'אני לא אומר מה לקנות, למכור או להחזיק, ולא נותן מחיר יעד. אני כן יכול להסביר מושג, להראות מה כתוב בדוח של חברה, או להשוות בין שתי חברות. למשל: "מה תזרים המזומנים של אפל?"',
  sources: [],
};

/** Answers without any language model: the glossary and the saved filings, nothing else. */
export function localAnswer(question: string): Reply {
  if (isAdviceQuestion(question)) return REFUSAL;
  const q = question.trim();
  const ticker = findCompany(q);
  const metric = METRIC_WORDS.find(([, re]) => re.test(q))?.[0];
  if (ticker) {
    const c = SAVED[ticker];
    const items = buildItems(c);
    const picked = metric ? items.filter((i) => i.id === metric) : items.filter((i) => ['revenue', 'net', 'fcf'].includes(i.id));
    const lines = picked.map((i) => (i.id === 'pe'
      ? 'מכפיל רווח תלוי במחיר, ואין באפליקציה מחירי שוק. במסך החברה אפשר לבחור מחיר ולראות את המכפיל.'
      : i.why ? `${i.text.he}: לא מתאים כאן. ${i.why}` : `${i.text.he}: ${i.value} (${i.change})`));
    return {
      text: `${displayName(c)}, שנה שהסתיימה ב-${hebrewDate(c.current.period_end)}:\n${lines.join('\n')}`,
      sources: [ltr(`SEC 10-K ${ticker} FY${c.current.fiscal_year}`)],
    };
  }
  const low = q.toLowerCase();
  // the longest name wins, so "מכפיל עתידי" is not read as "מכפיל"
  const hit = GLOSSARY.filter(([, e]) => low.includes(e.he.toLowerCase()) || new RegExp(`(^|\\W)${e.en.toLowerCase().replace(/[^a-z0-9 ]/g, '.')}($|\\W)`).test(low))
    .sort((a, b) => b[1].he.length - a[1].he.length)[0]
    ?? (metric ? GLOSSARY.find(([id]) => id === metric) : undefined);
  if (hit) {
    const e = hit[1];
    return { text: `${e.he} (${ltr(e.en)})\n${plain(e.s)}${e.x ? `\n\nמה זה לא אומר: ${plain(e.x)}` : ''}`, sources: ['המילון של האפליקציה'] };
  }
  return { text: 'על זה אין לי כאן תשובה. אפשר לשאול על מושג ("מה זה תזרים חופשי") או על חברה ("ההכנסות של מיקרוסופט").', sources: [] };
}
