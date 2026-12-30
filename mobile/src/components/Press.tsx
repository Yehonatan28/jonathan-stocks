import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

/** Every press answers at once: the control dims while the finger is on it. */
export function Press({ style, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" {...rest} style={({ pressed }) => [style, pressed && { opacity: 0.55 }]} />;
}
