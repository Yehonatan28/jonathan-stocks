/** A hand-kept portfolio. Every price is one the user typed: the app has no price feed. */
export type Holding = { ticker: string; qty: number; avg: number; price: number };
export type Portfolio = { cash: number | null; realized: number; holdings: Holding[] };

export const EMPTY: Portfolio = { cash: null, realized: 0, holdings: [] };
export const PAPER: Portfolio = { cash: 10000, realized: 0, holdings: [] };

export type Trade = { side: 'buy' | 'sell'; ticker: string; qty: number; price: number };

/** Returns the portfolio after the trade, or the reason it cannot happen. Cost is the average cost. */
export function trade(p: Portfolio, t: Trade): Portfolio | string {
  const ticker = t.ticker.trim().toUpperCase();
  if (!/^[A-Z][A-Z.\-]{0,5}$/.test(ticker)) return 'כתוב סימול, למשל AAPL.';
  if (!(t.qty > 0) || !(t.price > 0)) return 'כמות ומחיר צריכים להיות מספרים חיוביים.';
  const held = p.holdings.find((h) => h.ticker === ticker);
  const rest = p.holdings.filter((h) => h.ticker !== ticker);
  const amount = t.qty * t.price;
  if (t.side === 'buy') {
    if (p.cash != null && amount > p.cash + 1e-9) return 'אין מספיק מזומן בתיק הדמה.';
    const qty = (held?.qty ?? 0) + t.qty;
    const avg = ((held?.qty ?? 0) * (held?.avg ?? 0) + amount) / qty;
    return { ...p, cash: p.cash == null ? null : p.cash - amount, holdings: [...rest, { ticker, qty, avg, price: t.price }] };
  }
  if (!held || t.qty > held.qty + 1e-9) return 'אין מספיק מניות למכירה.';
  const qty = held.qty - t.qty;
  return {
    cash: p.cash == null ? null : p.cash + amount,
    realized: p.realized + (t.price - held.avg) * t.qty,
    holdings: qty > 1e-9 ? [...rest, { ...held, qty, price: t.price }] : rest,
  };
}

export function totals(p: Portfolio) {
  const value = p.holdings.reduce((s, h) => s + h.qty * h.price, 0);
  const cost = p.holdings.reduce((s, h) => s + h.qty * h.avg, 0);
  return { value, cost, open: value - cost, openPct: cost > 0 ? (value - cost) / cost : null, total: value + (p.cash ?? 0) };
}
