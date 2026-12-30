import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { useStored } from '../data/store';
import { group, ltr, percent, usd } from '../logic/format';
import { EMPTY, PAPER, totals, trade, type Portfolio } from '../logic/portfolio';
import { useColors } from '../theme';
import { Press } from './Press';
import { T } from './T';
import { Button, Card, Chip, inputStyle, NumberField, Row, toNumber } from './ui';

const signed = (x: number) => ltr(`${x >= 0 ? '+' : '-'}$${group(Math.abs(x), 2)}`);

/** The user's own record, or a practice account with invented money. */
export function PortfolioView({ paper }: { paper: boolean }) {
  const c = useColors();
  const start = paper ? PAPER : EMPTY;
  const [p, save] = useStored<Portfolio>(paper ? 'paper' : 'portfolio', start);
  const [form, setForm] = useState({ ticker: '', qty: '', price: '' });
  const [error, setError] = useState('');
  const [undo, setUndo] = useState<Portfolio | null>(null);
  const t = totals(p);

  const act = (side: 'buy' | 'sell') => {
    const next = trade(p, { side, ticker: form.ticker, qty: toNumber(form.qty), price: toNumber(form.price) });
    if (typeof next === 'string') return setError(next);
    setError('');
    setUndo(p);
    save(next);
    setForm({ ticker: '', qty: '', price: '' });
  };

  return (
    <View style={{ gap: 12 }}>
      <Card style={{ gap: 6, backgroundColor: '#1c6353' }}>
        <T size={13} color="#ffffffb3">{paper ? 'שווי תיק הדמה (כסף לא אמיתי)' : 'שווי התיק'}</T>
        <T size={34} weight="head" color="#fff" testID="total">{usd(t.total)}</T>
        <T size={14} color="#fff">
          רווח פתוח: {signed(t.open)}{t.openPct == null ? '' : ` (${percent(t.openPct)})`} · ממומש: {signed(p.realized)}
        </T>
        {paper && <T size={14} color="#fff">מזומן: {usd(p.cash)}</T>}
      </Card>

      {p.holdings.length > 0 && (
        <Card style={{ paddingVertical: 4 }}>
          {[...p.holdings].sort((a, b) => b.qty * b.price - a.qty * a.price).map((h, i) => (
            <Press key={h.ticker} onPress={() => setForm({ ticker: h.ticker, qty: '', price: String(h.price) })}
              accessibilityLabel={`${h.ticker}, עסקה נוספת`} style={{ paddingVertical: 10, gap: 4, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
              <Row label={`${ltr(h.ticker)} · ${ltr(group(h.qty, h.qty % 1 ? 2 : 0))} מניות`} value={usd(h.qty * h.price)} />
              <T size={12.5} color={c.mut}>
                עלות ממוצעת {usd(h.avg)} · מחיר אחרון שהזנת {usd(h.price)} · {signed((h.price - h.avg) * h.qty)}
              </T>
              {/* share of the holdings */}
              <View style={{ height: 6, borderRadius: 3, backgroundColor: c.soft }}>
                <View style={{ height: 6, borderRadius: 3, width: `${t.value ? ((h.qty * h.price) / t.value) * 100 : 0}%`, backgroundColor: c.mid }} />
              </View>
            </Press>
          ))}
        </Card>
      )}

      <Card style={{ gap: 10 }}>
        <T weight="bold">{p.holdings.length ? 'עוד עסקה' : 'העסקה הראשונה'}</T>
        <TextInput value={form.ticker} onChangeText={(v) => setForm({ ...form, ticker: v })} placeholder="סימול, למשל AAPL" placeholderTextColor={c.mut}
          autoCapitalize="characters" autoCorrect={false} accessibilityLabel="סימול" style={inputStyle(c)} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <NumberField label="כמות" value={form.qty} onChange={(v) => setForm({ ...form, qty: v })} />
          <NumberField label="מחיר למניה ($)" value={form.price} onChange={(v) => setForm({ ...form, price: v })} />
        </View>
        {error ? <T size={14} color="#c0392b" accessibilityLiveRegion="assertive">{error}</T> : null}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Button label="רשום קנייה" onPress={() => act('buy')} /></View>
          <View style={{ flex: 1 }}><Button label="רשום מכירה" ghost onPress={() => act('sell')} /></View>
        </View>
        {undo ? <Chip label="ביטול הפעולה האחרונה" onPress={() => { save(undo); setUndo(null); }} /> : null}
        <T size={12.5} color={c.mut}>
          {paper ? 'תרגול בלבד, עם 10,000 דולר לא אמיתיים. ' : 'רישום אישי, נשמר רק בטלפון. '}
          אין באפליקציה מחירי שוק: השווי מחושב לפי המחיר האחרון שהזנת. בלי עמלות ומס.
        </T>
      </Card>
    </View>
  );
}
