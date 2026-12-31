import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '../theme';
import { Press } from './Press';
import { T } from './T';
import { Icon, ICONS } from './ui';

const TABS = [
  { name: 'index', title: 'היום', icon: ICONS.home },
  { name: 'mine', title: 'שלי', icon: ICONS.wallet },
  { name: 'ai', title: 'AI', icon: ICONS.ai },
  { name: 'learn', title: 'ללמוד', icon: ICONS.learn },
  { name: 'tools', title: 'כלים', icon: ICONS.tools },
];
/** screens reached from the tools grid */
const UNDER_TOOLS = ['company', 'compare', 'screener', 'compound', 'sizer'];

type Props = { state: { index: number; routes: { name: string }[] } };

/** A floating bar: the current place is a dark pill. */
export function TabBar({ state }: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  if (current === 'lesson') return null; // a lesson has the whole screen
  const active = UNDER_TOOLS.includes(current) ? 'tools' : current;
  return (
    <View style={[s.bar, { backgroundColor: c.card, borderColor: c.line, bottom: 10 + insets.bottom }]} accessibilityRole="tablist">
      {TABS.map((t) => {
        const on = active === t.name;
        const color = on ? c.onBtn : c.mut;
        const go = () => router.navigate(t.name === 'index' ? '/' : (`/${t.name}` as '/company'));
        // the guide sits in the middle, raised: it is the one thing reachable from any question
        if (t.name === 'ai') {
          return (
            <Press key={t.name} onPress={go} accessibilityRole="tab" testID="tab-ai" accessibilityLabel="שאל את ה-AI"
              accessibilityState={{ selected: on }} style={s.middle}>
              <View style={[s.orb, { backgroundColor: on ? c.btn : '#1c6353', borderColor: c.card }]}>
                <Icon d={t.icon} color={on ? c.onBtn : '#fff'} size={26} />
              </View>
              <T size={11.5} weight="semi" color={on ? c.ink : c.mut} maxFontSizeMultiplier={1.2} style={{ lineHeight: 15 }}>{t.title}</T>
            </Press>
          );
        }
        return (
          <Press key={t.name} onPress={go} accessibilityRole="tab" testID={`tab-${t.name}`}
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
  middle: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 2, paddingBottom: 2 },
  orb: { position: 'absolute', top: -24, width: 58, height: 58, borderRadius: 29, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  tab: { flex: 1, minHeight: 52, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
