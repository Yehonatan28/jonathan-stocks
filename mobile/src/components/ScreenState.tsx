import { View } from 'react-native';

import { useColors } from '../theme';
import { Press } from './Press';
import { T } from './T';

export function Loading() {
  const c = useColors();
  return (
    <View accessibilityLabel="טוען" accessibilityRole="progressbar" style={{ padding: 18, gap: 14 }}>
      {[120, 36, 72, 72, 72].map((h, i) => (
        <View key={i} style={{ height: h, borderRadius: 12, backgroundColor: c.soft }} />
      ))}
    </View>
  );
}

/** Error and empty states: what happened, and what can be done. */
export function Message({ title, text, onRetry }: { title: string; text: string; onRetry?: () => void }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28, gap: 10 }}>
      <T size={24} weight="head" center accessibilityRole="header">{title}</T>
      <T center color={c.mut}>{text}</T>
      {onRetry && (
        <Press onPress={onRetry} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 24, borderRadius: 12, backgroundColor: c.btn, marginTop: 6 }}>
          <T weight="bold" color={c.onBtn}>נסה שוב</T>
        </Press>
      )}
    </View>
  );
}
