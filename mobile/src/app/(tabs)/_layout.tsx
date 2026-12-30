import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { fonts, useColors } from '../../theme';

const icon = (d: string) =>
  function Icon({ color }: { color: ColorValue }) {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d={d} />
      </Svg>
    );
  };

const TABS = [
  { name: 'today', title: 'היום', d: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5' },
  { name: 'index', title: 'חברה', d: 'M4 20V10M10 20V4M16 20v-8M22 20H2' },
  { name: 'learn', title: 'ללמוד', d: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM8 8h8M8 12h5' },
  { name: 'mine', title: 'שלי', d: 'M6 3h12v18l-6-4-6 4z' },
];

export default function TabsLayout() {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.act, tabBarInactiveTintColor: c.mut,
      tabBarLabelStyle: { fontFamily: fonts.semi, fontSize: 13, lineHeight: 18 }, tabBarLabelPosition: 'below-icon',
      tabBarStyle: { height: 62 + bottom }, tabBarAllowFontScaling: false }}>
      {TABS.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title, tabBarIcon: icon(t.d) }} />
      ))}
    </Tabs>
  );
}
