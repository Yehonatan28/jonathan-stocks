import { Platform, Text, type TextProps, type TextStyle } from 'react-native';

import { fonts, useColors } from '../theme';

type Props = TextProps & {
  size?: number;
  weight?: keyof typeof fonts;
  color?: string;
  center?: boolean;
};

/** All text in the app: Hebrew direction, the prototype's fonts, and the system's text size. */
export function T({ size = 17, weight = 'regular', color, center, style, children, ...rest }: Props) {
  const c = useColors();
  const base: TextStyle = {
    fontFamily: fonts[weight],
    fontSize: size,
    lineHeight: Math.round(size * (weight === 'head' ? 1.25 : 1.5)),
    color: color ?? c.ink,
    textAlign: center ? 'center' : undefined,
  };
  // The invisible right-to-left mark makes a line that opens with an English word ("Apple, ...")
  // still read right to left, on iOS, Android and the browser alike.
  return (
    <Text {...rest} style={[base, Platform.OS === 'ios' && { writingDirection: 'rtl' }, style]}>
      {RLM}
      {children}
    </Text>
  );
}

const RLM = '\u200F';
