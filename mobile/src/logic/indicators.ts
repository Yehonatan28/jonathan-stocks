/** The same definitions as quant/indicators.py on the website, checked against it in the tests. */
export function sma(x: number[], n: number): (number | null)[] {
  let sum = 0;
  return x.map((v, i) => {
    sum += v;
    if (i >= n) sum -= x[i - n];
    return i >= n - 1 ? sum / n : null;
  });
}

/** Wilder's RSI: the first average is a plain mean of n changes, then each day weighs 1/n. */
export function rsi(close: number[], n = 14): (number | null)[] {
  const out: (number | null)[] = close.map(() => null);
  if (close.length <= n) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i < close.length; i++) {
    const d = close[i] - close[i - 1];
    const up = Math.max(d, 0);
    const down = Math.max(-d, 0);
    if (i <= n) {
      gain += up / n;
      loss += down / n;
    } else {
      gain += (up - gain) / n;
      loss += (down - loss) / n;
    }
    if (i >= n) out[i] = loss === 0 ? (gain > 0 ? 100 : 50) : 100 - 100 / (1 + gain / loss);
  }
  return out;
}

/** An invented price path for the lesson. Not any real share. */
export const LESSON_PRICES = Array.from({ length: 90 }, (_, i) =>
  Math.round((100 + i * 0.22 + 7 * Math.sin(i / 7) + 3 * Math.sin(i / 2.3)) * 100) / 100);

export type Candle = { open: number; high: number; low: number; close: number; volume: number };

/** Daily candles built from the invented path. */
export const LESSON_CANDLES: Candle[] = LESSON_PRICES.map((close, i) => {
  const open = i ? LESSON_PRICES[i - 1] : close - 0.6;
  const wick = (k: number) => Math.round((0.4 + Math.abs(Math.sin(i * k)) * 1.8) * 100) / 100;
  return {
    open, close,
    high: Math.round((Math.max(open, close) + wick(1.7)) * 100) / 100,
    low: Math.round((Math.min(open, close) - wick(2.9)) * 100) / 100,
    volume: Math.round(800 + Math.abs(close - open) * 420 + Math.abs(Math.sin(i * 3.1)) * 300),
  };
});
