import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';

import { compound } from '../logic/compound';
import { group, ltr } from '../logic/format';
import { LESSON_PRICES } from '../logic/indicators';
import { positionSize } from '../logic/position';
import { useColors } from '../theme';
import { T } from './T';

/** Small things to move. Each one shows a single idea, with invented figures. */

function Slide({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  const c = useColors();
  return (
    <View>
      <T size={14} weight="semi">{label}</T>
      <View style={{ direction: 'ltr' }}>
        <Slider style={{ height: 44 }} minimumValue={min} maximumValue={max} step={step} value={value} onValueChange={onChange}
          minimumTrackTintColor={c.act} maximumTrackTintColor={c.sage} thumbTintColor={c.act} accessibilityLabel={label} />
      </View>
    </View>
  );
}

function Big({ value, caption }: { value: string; caption: string }) {
  const c = useColors();
  return (
    <View style={{ borderRadius: 16, padding: 14, backgroundColor: c.mint, alignItems: 'center' }} accessibilityLiveRegion="polite">
      <T size={38} weight="head" color={c.act} testID="big">{value}</T>
      <T size={14} color={c.mut} center>{caption}</T>
    </View>
  );
}

export function SliceLab() {
  const c = useColors();
  const [n, setN] = useState(5);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3 }}>
        {Array.from({ length: 100 }, (_, i) => (
          <View key={i} style={{ flexBasis: '8%', flexGrow: 1, height: 16, borderRadius: 4, backgroundColor: i < n ? c.act : c.soft }} />
        ))}
      </View>
      <Big value={ltr(`${n}%`)} caption={`${n} מניות מתוך 100 הן החלק שלך`} />
      <Slide label="כמה מניות יש לך" value={n} min={1} max={100} onChange={setN} />
    </View>
  );
}

export function FlowLab() {
  const c = useColors();
  const [make, setMake] = useState(45);
  const [run, setRun] = useState(25);
  const [tax, setTax] = useState(5);
  const left = 100 - make - run - tax;
  const parts: [string, number, string][] = [['ייצור', make, c.sage], ['הוצאות', run, c.mid], ['מס', tax, c.mut], [left >= 0 ? 'רווח' : 'הפסד', Math.abs(left), left >= 0 ? c.act : '#d0574a']];
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', height: 34, borderRadius: 10, overflow: 'hidden', backgroundColor: c.soft }}>
        {parts.map(([label, v, color]) => <View key={label} style={{ flex: Math.max(v, 0.001), backgroundColor: color }} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {parts.map(([label, v, color]) => (
          <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
            <T size={13}>{label} {v}</T>
          </View>
        ))}
      </View>
      <Big value={ltr(String(left))} caption={left >= 0 ? 'נשארו כרווח מכל 100' : 'ההוצאות גדולות מההכנסות: זה הפסד'} />
      <Slide label="ייצור" value={make} min={0} max={80} onChange={setMake} />
      <Slide label="הוצאות תפעול" value={run} min={0} max={60} onChange={setRun} />
      <Slide label="מס" value={tax} min={0} max={20} onChange={setTax} />
    </View>
  );
}

export function PeLab() {
  const [price, setPrice] = useState(100);
  const [eps, setEps] = useState(5);
  return (
    <View style={{ gap: 10 }}>
      <Big value={ltr((price / eps).toFixed(1))} caption={`משלמים ${(price / eps).toFixed(1)} על כל 1 של רווח שנתי`} />
      <Slide label={`מחיר המניה: ${price}`} value={price} min={10} max={300} step={5} onChange={setPrice} />
      <Slide label={`רווח למניה: ${eps}`} value={eps} min={1} max={20} onChange={setEps} />
    </View>
  );
}

export function CandleLab() {
  const c = useColors();
  const [o, setO] = useState(95);
  const [close, setClose] = useState(110);
  const [up, setUp] = useState(8);
  const [down, setDown] = useState(12);
  const high = Math.max(o, close) + up;
  const low = Math.min(o, close) - down;
  const y = (v: number) => 10 + ((150 - v) / 100) * 160;
  const color = close >= o ? '#2f9e6e' : '#d0574a';
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Svg width={90} height={180} viewBox="0 0 90 180">
          <Line x1={45} x2={45} y1={y(high)} y2={y(low)} stroke={color} strokeWidth={3} />
          <Rect x={22} width={46} rx={4} y={y(Math.max(o, close))} height={Math.max(3, Math.abs(y(o) - y(close)))} fill={color} />
        </Svg>
        <View style={{ flex: 1, gap: 6 }}>
          {([['גבוה', high], ['סגירה', close], ['פתיחה', o], ['נמוך', low]] as const).map(([label, v]) => (
            <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: c.line, paddingBottom: 4 }}>
              <T size={14}>{label}</T>
              <T size={16} weight="head">{v}</T>
            </View>
          ))}
          <T size={14} weight="bold" color={color}>{close > o ? 'נר עולה' : close < o ? 'נר יורד' : 'ללא שינוי'}</T>
        </View>
      </View>
      <Slide label="פתיחה" value={o} min={70} max={130} onChange={setO} />
      <Slide label="סגירה" value={close} min={70} max={130} onChange={setClose} />
      <Slide label="כמה עלה מעל הגוף" value={up} min={0} max={20} onChange={setUp} />
      <Slide label="כמה ירד מתחת לגוף" value={down} min={0} max={20} onChange={setDown} />
    </View>
  );
}

