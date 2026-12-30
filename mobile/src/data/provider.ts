import aapl from './AAPL.json';
import type { Company } from './types';

/** The one place company figures come from. A live server replaces this object in stage 2. */
export type CompanyProvider = {
  /** true when the figures were saved into the app and not fetched now */
  savedCopy: boolean;
  get(ticker: string): Promise<Company | null>;
};

const saved: Record<string, Company> = { AAPL: aapl as Company };

export const companyProvider: CompanyProvider = {
  savedCopy: true,
  async get(ticker) {
    return saved[ticker] ?? null;
  },
};
