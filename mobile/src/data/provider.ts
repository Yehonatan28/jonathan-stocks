import { API_URL } from './config';
import { SAVED } from './saved';
import type { Company } from './types';

/** The one place company figures come from. */
export type CompanyProvider = {
  /** true when the figures were saved into the app and not fetched now */
  savedCopy: boolean;
  get(ticker: string): Promise<Company | null>;
};

export const companyProvider: CompanyProvider = {
  savedCopy: true,
  async get(ticker) {
    if (SAVED[ticker]) return SAVED[ticker];
    if (!API_URL) return null;
    const r = await fetch(`${API_URL}/api/mobile/company/${encodeURIComponent(ticker)}`);
    if (r.status === 404 || r.status === 400) return null;
    if (!r.ok) throw new Error(`server ${r.status}`);
    return (await r.json()) as Company;
  },
};