export function OrderLab() {
  const c = useColors();
  const days = LESSON_PRICES.slice(-30);
  const min = Math.floor(Math.min(...days)) - 4;
  const max = Math.ceil(Math.max(...days)) + 1;
  const [limit, setLimit] = useState(Math.round(days[0]) - 3);
  const filled = days.findIndex((p) => p <= limit);
  const x = (i: number) => (i / (days.length - 1)) * 300;
  const y = (v: number) => 6 + ((max - v) / (max - min)) * 128;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ direction: 'ltr' }}>
        <Svg width="100%" height={140} viewBox="0 0 300 140" preserveAspectRatio="none">
          <Path d={days.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')} stroke={c.ink} strokeWidth={2} fill="none" />
          <Line x1={0} x2={300} y1={y(limit)} y2={y(limit)} stroke={c.act} strokeWidth={2} strokeDasharray="6 4" />
          {filled >= 0 && <Rect x={x(filled) - 5} y={y(days[filled]) - 5} width={10} height={10} rx={5} fill={c.act} />}
        </Svg>
      </View>
      <Big value={filled >= 0 ? `יום ${filled + 1}` : 'לא בוצעה'} caption={filled >= 0 ? `המחיר הגיע ל-${limit} או ירד ממנו, והפקודה בוצעה` : `המחיר לא ירד עד ${limit} בחודש הזה`} />
      <Slide label={`המחיר שקבעת: ${limit}`} value={limit} min={min} max={max} onChange={setLimit} />
    </View>
  );
}

export function SpreadLab() {
  const c = useColors();
  const [n, setN] = useState(4);
  const hit = 50 / n;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 3, height: 44 }}>
        {Array.from({ length: n }, (_, i) => (
          <View key={i} style={{ flex: 1, borderRadius: 6, backgroundColor: c.sage, overflow: 'hidden', justifyContent: 'flex-end' }}>
            {i === 0 && <View style={{ height: '50%', backgroundColor: '#d0574a' }} />}
          </View>
        ))}
      </View>
      <Big value={ltr(`-${hit.toFixed(1)}%`)} caption="כך משתנה התיק כשחברה אחת נופלת בחצי והשאר לא זזות" />
      <Slide label={`מספר החברות: ${n}`} value={n} min={1} max={20} onChange={setN} />
    </View>
  );
}

export function CompoundLab() {
  const c = useColors();
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(7);
  const out = compound(1000, 0, rate, years)!;
  const top = Math.max(...out.byYear.map((b) => b.value));
  return (
    <View style={{ gap: 10 }}>
      <Big value={ltr(`$${group(out.value, 0)}`)} caption={`מ-1,000 דולר, בהנחה של ${rate}% בשנה`} />
      <View style={{ direction: 'ltr', flexDirection: 'row', alignItems: 'flex-end', height: 90, gap: 2 }}>
        {out.byYear.map((b) => <View key={b.year} style={{ flex: 1, height: (b.value / top) * 90, borderRadius: 2, backgroundColor: c.act }} />)}
      </View>
      <Slide label={`שנים: ${years}`} value={years} min={1} max={40} onChange={setYears} />
      <Slide label={`תשואה מונחת: ${rate}%`} value={rate} min={0} max={12} onChange={setRate} />
    </View>
  );
}

export function RiskLab() {
  const [stop, setStop] = useState(46);
  const out = positionSize(10000, 1, 50, stop)!;
  return (
    <View style={{ gap: 10 }}>
      <T size={14}>חשבון של 10,000, מוכנים להפסיד 1% שהם 100, וקונים ב-50.</T>
      <Big value={String(out.shares)} caption={`מניות. אם הסטופ ב-${stop} מתממש, מפסידים ${group(out.loss, 0)}`} />
      <Slide label={`סטופ: ${stop}`} value={stop} min={30} max={49} onChange={setStop} />
    </View>
  );
}
