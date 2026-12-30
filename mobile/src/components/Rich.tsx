import type { ComponentProps } from 'react';

import { parse } from '../logic/richtext';
import { useColors } from '../theme';
import { T } from './T';

type Props = ComponentProps<typeof T> & { children: string; onTerm: (id: string) => void; linkColor?: string };

/** Text in which every [[id|term]] can be pressed. */
export function Rich({ children, onTerm, linkColor, ...props }: Props) {
  const c = useColors();
  return (
    <T {...props}>
      {parse(children).map((s, i) =>
        s.id ? (
          <T key={i} {...props} weight="semi" color={linkColor ?? c.act} accessibilityRole="link"
            onPress={() => onTerm(s.id!)} style={{ textDecorationLine: 'underline' }}>
            {s.text}
          </T>
        ) : (
          s.text
        ),
      )}
    </T>
  );
}
