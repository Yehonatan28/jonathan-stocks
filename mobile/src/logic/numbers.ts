import content from '../../content/concepts.he.json';
import { directoryEntry } from '../data/directory';
import type { Company, Metrics } from '../data/types';
import { billions, billionsShort, growth, num, percent, points, usd, ltr, NO_DATA } from './format';

export const ORDER = ['revenue', 'gross', 'operating', 'net', 'eps', 'pe', 'fcf', 'current', 'netcash', 'roe'] as const;
export type MetricId = (typeof ORDER)[number];
export const isMetric = (id: string): id is MetricId => (ORDER as readonly string[]).includes(id);

export type Text = { he: string; en: string; s: string; group?: number; x?: string; d?: string; h?: string };
export type CalcRow = { label: string; value: string };
export type Item = {
  id: MetricId;
  /** why this number is not shown for this company */
  why?: string;
  group: number;
  text: Text;
  value: string;
  change: string;
  calc: CalcRow[];
  years: { year: number; value: number | null; label: string }[];
};

type Notes = Record<string, Partial<Text>>;
type CompanyContent = {
  displayName: string;
  periodEnd: string;
  notes: Notes;
  revenueBreakdown: { source: string; periodEnd: string; rows: (string | number)[][] };
};

/** Hand-written text for one company, only while it is about the same fiscal year as the figures. */
export function companyContent(c: Company): CompanyContent | undefined {
  const own = (content.companies as unknown as Record<string, CompanyContent>)[c.ticker];
  return own && own.periodEnd === c.current.period_end ? own : undefined;
}

export const displayName = (c: Company) => companyContent(c)?.displayName ?? directoryEntry(c.ticker)?.name ?? c.name;

