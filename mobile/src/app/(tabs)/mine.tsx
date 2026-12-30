import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { PortfolioView } from '../../components/PortfolioView';
import { Press } from '../../components/Press';
import { T } from '../../components/T';
import { Button, Card, Chip, Icon, ICONS, Screen, Section } from '../../components/ui';
import { directoryEntry } from '../../data/directory';
import { SAVED } from '../../data/saved';
import { useStored } from '../../data/store';
import { hebrewDate, ltr } from '../../logic/format';
import { useColors } from '../../theme';

const VIEWS = [['portfolio', 'התיק שלי'], ['watch', 'במעקב'], ['paper', 'תיק דמה']] as const;

export default function Mine() {
  const c = useColors();
  const { view = 'portfolio' } = useLocalSearchParams<{ view?: string }>();
  return (
    <Screen>
      <Section eyebrow="My money" title="ההון שלי">
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {VIEWS.map(([id, label]) => <Chip key={id} label={label} on={view === id} onPress={() => router.setParams({ view: id })} />)}
        </View>
        {view === 'watch' ? <Watchlist /> : <PortfolioView key={view} paper={view === 'paper'} />}
      </Section>
      <Card style={{ gap: 8 }}>
        <T size={14} color={c.mut}>האפליקציה מסבירה ולא מביעה דעה: אין בה המלצות, ציונים או מחירי יעד. מה שאתה שומר נשאר בטלפון הזה.</T>
      </Card>
    </Screen>
  );
}

function Watchlist() {
  const c = useColors();
  const [watch, setWatch] = useStored<string[]>('watch', ['AAPL', 'MSFT', 'KO']);
  const [removed, setRemoved] = useState<string[] | null>(null);
  return (
    <View style={{ gap: 12 }}>
      <Card style={{ paddingVertical: 2 }}>
        {watch.map((t, i) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
            <Press onPress={() => router.navigate(`/company?t=${t}`)} style={{ flex: 1, minHeight: 64, justifyContent: 'center' }}>
              <T weight="bold">{directoryEntry(t)?.name ?? t}</T>
              <T size={12.5} color={c.mut}>
                {ltr(t)}{SAVED[t]?.filing ? ` · דוח שנתי אחרון הוגש ב-${hebrewDate(SAVED[t].filing!.filed)}` : ''}
              </T>
            </Press>
            <Press onPress={() => { setRemoved(watch); setWatch(watch.filter((x) => x !== t)); }} accessibilityLabel={`הסר את ${t}`}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <T size={18} color={c.mut} center>✕</T>
            </Press>
          </View>
        ))}
        {!watch.length && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 16 }}>
            <Icon d={ICONS.star} color={c.mut} />
            <T color={c.mut} style={{ flex: 1 }}>הרשימה ריקה. פתח חברה ולחץ על הכוכב.</T>
          </View>
        )}
      </Card>
      {removed ? <Button label="ביטול ההסרה" ghost onPress={() => { setWatch(removed); setRemoved(null); }} /> : null}
    </View>
  );
}
