import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import { Candles } from '../../components/Candles';
import { Press } from '../../components/Press';
import { T } from '../../components/T';
import { GLOSSARY, TermSheet } from '../../components/TermSheet';
import { Card, Chip, inputStyle, Screen, Section, Tag } from '../../components/ui';
import { ltr } from '../../logic/format';
import { LESSON_PRICES, rsi, sma } from '../../logic/indicators';
import { useColors } from '../../theme';

export default function Learn() {
  const c = useColors();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const low = q.trim().toLowerCase();
  const found = Object.entries(GLOSSARY).filter(([, t]) => !low || t.he.includes(low) || t.en.toLowerCase().includes(low));
  return (
    <>
      <Screen>
        <Candles onTerm={setOpen} />
        <Lesson onTerm={setOpen} />
        <Section eyebrow="Glossary" title="מילון המושגים">
          <TextInput value={q} onChangeText={setQ} placeholder="חפש בעברית או באנגלית" placeholderTextColor={c.mut}
            autoCorrect={false} accessibilityLabel="חיפוש מושג" style={inputStyle(c)} />
          <Card style={{ paddingVertical: 2 }}>
            {found.map(([id, t], i) => (
              <Press key={id} onPress={() => setOpen(id)} testID={`term-${id}`}
                style={{ minHeight: 56, justifyContent: 'center', paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
                <T weight="semi">{t.he}</T>
                <T size={13} color={c.mut}>{t.en}</T>
              </Press>
            ))}
            {!found.length && <T color={c.mut} style={{ paddingVertical: 14 }}>אין מושג כזה במילון.</T>}
          </Card>
        </Section>
      </Screen>
      <TermSheet id={open} onClose={() => setOpen(null)} />
    </>
  );
}

const W = 300;

function path(values: (number | null)[], min: number, max: number, height: number) {
  let d = '';
  values.forEach((v, i) => {
    if (v == null) return;
    const x = (i / (values.length - 1)) * W;
    const y = height - 4 - ((v - min) / (max - min)) * (height - 8);
    d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return d;
}

/** Move the slider and see the line and the reading change. */
function Lesson({ onTerm }: { onTerm: (id: string) => void }) {
  const c = useColors();
  const [days, setDays] = useState(20);
  const [day, setDay] = useState(LESSON_PRICES.length - 1);
  const average = sma(LESSON_PRICES, days);
  const strength = rsi(LESSON_PRICES, 14);
  const min = Math.min(...LESSON_PRICES);
  const max = Math.max(...LESSON_PRICES);
  const x = (day / (LESSON_PRICES.length - 1)) * W;
  const price = LESSON_PRICES[day];
  const avg = average[day];
  const r = strength[day];

  const slider = (label: string, value: number, from: number, to: number, set: (v: number) => void) => (
    <View style={{ direction: 'ltr' }}>
      <T size={14} weight="semi">{label}</T>
      <Slider style={{ height: 44 }} minimumValue={from} maximumValue={to} step={1} value={value} onValueChange={set}
        minimumTrackTintColor={c.act} maximumTrackTintColor={c.sage} thumbTintColor={c.act} accessibilityLabel={label} />
    </View>
  );

  return (
    <Section eyebrow="Lesson 02" title="ממוצע נע ו-RSI, ביד">
      <Card style={{ gap: 10 }}>
        <Tag label="מחירים מומצאים לשיעור" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Chip label="מה זה ממוצע נע?" onPress={() => onTerm('ma')} />
          <Chip label="מה זה RSI?" onPress={() => onTerm('rsi')} />
        </View>
        {/* charts run left to right: time moves to the right */}
        <View style={{ direction: 'ltr', gap: 6 }}>
          <Svg width="100%" height={150} viewBox={`0 0 ${W} 150`} preserveAspectRatio="none">
            <Line x1={x} x2={x} y1={0} y2={150} stroke={c.line} strokeWidth={2} />
            <Path d={path(LESSON_PRICES, min, max, 150)} stroke={c.ink} strokeWidth={1.6} fill="none" />
            <Path d={path(average, min, max, 150)} stroke={c.mid} strokeWidth={2.6} fill="none" />
          </Svg>
          <Svg width="100%" height={72} viewBox={`0 0 ${W} 72`} preserveAspectRatio="none">
            {[30, 70].map((l) => <Line key={l} x1={0} x2={W} y1={68 - (l / 100) * 64} y2={68 - (l / 100) * 64} stroke={c.sage} strokeDasharray="4 4" />)}
            <Line x1={x} x2={x} y1={0} y2={72} stroke={c.line} strokeWidth={2} />
            <Path d={path(strength, 0, 100, 72)} stroke={c.act} strokeWidth={2} fill="none" />
          </Svg>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[['מחיר', price], [`ממוצע ${days}`, avg], ['RSI 14', r]].map(([label, v]) => (
            <View key={String(label)} style={{ flex: 1, borderRadius: 12, padding: 10, backgroundColor: c.mint }}>
              <T size={12} color={c.mut}>{label}</T>
              <T size={17} weight="head">{typeof v === 'number' ? ltr(v.toFixed(1)) : 'אין נתון'}</T>
            </View>
          ))}
        </View>
        <T size={14.5} accessibilityLiveRegion="polite">
          {avg == null ? `צריך לפחות ${days} ימים כדי לחשב את הממוצע.` : `ביום ${day + 1} המחיר ${price > avg ? 'מעל' : 'מתחת'} לממוצע של ${days} הימים שלפניו.`}
          {r == null ? '' : r > 70 ? ' ה-RSI מעל 70: העליות היו גדולות בהרבה מהירידות.' : r < 30 ? ' ה-RSI מתחת ל-30: הירידות היו גדולות בהרבה מהעליות.' : ' ה-RSI באמצע הטווח.'}
          {' '}זה תיאור של מה שכבר קרה, לא תחזית.
        </T>
        {slider(`אורך הממוצע: ${days} ימים`, days, 5, 50, setDays)}
        {slider(`היום שבודקים: ${day + 1}`, day, 0, LESSON_PRICES.length - 1, setDay)}
      </Card>
    </Section>
  );
}
