import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { ltr } from '../logic/format';
import { LESSON_CANDLES } from '../logic/indicators';
import { useColors } from '../theme';
import { T } from './T';
import { Card, Chip, Section, Tag } from './ui';

const SHOWN = LESSON_CANDLES.slice(-30);
const W = 300;
const H = 150;

/** Touch a candle and read what it says. */
export function Candles({ onTerm }: { onTerm: (id: string) => void }) {
  const c = useColors();
  const [i, setI] = useState(SHOWN.length - 1);
  const top = Math.max(...SHOWN.map((k) => k.high));
  const bottom = Math.min(...SHOWN.map((k) => k.low));
  const busiest = Math.max(...SHOWN.map((k) => k.volume));
  const y = (v: number) => 4 + ((top - v) / (top - bottom)) * (H - 8);
  const step = W / SHOWN.length;
  const k = SHOWN[i];
  const up = k.close >= k.open;
  const colour = (x: { open: number; close: number }) => (x.close >= x.open ? '#2f9e6e' : '#d0574a');
  const average = SHOWN.reduce((s, x) => s + x.volume, 0) / SHOWN.length;

  return (
    <Section eyebrow="Lesson 01" title="איך קוראים נר">
      <Card style={{ gap: 10 }}>
        <Tag label="מחירים מומצאים לשיעור" />
        <T size={14} color={c.mut}>גע בנר כדי לפרק אותו.</T>
        <View style={{ direction: 'ltr' }}>
          <View>
            <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
              <Rect x={i * step} y={0} width={step} height={H} fill={c.soft} />
              {SHOWN.map((x, n) => (
                <Line key={`w${n}`} x1={n * step + step / 2} x2={n * step + step / 2} y1={y(x.high)} y2={y(x.low)} stroke={colour(x)} strokeWidth={1.2} />
              ))}
              {SHOWN.map((x, n) => (
                <Rect key={`b${n}`} x={n * step + 1.5} width={step - 3} y={y(Math.max(x.open, x.close))}
                  height={Math.max(1.5, Math.abs(y(x.open) - y(x.close)))} fill={colour(x)} />
              ))}
            </Svg>
            <Svg width="100%" height={40} viewBox={`0 0 ${W} 40`} preserveAspectRatio="none">
              {SHOWN.map((x, n) => (
                <Rect key={n} x={n * step + 1.5} width={step - 3} y={40 - (x.volume / busiest) * 38} height={(x.volume / busiest) * 38}
                  fill={n === i ? c.act : c.sage} />
              ))}
            </Svg>
          </View>
          <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, flexDirection: 'row' }}>
            {SHOWN.map((_, n) => (
              <Pressable key={n} testID={`candle-${n}`} accessibilityLabel={`יום ${n + 1}`} style={{ flex: 1 }} onPress={() => setI(n)} />
            ))}
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {([['פתיחה', 'Open', k.open], ['סגירה', 'Close', k.close], ['גבוה', 'High', k.high], ['נמוך', 'Low', k.low]] as const).map(([he, en, v]) => (
            <View key={en} style={{ flexBasis: '45%', flexGrow: 1, borderRadius: 12, padding: 10, backgroundColor: c.mint }}>
              <T size={12} color={c.mut}>{he} · {en}</T>
              <T size={17} weight="head">{ltr(v.toFixed(2))}</T>
            </View>
          ))}
        </View>
        <T size={14.5} accessibilityLiveRegion="polite">
          יום {i + 1}: {up ? 'נר ירוק, כלומר הסגירה גבוהה מהפתיחה.' : 'נר אדום, כלומר הסגירה נמוכה מהפתיחה.'} הגוף מראה את הדרך מהפתיחה לסגירה, והקווים הדקים את הקצוות של היום.
          {' '}הנפח {k.volume > average ? 'גבוה מהממוצע' : 'נמוך מהממוצע'} בחודש הזה. נר אחד לא אומר מה יקרה מחר.
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Chip label="מה זה נפח?" onPress={() => onTerm('volume')} />
          <Chip label="מה זה מגמה?" onPress={() => onTerm('trend')} />
          <Chip label="תמיכה והתנגדות" onPress={() => onTerm('support')} />
        </View>
      </Card>
    </Section>
  );
}
