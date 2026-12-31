/** What is sent to the model: the rules, the app's own data, and the last few turns. No market prices. */
import content from '../../content/concepts.he.json';
import { SAVED } from '../data/saved';
import { hebrewDate } from './format';
import { findCompanies } from './guide';
import { buildItems, displayName } from './numbers';
import { parse } from './richtext';

export type Turn = { role: 'user' | 'assistant'; content: string };

const RULES = [
  'אתה המדריך של אפליקציה ללימוד שוק ההון, ואתה עונה למשקיע מתחיל. כללים:',
  '1. עברית פשוטה וקצרה: עד 6 שורות, בלי כותרות, בלי טבלאות ובלי סימוני עיצוב כמו ** או #. מונח באנגלית רק בסוגריים אחרי המונח בעברית.',
  '2. אסור להמליץ לקנות, למכור או להחזיק, לתת מחיר יעד, לדרג מניה או לחזות מחיר. אם מבקשים, אמור זאת והצע להסביר את הנתונים.',
  '3. כל מספר או עובדה על חברה: רק מתוך "נתונים" שלמטה, ובדיוק כפי שהוא כתוב שם. אם אין שם, אמור "אין לי את הנתון הזה". אל תחשב מספרים חדשים.',
  '4. מושגים כלליים מותר להסביר במילים שלך. דוגמה מספרית מומצאת מותרת רק אם כתוב שהיא דוגמה.',
  '5. אין לך מחירי שוק או חדשות.',
].join('\n');

const plain = (s: string) => parse(s).map((p) => p.text).join('');
type Entry = { he: string; en: string; s: string; x?: string };
const GLOSSARY = Object.values({ ...content.terms, ...content.concepts } as unknown as Record<string, Entry>);

export function aiContext(question: string, earlier: string[] = []): { text: string; sources: string[] } {
  let tickers = findCompanies(question);
  // "and what about its debt?" keeps talking about the last company
  for (let i = earlier.length - 1; !tickers.length && i >= 0; i--) tickers = findCompanies(earlier[i]);
  const blocks: string[] = [];
  const sources: string[] = [];
  for (const t of tickers.slice(0, 2)) {
    const c = SAVED[t];
    if (!c) continue;
    const lines = buildItems(c).filter((i) => i.id !== 'pe')
      .map((i) => `${i.text.he}: ${i.why ? `לא מתאים לחברה הזו. ${i.why}` : `${i.value} (${i.change})`}`);
    blocks.push(`${displayName(c)} (${t}), דוח שנתי לשנה שהסתיימה ב-${hebrewDate(c.current.period_end)}:\n${lines.join('\n')}`);
    sources.push(`דוח שנתי ${t} ${c.current.fiscal_year}`);
  }
  const low = question.toLowerCase();
  const terms = GLOSSARY.filter((e) => low.includes(e.he.toLowerCase()) || low.includes(e.en.toLowerCase())).slice(0, 4);
  if (terms.length) {
    blocks.push(terms.map((e) => `מהמילון: ${e.he} (${e.en}). ${plain(e.s)}${e.x ? ` מה זה לא אומר: ${plain(e.x)}` : ''}`).join('\n'));
    sources.push('המילון של האפליקציה');
  }
  return { text: blocks.join('\n\n'), sources };
}

export function aiTurns(question: string, history: Turn[]): { turns: Turn[]; context: string; sources: string[] } {
  const recent = history.slice(-6);
  const { text, sources } = aiContext(question, recent.filter((t) => t.role === 'user').map((t) => t.content));
  return {
    context: text,
    sources,
    turns: [{ role: 'user', content: `${RULES}\n\nנתונים:\n${text || 'אין נתונים לשאלה הזו.'}` }, ...recent, { role: 'user', content: question }],
  };
}

const numbers = (s: string) => (s.replace(/,/g, '').match(/\d+(\.\d+)?/g) ?? []).map(Number);

/** Numbers in an answer that appear neither in the data sent nor in the question. Years and small counts are ignored. */
export function unverified(answer: string, sent: string): string[] {
  const have = numbers(sent);
  const bad = numbers(answer).filter((x) =>
    !(Number.isInteger(x) && (x <= 12 || x === 100 || (x >= 1900 && x <= 2100)))
    && !have.some((h) => Math.abs(x - h) <= Math.max(0.006, x * 0.006)));
  return [...new Set(bad.map(String))];
}
