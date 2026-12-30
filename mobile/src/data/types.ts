/** The answer of GET /api/mobile/company/<ticker> (mobile_api.py on the server). */
export type Values = Record<
  | 'revenue' | 'cost_of_revenue' | 'gross_profit' | 'rnd' | 'sga' | 'operating_income' | 'other_income'
  | 'income_tax' | 'net_income' | 'eps_diluted' | 'shares_diluted' | 'cfo' | 'capex' | 'current_assets'
  | 'current_liabilities' | 'cash' | 'st_securities' | 'lt_securities' | 'debt' | 'equity',
  number | null
>;
export type Metrics = Record<
  | 'revenue' | 'gross_margin' | 'operating_margin' | 'net_income' | 'eps' | 'fcf' | 'current_ratio'
  | 'liquid' | 'net_cash' | 'avg_equity' | 'roe',
  number | null
>;
export type Year = { fiscal_year: number; period_end: string; values: Values; metrics: Metrics };
export type Company = {
  ticker: string;
  name: string;
  /** set for businesses where some of the ten numbers would mislead */
  kind?: 'bank' | 'insurance' | 'property' | null;
  current: Year;
  prior: Year | null;
  filing: { form: string; filed: string; url: string } | null;
  source: string;
  /** the day the figures were downloaded */
  retrieved: string;
};
