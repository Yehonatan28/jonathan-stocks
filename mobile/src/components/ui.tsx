import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { fonts, GLOW, HERO, radius, useColors } from '../theme';
import { Press } from './Press';
import { T } from './T';

/** Room the floating tab bar takes at the bottom of every screen. */
export const TAB_SPACE = 100;

export function Screen({ hero, children }: { hero?: ReactNode; children: ReactNode }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: TAB_SPACE + insets.bottom }}>
        {hero}
        <View style={[s.wrap, { gap: 22, paddingTop: hero ? 22 : insets.top + 16 }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

/** The green header: white text on it, a lime glow rising from the bottom corner. */
export function Hero({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient colors={HERO} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={s.hero}>
      <LinearGradient colors={['#c4e86b00', `${GLOW}55`]} start={{ x: 0.3, y: 0.3 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={[s.wrap, { paddingTop: insets.top + 18, paddingBottom: 24, gap: 14 }]}>{children}</View>
    </LinearGradient>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[s.card, { backgroundColor: c.card }, style]}>{children}</View>;
}

/** A small English label with a square, and the Hebrew heading under it. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 12 }}>
      <T size={21} weight="head" accessibilityRole="header">{title}</T>
      {children}
    </View>
  );
}

/** A few views of one subject, one at a time. */
export function Segmented({ options, value, onChange }: { options: [string, string][]; value: string; onChange: (id: string) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', padding: 4, gap: 4, borderRadius: 16, backgroundColor: c.soft }} accessibilityRole="tablist">
      {options.map(([id, label]) => {
        const on = id === value;
        return (
          <Press key={id} onPress={() => onChange(id)} testID={`seg-${id}`} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={{ flex: 1, minHeight: 44, borderRadius: 12, justifyContent: 'center', paddingHorizontal: 6, backgroundColor: on ? c.card : 'transparent' }}>
            <T size={14.5} weight={on ? 'bold' : 'regular'} color={on ? c.ink : c.mut} center>{label}</T>
          </Press>
        );
      })}
    </View>
  );
}

export function Button({ label, onPress, ghost, disabled }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  const c = useColors();
  return (
    <Press onPress={onPress} disabled={disabled}
      style={[s.button, { backgroundColor: ghost ? c.soft : c.btn }, disabled && { opacity: 0.4 }]}>
      <T weight="semi" color={ghost ? c.ink : c.onBtn} center>{label}</T>
    </Press>
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Press onPress={onPress} accessibilityState={{ selected: !!on }}
      style={[s.chip, { backgroundColor: on ? c.btn : c.card, borderColor: c.line }]}>
      <T size={14.5} weight="semi" color={on ? c.onBtn : c.ink}>{label}</T>
    </Press>
  );
}

export function Tag({ label }: { label: string }) {
  const c = useColors();
  return (
    <View style={{ backgroundColor: c.soft, borderRadius: 6, paddingHorizontal: 8, alignSelf: 'flex-start' }}>
      <T size={12} weight="semi" color={c.mut}>{label}</T>
    </View>
  );
}

export function Icon({ d, color, size = 22 }: { d: string; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d={d} />
    </Svg>
  );
}

export const ICONS = {
  home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  company: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  ai: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z',
  learn: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM8 8h8M8 12h5',
  mine: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',
  compare: 'M7 4 3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7',
  calc: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
  star: 'M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.7-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z',
  send: 'M20 4 3 11l7 3 3 7zM10 14l5-5',
  back: 'M9 6l6 6-6 6',
  tools: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  wallet: 'M4 7a2 2 0 0 1 2-2h12v4M4 7v11a1 1 0 0 0 1 1h15V9H6a2 2 0 0 1-2-2zM16 14h.01',
  grow: 'M3 20h18M4 17c6 0 11-4 15-12M19 5h-5M19 5v5',
  filter: 'M4 6h16M7 12h10M10 18h4',
};

/** The title of a screen opened from another one, with a way back. */
export function BackHeader({ to, label }: { to: '/tools' | '/'; label: string }) {
  const c = useColors();
  return (
    <Press onPress={() => router.navigate(to)} testID="back" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, alignSelf: 'flex-start' }}>
      <Icon d={ICONS.back} color={c.act} />
      <T weight="semi" color={c.act}>{label}</T>
    </Press>
  );
}

export function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const c = useColors();
  return (
    <View style={{ flexBasis: '47%', flexGrow: 1, gap: 4 }}>
      <T size={13} weight="semi">{label}</T>
      <TextInput value={value} onChangeText={onChange} keyboardType="decimal-pad" accessibilityLabel={label}
        style={[inputStyle(c), { textAlign: 'left' }]} />
    </View>
  );
}

export const toNumber = (s: string) => (s.trim() ? Number(s.replace(/,/g, '')) : NaN);

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
      <T size={14.5} style={{ flexShrink: 1 }}>{label}</T>
      <T size={14.5} weight="bold">{value}</T>
    </View>
  );
}

export const inputStyle = (c: ReturnType<typeof useColors>) => ({
  minHeight: 50, borderRadius: radius.s, borderWidth: 1, borderColor: c.line, backgroundColor: c.card,
  color: c.ink, paddingHorizontal: 14, fontSize: 16, fontFamily: fonts.regular[0], textAlign: 'right' as const,
});

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 16 },
  hero: { borderBottomStartRadius: radius.l, borderBottomEndRadius: radius.l, overflow: 'hidden' },
  card: { borderRadius: radius.m, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 1 },
  button: { minHeight: 48, borderRadius: radius.s, paddingHorizontal: 18, justifyContent: 'center' },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: 16, justifyContent: 'center', borderWidth: 1 },
});
