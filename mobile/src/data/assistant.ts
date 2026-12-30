import { isAdviceQuestion, localAnswer, REFUSAL, type Reply } from '../logic/guide';
import { API_URL } from './config';

export type Answer = Reply & { by: 'ai' | 'local'; note?: string };

/** The server's AI when there is one; otherwise, or when it fails, the glossary and filings on the device. */
export async function ask(question: string): Promise<Answer> {
  // a request for advice never leaves the phone
  if (isAdviceQuestion(question)) return { ...REFUSAL, by: 'local' };
  if (!API_URL) return { ...localAnswer(question), by: 'local' };
  try {
    const r = await fetch(`${API_URL}/api/mobile/assistant`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }),
    });
    const body = await r.json();
    if (!r.ok) throw new Error(body?.error ?? `server ${r.status}`);
    return {
      by: 'ai', text: String(body.answer), sources: body.sources ?? [],
      note: body.unverified?.length ? `מספרים שלא אומתו מול המקור: ${body.unverified.join(', ')}` : undefined,
    };
  } catch (e) {
    return { ...localAnswer(question), by: 'local', note: `ה-AI לא זמין (${e instanceof Error ? e.message : 'שגיאת רשת'}), אז עניתי מהמילון ומהדוחות.` };
  }
}
