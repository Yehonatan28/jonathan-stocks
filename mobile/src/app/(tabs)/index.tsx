import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { Press } from '../../components/Press';
import { Loading, Message } from '../../components/ScreenState';
import { T } from '../../components/T';
import { GLOSSARY, TermSheet } from '../../components/TermSheet';
import { Card, Hero, Icon, ICONS, Screen, Section, Segmented, Tag } from '../../components/ui';
import { directoryEntry } from '../../data/directory';
import { LESSONS } from '../../data/lessons';
import { marketProvider, type Market } from '../../data/market';
import { SAVED } from '../../data/saved';
import { useStored } from '../../data/store';
import { billions, hebrewDate, ltr } from '../../logic/format';
import { useColors } from '../../theme';

export default function Today() {
  const c = useColors();
  const [market, setMarket] = useState<Market | 'error' | null>(null);
  const [watch] = useStored<string[]>('watch', ['AAPL', 'MSFT', 'KO']);
  const [done] = useStored<string[]>('lessons.done', []);
  const [term, setTerm] = useState<string | null>(null);
  const load = () => { setMarket(null); marketProvider.get().then(setMarket, () => setMarket('error')); };
  useEffect(load, []);

  const next = LESSONS.find((l) => !done.includes(l.id));
  const words = Object.keys(GLOSSARY);
  // one term a day, the same for the whole day
  const word = words[Math.floor(Date.now() / 86400000) % words.length];

  const hero = (
    <Hero>
      <T size={30} weight="head" color="#fff" accessibilityRole="header">מה נבין היום?</T>
      <Press onPress={() => router.navigate('/company')} testID="home-search"
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, borderRadius: 14, paddingHorizontal: 14, backgroundColor: '#ffffff1f' }}>
        <Icon d={ICONS.search} color="#fff" />
        <T color="#ffffffd9">חיפוש חברה</T>
      </Press>
      <Press onPress={() => router.navigate(next ? `/lesson?id=${next.id}` : '/learn')} testID="continue"
        style={{ borderRadius: 18, padding: 16, gap: 8, backgroundColor: '#fff' }}>
        <T size={12.5} color="#66645f">{next ? (done.length ? 'להמשיך מאיפה שעצרת' : 'מתחילים כאן') : 'סיימת את המסלול'}</T>
        <T size={19} weight="head" color="#1e1e1e">{next ? next.title : 'לחזור על שיעור'}</T>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {LESSONS.map((l) => <View key={l.id} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: done.includes(l.id) ? '#1c6353' : '#e2e6e3' }} />)}
        </View>
      </Press>
    </Hero>
  );

  return (
    <>
      <Screen hero={hero}>
        <Press onPress={() => setTerm(word)} testID="word">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <T size={12.5} color={c.mut}>מושג היום</T>
              <T size={18} weight="bold">{GLOSSARY[word].he}</T>
              <T size={13} color={c.mut}>{GLOSSARY[word].en}</T>
            </View>
            <Icon d={ICONS.learn} color={c.act} />
          </Card>
        </Press>

        <Section title="במעקב שלי">
          {watch.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 2 }}>
              {watch.map((t) => (
                <Press key={t} onPress={() => router.navigate(`/company?t=${t}`)}>
                  <Card style={{ width: 160, gap: 2 }}>
                    <T size={16} weight="head" numberOfLines={1}>{directoryEntry(t)?.name ?? t}</T>
                    <T size={12} color={c.mut}>{ltr(t)}</T>
                    <T size={11.5} color={c.mut} style={{ marginTop: 10 }}>הכנסות שנתיות</T>
                    <T size={14.5} weight="semi">{billions(SAVED[t]?.current.metrics.revenue)}</T>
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
            : <MarketCard m={market} />}
      </Screen>
      <TermSheet id={term} onClose={() => setTerm(null)} />
    </>
  );
}

const moodName = (v: number) => (v < 25 ? 'פחד קיצוני' : v < 45 ? 'פחד' : v <= 55 ? 'ניטרלי' : v <= 75 ? 'חמדנות' : 'חמדנות קיצונית');

function MarketCard({ m }: { m: Market }) {
  const c = useColors();
  const [view, setView] = useState('mood');
  // the dial reads left to right like every chart: 0 on the left, 100 on the right
  const ticks = Array.from({ length: 31 }, (_, i) => {
    const a = Math.PI * (1 - i / 30);
    return <Line key={i} x1={110 + 74 * Math.cos(a)} y1={104 - 74 * Math.sin(a)} x2={110 + 98 * Math.cos(a)} y2={104 - 98 * Math.sin(a)}
      stroke={i / 30 <= m.mood / 100 ? c.act : c.sage} strokeWidth={4} strokeLinecap="round" />;
  });
  return (
    <Section title="השוק היום">
      <Segmented options={[['mood', 'מצב הרוח'], ['sectors', 'ענפים'], ['brief', 'מה קרה']]} value={view} onChange={setView} />
      <Card style={{ gap: 10 }}>
        {m.demo && <Tag label={`נתוני דמה · ${hebrewDate(m.day)}`} />}
        {view === 'mood' && (
          <View style={{ alignItems: 'center', gap: 4 }}>
            <View accessible accessibilityLabel={`${m.mood} מתוך 100, ${moodName(m.mood)}`}>
              <Svg width={220} height={112} viewBox="0 0 220 112">{ticks}</Svg>
              <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
                <T size={34} weight="head" center>{m.mood}</T>
              </View>
            </View>
            <T weight="bold">{moodName(m.mood)}</T>
            <T size={13} color={c.mut} center>0 הוא פחד, 100 חמדנות. מתאר את ההווה, לא חוזה.</T>
          </View>
        )}
        {view === 'sectors' && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {m.sectors.map((s) => {
              const strength = Math.min(1, Math.abs(s.change) / 2);
              const alpha = Math.round((0.12 + strength * 0.3) * 255).toString(16).padStart(2, '0');
              return (
                <View key={s.en} style={{ flexBasis: '31%', flexGrow: 1, minHeight: 62, borderRadius: 12, padding: 9, justifyContent: 'space-between',
                  backgroundColor: (s.change >= 0 ? '#2f9e6e' : '#d0574a') + alpha }}>
                  <T size={12.5} weight="semi" style={{ lineHeight: 16 }}>{s.he}</T>
                  <T size={15} weight="head">{ltr(`${s.change >= 0 ? '▲' : '▼'} ${Math.abs(s.change).toFixed(1)}%`)}</T>
                </View>
              );
            })}
          </View>
        )}
        {view === 'brief' && m.lines.map((l, i) => (
          <View key={i} style={{ paddingTop: i ? 10 : 0, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
            <T weight="bold">{l.what}</T>
            <T size={14.5} color={c.mut}>{l.means}</T>
          </View>
        ))}
      </Card>
    </Section>
  );
}
