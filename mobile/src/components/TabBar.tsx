import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '../theme';
import { Press } from './Press';
import { T } from './T';
import { Icon, ICONS } from './ui';

const TABS = [
  { name: 'index', title: 'היום', icon: ICONS.home },
  { name: 'company', title: 'חברה', icon: ICONS.company },
  { name: 'ai', title: 'AI', icon: ICONS.ai },
  { name: 'learn', title: 'ללמוד', icon: ICONS.learn },
  { name: 'mine', title: 'שלי', icon: ICONS.mine },
];

type Props = { state: { index: number; routes: { name: string }[] } };

/** A floating bar: the current place is a dark pill. */
export function TabBar({ state }: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  const active = current === 'compare' ? 'company' : current;
  return (
    <View style={[s.bar, { backgroundColor: c.card, borderColor: c.line, bottom: 10 + insets.bottom }]} accessibilityRole="tablist">
      {TABS.map((t) => {
        const on = active === t.name;
        const color = on ? c.onBtn : c.mut;
        return (
          <Press key={t.name} onPress={() => router.navigate(t.name === 'index' ? '/' : (`/${t.name}` as '/company'))} accessibilityRole="tab" testID={`tab-${t.name}`}
            accessibilityState={{ selected: on }} style={[s.tab, on && { backgroundColor: c.btn }]}>
            <Icon d={t.icon} color={color} />
            <T size={11.5} weight="semi" color={color} maxFontSizeMultiplier={1.2} style={{ lineHeight: 15 }}>{t.title}</T>
          </Press>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { position: 'absolute', start: 12, end: 12, maxWidth: 616, marginHorizontal: 'auto', flexDirection: 'row', padding: 6, gap: 4,
    borderRadius: 26, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  tab: { flex: 1, minHeight: 52, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
