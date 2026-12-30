import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Item } from '../logic/numbers';
import { useColors } from '../theme';
import { Press } from './Press';
import { T } from './T';

export function MetricRow({ item, seen, first, onPress }: { item: Item; seen: boolean; first?: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Press onPress={onPress} style={[s.row, { borderColor: c.line, borderTopWidth: first ? 0 : 1 }]} testID={`row-${item.id}`}>
      <View style={s.name}>
        <T size={16} weight="bold" style={{ lineHeight: 22 }}>
          {item.text.he}
          {seen ? <T size={14} weight="bold" color={c.act}> ✓</T> : null}
        </T>
        <T size={13} color={c.mut}>{item.text.en}</T>
      </View>
      <View style={s.value}>
        <T size={item.id === 'pe' || item.why ? 15 : 18} weight="head" color={item.why ? c.mut : c.ink}>{item.value}</T>
        <T size={12.5} color={c.mut}>{item.change}</T>
      </View>
      {/* points to where the sheet opens from, in a right to left layout */}
      <Svg width={14} height={18} viewBox="0 0 14 18" fill="none" stroke={c.mut} strokeWidth={2.4}>
        <Path d="M10 3 4 9l6 6" />
      </Svg>
    </Press>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 12 },
  name: { flex: 1 },
  value: { alignItems: 'flex-end', flexShrink: 1 },
});
