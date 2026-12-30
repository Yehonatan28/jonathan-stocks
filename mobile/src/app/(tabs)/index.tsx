import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { Press } from '../../components/Press';
import { Loading, Message } from '../../components/ScreenState';
import { T } from '../../components/T';
import { Card, Hero, Icon, ICONS, Screen, Section, Tag } from '../../components/ui';
import { directoryEntry } from '../../data/directory';
import { marketProvider, type Market } from '../../data/market';
import { SAVED } from '../../data/saved';
import { useStored } from '../../data/store';
import { billions, hebrewDate, ltr } from '../../logic/format';
import { useColors } from '../../theme';

const ACTIONS = [
  { label: 'חברה', icon: ICONS.company, go: () => router.navigate('/company') },
  { label: 'השוואה', icon: ICONS.compare, go: () => router.navigate('/compare') },
  { label: 'תיק דמה', icon: ICONS.wallet, go: () => router.navigate('/mine?view=paper') },
  { label: 'כלים', icon: ICONS.tools, go: () => router.navigate('/tools') },
];

export default function Today() {
  const [market, setMarket] = useState<Market | 'error' | null>(null);
  const [watch] = useStored<string[]>('watch', ['AAPL', 'MSFT', 'KO']);
  const load = () => { setMarket(null); marketProvider.get().then(setMarket, () => setMarket('error')); };
  useEffect(load, []);
  const c = useColors();

  const hero = (
    <Hero>
      <T size={13} color="#ffffffb3">בין המספרים · Between the numbers</T>
      <T size={30} weight="head" color="#fff" accessibilityRole="header">כל מספר, עם הסבר.</T>
      <Press onPress={() => router.navigate('/company')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, borderRadius: 12, paddingHorizontal: 14, backgroundColor: '#ffffff1f' }}>
        <Icon d={ICONS.search} color="#fff" />
        <T color="#ffffffcc">חפש חברה: אפל, MSFT…</T>
      </Press>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {ACTIONS.map((a) => (
          <Press key={a.label} onPress={a.go} testID={`action-${a.label}`}
            style={{ flex: 1, minHeight: 72, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#ffffff1f' }}>
            <Icon d={a.icon} color="#fff" />
            <T size={13} weight="semi" color="#fff">{a.label}</T>
          </Press>
        ))}
      </View>
    </Hero>
  );

  return (
    <Screen hero={hero}>
      <Section eyebrow="Watchlist" title="החברות שלי">
        {watch.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 2 }}>
            {watch.map((t) => (
              <Press key={t} onPress={() => router.navigate(`/company?t=${t}`)}>
                <Card style={{ width: 168, gap: 2 }}>
                  <T size={17} weight="head">{ltr(t)}</T>
                  <T size={13} color={c.mut} numberOfLines={1}>{directoryEntry(t)?.name ?? t}</T>
                  <T size={11.5} color={c.mut} style={{ marginTop: 10 }}>הכנסות שנתיות</T>
                  <T size={15} weight="semi">{billions(SAVED[t]?.current.metrics.revenue)}</T>
                </Card>
              </Press>
            ))}
          </ScrollView>
        ) : (
          <Card><T color={c.mut}>עוד אין כאן חברות. פתח חברה ולחץ על הכוכב.</T></Card>
        )}
      </Section>

      {market === null ? <Loading />
        : market === 'error' ? <Message title="נתוני השוק לא נטענו" text="בדוק את החיבור." onRetry={load} />
          : <MarketBlocks m={market} />}
    </Screen>
  );
}

const moodName = (v: number) => (v < 25 ? 'פחד קיצוני' : v < 45 ? 'פחד' : v <= 55 ? 'ניטרלי' : v <= 75 ? 'חמדנות' : 'חמדנות קיצונית');

function Demo({ m }: { m: Market }) {
  return m.demo ? <Tag label={`נתוני דמה · ${hebrewDate(m.day)}`} /> : null;
}

function MarketBlocks({ m }: { m: Market }) {
  const c = useColors();
  // the dial reads left to right like every chart: 0 on the left, 100 on the right
  const ticks = Array.from({ length: 31 }, (_, i) => {
    const a = Math.PI * (1 - i / 30);
    return <Line key={i} x1={110 + 74 * Math.cos(a)} y1={104 - 74 * Math.sin(a)} x2={110 + 98 * Math.cos(a)} y2={104 - 98 * Math.sin(a)}
      stroke={i / 30 <= m.mood / 100 ? c.act : c.sage} strokeWidth={4} strokeLinecap="round" />;
  });
  return (
    <>
      <Section eyebrow="Fear & Greed" title="מצב הרוח בשוק">
        <Card style={{ alignItems: 'center', gap: 4 }}>
          <Demo m={m} />
          <View accessible accessibilityLabel={`${m.mood} מתוך 100, ${moodName(m.mood)}`}>
            <Svg width={220} height={112} viewBox="0 0 220 112">{ticks}</Svg>
            <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
              <T size={34} weight="head" center>{m.mood}</T>
            </View>
          </View>
          <T weight="bold">{moodName(m.mood)}</T>
          <T size={13} color={c.mut} center>0 הוא פחד, 100 חמדנות. מתאר את ההווה, לא חוזה.</T>
        </Card>
      </Section>

      <Section eyebrow="Sectors" title="11 ענפים, היום">
        <Demo m={m} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {m.sectors.map((s) => {
            const strength = Math.min(1, Math.abs(s.change) / 2);
            const alpha = Math.round((0.12 + strength * 0.3) * 255).toString(16).padStart(2, '0');
            return (
              <View key={s.en} style={{ flexBasis: '31%', flexGrow: 1, minHeight: 62, borderRadius: 12, padding: 9, justifyContent: 'space-between',
                backgroundColor: (s.change >= 0 ? '#2f9e6e' : '#d0574a') + alpha }}>
                <T size={12.5} weight="semi" style={{ lineHeight: 16 }}>{s.he}</T>
                <T size={16} weight="head">{ltr(`${s.change >= 0 ? '▲' : '▼'} ${Math.abs(s.change).toFixed(1)}%`)}</T>
              </View>
            );
          })}
        </View>
      </Section>

      <Section eyebrow="In brief" title="מה קרה ומה זה אומר">
        <Demo m={m} />
        {m.lines.map((l, i) => (
          <Card key={i} style={{ flexDirection: 'row', gap: 12 }}>
            <T size={15} weight="head" color={c.act}>{ltr(`0${i + 1}`)}</T>
            <View style={{ flex: 1 }}>
              <T weight="bold">{l.what}</T>
              <T size={14.5} color={c.mut}>{l.means}</T>
            </View>
          </Card>
        ))}
      </Section>
    </>
  );
}
