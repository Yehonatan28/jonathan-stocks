import { Platform } from 'react-native';

import { aiTurns, unverified, type Turn } from '../logic/aiPrompt';
import { isAdviceQuestion, localAnswer, REFUSAL, type Reply } from '../logic/guide';
import { API_URL } from './config';

export type Answer = Reply & { by: 'claude' | 'ai' | 'local'; note?: string };
export type Engine = 'claude' | 'server' | 'local';
export type AskOptions = { history?: Turn[]; signal?: AbortSignal; onText?: (text: string) => void };

type Sample = (turns: Turn[], options: { cache: false; signal?: AbortSignal; onText?: (u: { text: string }) => void }) => Promise<{ text: string; truncated: boolean }>;

/** Claude, offered to the web preview when it is opened inside claude.ai. Absent on a phone app. */
let claudeSample: Promise<Sample | null> | undefined;
function claude(): Promise<Sample | null> {
  const host = Platform.OS === 'web' ? (globalThis as { claude?: { use(name: string): Promise<Sample | null> } }).claude : undefined;
  claudeSample ??= host ? host.use('sample').catch(() => null) : Promise.resolve(null);
  return claudeSample;
}

export const engine = async (): Promise<Engine> => ((await claude()) ? 'claude' : API_URL ? 'server' : 'local');

const WHY: Record<string, string> = {
  not_granted: 'לא אושר שימוש ב-AI',
  rate_limited: 'הגעת למגבלת השימוש כרגע',
  cancelled: 'עצרת את התשובה',
};

const flag = (bad: string[]) => (bad.length ? `מספרים שלא אומתו מול הנתונים: ${bad.join(', ')}` : undefined);

async function fromClaude(sample: Sample, question: string, { history = [], signal, onText }: AskOptions): Promise<Answer> {
  const { turns, context, sources } = aiTurns(question, history);
  try {
    const r = await sample(turns, { cache: false, signal, onText: (u) => onText?.(u.text) });
    const note = [r.truncated ? 'התשובה נקטעה.' : '', flag(unverified(r.text, `${context}\n${question}`)) ?? ''].filter(Boolean).join(' ');
    return { by: 'claude', text: r.text, sources, note: note || undefined };
  } catch (e) {
    const { code, text } = e as { code?: string; text?: string };
    if (text) return { by: 'claude', text, sources, note: `${WHY[code ?? ''] ?? 'החיבור נקטע'}. התשובה חלקית.` };
    return { ...localAnswer(question), by: 'local', note: `${WHY[code ?? ''] ?? 'ה-AI לא זמין'}, אז עניתי מהמילון ומהדוחות.` };
  }
}

/** Claude in the preview, the server's AI in the app; otherwise, or when they fail, the data on the device. */
export async function ask(question: string, options: AskOptions = {}): Promise<Answer> {
  // a request for advice never leaves the phone
  if (isAdviceQuestion(question)) return { ...REFUSAL, by: 'local' };
  const sample = await claude();
  if (sample) return fromClaude(sample, question, options);
  if (!API_URL) return { ...localAnswer(question), by: 'local' };
  try {
    // a sleeping free server takes about a minute to wake
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 90000);
    options.signal?.addEventListener('abort', () => timeout.abort());
    const r = await fetch(`${API_URL}/api/mobile/assistant`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }), signal: timeout.signal,
    }).finally(() => clearTimeout(timer));
    const body = await r.json();
    if (!r.ok) throw new Error(body?.error ?? `server ${r.status}`);
    return { by: 'ai', text: String(body.answer), sources: body.sources ?? [], note: flag(body.unverified ?? []) };
  } catch (e) {
    return { ...localAnswer(question), by: 'local', note: `ה-AI לא זמין (${e instanceof Error ? e.message : 'שגיאת רשת'}), אז עניתי מהמילון ומהדוחות.` };
  }
}