export function buildItems(c: Company): Item[] {
  const a = c.current.values;
  const m = c.current.metrics;
  const own = companyContent(c);
  const prior = c.prior;
  const py = prior ? prior.fiscal_year : c.current.fiscal_year - 1;
  const pm: Partial<Metrics> = prior?.metrics ?? {};

  const years = (key: keyof Metrics, label: (x: number | null) => string) =>
    [c.current, prior].flatMap((y) => (y ? [{ year: y.fiscal_year, value: y.metrics[key], label: label(y.metrics[key]) }] : []));
  const row = (label: string, value: string): CalcRow => ({ label, value });
  const ratio = (x: number | null) => num(x, 2);
  const shares = a.shares_diluted == null ? NO_DATA : `${num(a.shares_diluted / 1e9, 2)} מיליארד`;

  const breakdown = own?.revenueBreakdown.rows.map(([l, v]) => row(String(l), billions(Number(v)))) ?? [];

  const spec: Record<MetricId, Omit<Item, 'id' | 'group' | 'text'>> = {
    revenue: {
      value: billions(m.revenue), change: growth(m.revenue, pm.revenue, py), years: years('revenue', billionsShort),
      calc: [...breakdown, row('סך ההכנסות', billions(m.revenue))],
    },
    gross: {
      value: percent(m.gross_margin), change: points(m.gross_margin, pm.gross_margin), years: years('gross_margin', percent),
      calc: [row('הכנסות', billions(a.revenue)), row('פחות [[cogs|עלות המכר]]', billions(a.cost_of_revenue)),
        row('רווח גולמי', billions(a.gross_profit)), row('חלקי ההכנסות', percent(m.gross_margin))],
    },
    operating: {
      value: percent(m.operating_margin), change: points(m.operating_margin, pm.operating_margin), years: years('operating_margin', percent),
      calc: [row('רווח גולמי', billions(a.gross_profit)), row('פחות [[rnd|מחקר ופיתוח]]', billions(a.rnd)),
        row('פחות [[sga|מכירה, הנהלה וכלליות]]', billions(a.sga)), row('רווח תפעולי', billions(a.operating_income)),
        row('חלקי ההכנסות', percent(m.operating_margin))],
    },
    net: {
      value: billions(m.net_income), change: growth(m.net_income, pm.net_income, py), years: years('net_income', billionsShort),
      calc: [row('רווח תפעולי', billions(a.operating_income)), row('ועוד [[other|הכנסות אחרות, נטו]]', billions(a.other_income)),
        row('פחות [[tax|מס]]', billions(a.income_tax)), row('רווח נקי', billions(a.net_income))],
    },
    eps: {
      value: usd(m.eps), change: growth(m.eps, pm.eps, py), years: years('eps', usd),
      calc: [row('רווח נקי', billions(a.net_income)), row('חלקי מספר המניות [[diluted|המדולל]]', shares), row('רווח למניה', usd(m.eps))],
    },
    pe: { value: 'תלוי במחיר', change: 'הזז ובדוק', years: [], calc: [] },
    fcf: {
      value: billions(m.fcf), change: growth(m.fcf, pm.fcf, py), years: years('fcf', billionsShort),
      calc: [row('[[opcf|מזומן מפעילות שוטפת]]', billions(a.cfo)), row('פחות [[capex|השקעה בציוד ובמבנים]]', billions(a.capex)),
        row('תזרים חופשי', billions(m.fcf))],
    },
    current: {
      value: num(m.current_ratio, 2),
      change: m.current_ratio == null || pm.current_ratio == null ? 'אין נתון להשוואה'
        : `${m.current_ratio > pm.current_ratio ? '▲' : m.current_ratio < pm.current_ratio ? '▼' : '='} מ-${num(pm.current_ratio, 2)} ב-${ltr(String(py))}`,
      years: years('current_ratio', ratio),
      calc: [row('[[currentAssets|נכסים שוטפים]]', billions(a.current_assets)),
        row('חלקי [[currentLiabilities|התחייבויות שוטפות]]', billions(a.current_liabilities)), row('יחס שוטף', num(m.current_ratio, 2))],
    },
    netcash: {
      value: billions(m.net_cash), change: growth(m.net_cash, pm.net_cash, py), years: years('net_cash', billionsShort),
      calc: [row('מזומן ו[[securities|ניירות ערך]]', billions(m.liquid)), row('פחות [[debt|חוב פיננסי]]', billions(a.debt)),
        row('מזומן נטו', billions(m.net_cash))],
    },
    roe: {
      value: percent(m.roe), change: 'על ההון הממוצע', years: [],
      calc: [row('רווח נקי', billions(a.net_income)), row('חלקי [[equity|הון עצמי]] ממוצע', billions(m.avg_equity)),
        row('תשואה להון', percent(m.roe))],
    },
  };

  const concepts = content.concepts as unknown as Record<MetricId, Text>;
  return ORDER.map((id) => {
    const base = {
      id,
      group: concepts[id].group!,
      text: { ...concepts[id], ...(own?.notes[id] ?? {}) },
      ...spec[id],
    };
    const why = c.kind ? NOT_SUITED[c.kind][id] : undefined;
    return why ? { ...base, value: 'לא מתאים', change: 'לעסק מהסוג הזה', calc: [], years: [], why } : base;
  });
}

