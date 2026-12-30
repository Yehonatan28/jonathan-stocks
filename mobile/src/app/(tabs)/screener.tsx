import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Press } from '../../components/Press';
import { T } from '../../components/T';
import { BackHeader, Card, Chip, Screen, Section } from '../../components/ui';
import { DIRECTORY } from '../../data/directory';
import { SAVED } from '../../data/saved';
import type { Metrics } from '../../data/types';
import { billions, ltr, percent } from '../../logic/format';
import { useColors } from '../../theme';

const FIELDS: { key: keyof Metrics; label: string; show: (v: number | null) => string }[] = [
  { key: 'revenue', label: 'הכנסות', show: billions },
  { key: 'net_income', label: 'רווח נקי', show: billions },
  { key: 'gross_margin', label: 'רווחיות גולמית', show: percent },
  { key: 'operating_margin', label: 'רווחיות תפעולית', show: percent },
  { key: 'fcf', label: 'תזרים חופשי', show: billions },
  { key: 'roe', label: 'תשואה להון', show: percent },
];

export default function Screener() {
  const c = useColors();
  const [field, setField] = useState(FIELDS[0]);
  const [down, setDown] = useState(true);
  const rows = DIRECTORY.map((d) => ({ d, v: SAVED[d.ticker].current.metrics[field.key], year: SAVED[d.ticker].current.fiscal_year }))
    // a company without the figure goes last in either direction, and is never read as zero
    .sort((a, b) => (a.v == null ? 1 : b.v == null ? -1 : down ? b.v - a.v : a.v - b.v));

  return (
    <Screen>
      <BackHeader to="/tools" label="לכלים" />
      <Section eyebrow="Sort" title="מיון 20 החברות">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {FIELDS.map((f) => <Chip key={f.key} label={f.label} on={f.key === field.key} onPress={() => setField(f)} />)}
        </ScrollView>
        <Chip label={down ? 'מהגבוה לנמוך' : 'מהנמוך לגבוה'} onPress={() => setDown(!down)} />
        <Card style={{ paddingVertical: 2 }}>
          {rows.map(({ d, v, year }, i) => (
            <Press key={d.ticker} onPress={() => router.navigate(`/company?t=${d.ticker}`)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 58, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
              <View style={{ flex: 1 }}>
                <T weight="bold">{d.name}</T>
                <T size={12.5} color={c.mut}>{ltr(d.ticker)} · {d.sector} · {ltr(String(year))}</T>
              </View>
              <T size={16} weight="head" color={v == null ? c.mut : c.ink}>{field.show(v)}</T>
            </Press>
          ))}
        </Card>
        <T size={13} color={c.mut}>מקור: דוחות שנתיים ל-SEC. זה סדר לפי מספר אחד, לא דירוג של מניות. ענפים שונים נראים שונה, וחלק מהמספרים לא מתאימים לבנקים.</T>
      </Section>
    </Screen>
  );
}
