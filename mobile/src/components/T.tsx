import { Children, type ReactNode } from 'react';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';

import { fonts, useColors } from '../theme';

type Props = TextProps & {
  size?: number;
  weight?: keyof typeof fonts;
  color?: string;
  center?: boolean;
};

const HEBREW = /[\u0590-\u05FF]/;
const hasHebrew = (node: ReactNode): boolean =>
  Children.toArray(node).some((n) => typeof n === 'string' && HEBREW.test(n));

/** All text in the app: Hebrew direction, one font per script, and the system's text size. */
export function T({ size = 16, weight = 'regular', color, center, style, children, ...rest }: Props) {
  const c = useColors();
  const base: TextStyle = {
    fontFamily: fonts[weight][hasHebrew(children) ? 0 : 1],
    fontSize: size,
    lineHeight: Math.round(size * (weight === 'head' ? 1.3 : 1.5)),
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