const MONEY = {
  gross: 'אצל בנק או מבטח אין "עלות ייצור": חומר הגלם הוא כסף. רווחיות גולמית כאן הייתה מטעה.',
  operating: 'הדוח של עסק פיננסי בנוי אחרת, ואין בו שורת רווח תפעולי שאפשר להשוות לחברות אחרות.',
  fcf: 'אצל בנק או מבטח, תנועות המזומן הן העסק עצמו (פיקדונות, הלוואות, פוליסות), ולכן "תזרים חופשי" לא מתאר את מה שנשאר.',
  current: 'בנקים ומבטחים לא מפרידים בדוח בין נכסים שוטפים לאחרים. בוחנים אותם לפי הלימות הון.',
  netcash: 'חוב הוא חלק מהעסק השוטף של בנק או מבטח, ולכן "מזומן פחות חוב" לא אומר כאן כלום.',
};
const NOT_SUITED: Record<'bank' | 'insurance' | 'property', Partial<Record<MetricId, string>>> = {
  bank: MONEY,
  insurance: MONEY,
  property: {
    gross: 'בחברת נדל"ן מניב מודדים את ההכנסה מהנכסים אחרי הוצאות אחזקה, ולא רווח גולמי.',
    operating: 'שינויים בשווי הנכסים ופחת מעוותים את הרווח התפעולי של חברת נדל"ן.',
    fcf: 'חברת נדל"ן קונה ומוכרת נכסים כל הזמן, ולכן תזרים חופשי רגיל לא מתאר אותה. מקובל לבחון FFO.',
    current: 'היחס השוטף לא מתאר את הנזילות של חברת נדל"ן, שממחזרת חוב ארוך.',
    netcash: 'חוב גדול הוא חלק רגיל מנדל"ן מניב. בוחנים מינוף ביחס לשווי הנכסים.',
  },
};

export type FlowRow = { label: string; share: number; offset: number; kind: 'in' | 'cut' | 'left'; metric: MetricId };

/** "Out of every 100 dollars": null when a part is missing or negative, so no chart is drawn. */
export function buildFlow(c: Company): FlowRow[] | null {
  const a = c.current.values;
  const { revenue, cost_of_revenue, rnd, sga, income_tax, other_income, net_income } = a;
  if (c.kind || !revenue || revenue <= 0) return null;
  if (income_tax == null || other_income == null || net_income == null) {
    if (a.operating_income == null || net_income == null) return null;
  }
  let parts: [string, number, FlowRow['kind'], MetricId][];
  if (cost_of_revenue != null && rnd != null && sga != null && income_tax != null && other_income != null && net_income != null) {
    parts = [
      ['ייצור ואספקה', cost_of_revenue, 'cut', 'gross'],
      ['מחקר ופיתוח', rnd, 'cut', 'operating'],
      ['מכירה והנהלה', sga, 'cut', 'operating'],
      ['מס, בניכוי הכנסות אחרות', income_tax - other_income, 'cut', 'net'],
      ['נשארו כרווח', net_income, 'left', 'net'],
    ];
  } else {
    // fewer lines in the filing: the same hundred dollars in coarser slices
    const { operating_income: op, gross_profit: gp } = a;
    if (op == null || net_income == null) return null;
    parts = [
      ...(gp != null
        ? ([['עלות המכר', revenue - gp, 'cut', 'gross'], ['הוצאות תפעול', gp - op, 'cut', 'operating']] as typeof parts)
        : ([['עלויות והוצאות', revenue - op, 'cut', 'operating']] as typeof parts)),
      ['מס, ריבית ושאר', op - net_income, 'cut', 'net'],
      ['נשארו כרווח', net_income, 'left', 'net'],
    ];
  }
  if (parts.some(([, v]) => v < 0)) return null;
  // the parts must add up to what came in; otherwise the filing has a line this chart does not show
  if (Math.abs(parts.reduce((s, p) => s + p[1], 0) - revenue) > revenue * 0.005) return null;
  let at = 0;
  const rows: FlowRow[] = [{ label: 'נכנסו', share: 100, offset: 0, kind: 'in', metric: 'revenue' }];
  for (const [label, v, kind, metric] of parts) {
    const share = (v / revenue) * 100;
    rows.push({ label, share, offset: at, kind, metric });
    at += share;
  }
  return rows;
}

/** More than 15 months after the year ended, a newer annual report has most likely been filed. */
export function isStale(periodEnd: string, today: Date): boolean {
  const end = new Date(periodEnd + 'T00:00:00Z');
  end.setUTCMonth(end.getUTCMonth() + 15);
  return today > end;
}
