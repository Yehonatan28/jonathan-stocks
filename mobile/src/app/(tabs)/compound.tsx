import { useState } from 'react';
import { View } from 'react-native';

import { T } from '../../components/T';
import { BackHeader, Card, NumberField, Row, Screen, Section, toNumber } from '../../components/ui';
import { compound } from '../../logic/compound';
import { group, ltr } from '../../logic/format';
import { useColors } from '../../theme';

const money = (x: number) => ltr(`$${group(x, 0)}`);

export default function Compound() {
  const c = useColors();
  const [f, setF] = useState({ start: '1000', monthly: '200', rate: '6', years: '20' });
  const out = compound(toNumber(f.start), toNumber(f.monthly), toNumber(f.rate), toNumber(f.years));
  const field = (key: keyof typeof f, label: string) => <NumberField label={label} value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} />;
  const step = out ? Math.max(1, Math.ceil(out.byYear.length / 10)) : 1;
  const bars = out?.byYear.filter((y, i) => (i + 1) % step === 0 || i === out.byYear.length - 1) ?? [];
  const max = bars.length ? Math.max(...bars.map((b) => Math.max(b.value, b.paid))) : 0;

  return (
    <Screen>
      <BackHeader to="/tools" label="לכלים" />
      <Section eyebrow="Compound interest" title="ריבית דריבית">
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {field('start', 'סכום התחלתי ($)')}
            {field('monthly', 'הפקדה חודשית ($)')}
            {field('rate', 'תשואה שנתית מונחת (%)')}
            {field('years', 'שנים')}
          </View>
          {out ? (
            <>
              <View style={{ borderRadius: 14, padding: 14, gap: 4, backgroundColor: c.mint }}>
                <T size={13} color={c.mut}>בסוף התקופה</T>
                <T size={32} weight="head" testID="future">{money(out.value)}</T>
                <Row label="מזה הפקדת" value={money(out.paid)} />
                <Row label="מזה צמיחה" value={money(out.gain)} />
              </View>
              {/* time runs left to right */}
              <View style={{ direction: 'ltr', flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 6 }}>
                {bars.map((b) => (
                  <View key={b.year} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
                    <View style={{ width: '100%', height: max ? (b.value / max) * 100 : 0, borderRadius: 4, backgroundColor: c.sage, justifyContent: 'flex-end', overflow: 'hidden' }}>
                      <View style={{ height: b.value ? `${Math.min(100, (b.paid / b.value) * 100)}%` : '0%', backgroundColor: c.act }} />
                    </View>
                    <T size={10} color={c.mut}>{b.year}</T>
                  </View>
                ))}
              </View>
              <T size={12.5} color={c.mut}>בכהה: מה שהפקדת. בבהיר: הצמיחה.</T>
            </>
          ) : (
            <T size={14} color={c.mut}>מלא מספרים. שנים בין 1 ל-60, תשואה בין 50%- ל-50%.</T>
          )}
          <T size={13} color={c.mut}>הנחה לחישוב, לא הבטחה: בשוק התשואה משתנה ויכולה להיות שלילית. לא כולל מס, עמלות ואינפלציה.</T>
        </Card>
      </Section>
    </Screen>
  );
}
