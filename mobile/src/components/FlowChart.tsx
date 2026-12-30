import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Line, Pattern, Rect } from 'react-native-svg';

import { group, ltr } from '../logic/format';
import type { FlowRow, MetricId } from '../logic/numbers';
import { useColors } from '../theme';
import { Press } from './Press';
import { T } from './T';

function Hatch({ color }: { color: string }) {
  return (
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern id="hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
          <Line x1="1.5" y1="0" x2="1.5" y2="7" stroke={color} strokeWidth="3" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#hatch)" stroke={color} strokeWidth="2" />
    </Svg>
  );
}

export function FlowChart({ rows, onPick }: { rows: FlowRow[]; onPick: (id: MetricId) => void }) {
  const c = useColors();
  return (
    <View style={{ marginTop: 14, gap: 2 }}>
      {rows.map((r) => {
        const figure = ltr((r.kind === 'cut' ? '−' : '') + group(r.share, r.kind === 'in' ? 0 : 1));
        return (
          <Press key={r.label} onPress={() => onPick(r.metric)} style={s.row} accessibilityLabel={`${r.label}: ${figure} מתוך 100`}>
            <T size={15.5} weight="semi" color={c.on} style={s.label}>{r.label}</T>
            <View style={s.axis} />
            <View style={s.track}>
              {/* an empty box pushes the bar to where the previous one ended */}
              <View style={{ width: `${r.offset}%` }} />
              <View style={[s.bar, { width: `${r.share}%` }, r.kind !== 'cut' && { backgroundColor: r.kind === 'left' ? '#1f3fe0' : c.on }]}>
                {r.kind === 'cut' && <Hatch color={c.on} />}
              </View>
            </View>
            <View style={s.figure}>
              <T size={17} weight="head" color={c.on}>{figure}</T>
            </View>
          </Press>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 10 },
  label: { width: '30%', paddingVertical: 4 },
  axis: { width: 2, height: 26, backgroundColor: '#1b1a1755' },
  track: { flex: 1, height: 26, flexDirection: 'row' },
  bar: { height: '100%', minWidth: 4, borderRadius: 3, overflow: 'hidden' },
  figure: { minWidth: 50, alignItems: 'flex-end' },
});
