import { useColorScheme } from 'react-native';

// Deep green into lime, off-white pages, white cards, near-black buttons.
const light = {
  bg: '#f7f6f5', card: '#ffffff', ink: '#1e1e1e', mut: '#66645f', line: '#1e1e1e17', soft: '#eeedea',
  act: '#1c6353', onAct: '#ffffff', mid: '#5e9c86', sage: '#b9d3c9', mint: '#e9f0ed', btn: '#1e1e1e', onBtn: '#ffffff',
};
const dark: typeof light = {
  bg: '#0e1412', card: '#18201d', ink: '#f2f1ee', mut: '#a3aca7', line: '#ffffff1a', soft: '#222b27',
  act: '#8fd3b8', onAct: '#0c1d17', mid: '#5e9c86', sage: '#35574a', mint: '#1f2f29', btn: '#f2f1ee', onBtn: '#141414',
};
export type Colors = typeof light;
export const useColors = (): Colors => (useColorScheme() === 'dark' ? dark : light);

/** The same in light and dark: white text sits on it. */
export const HERO = ['#0e4033', '#1c6353', '#4f8f6b'] as const;
export const GLOW = '#c4e86b';
export const radius = { s: 10, m: 16, l: 22 } as const;

/** Stack Sans has no Hebrew letters, so Hebrew is set in Heebo and Latin text and numbers in Stack Sans. */
export const fonts = {
  regular: ['Heebo_400Regular', 'StackSansText_400Regular'],
  semi: ['Heebo_500Medium', 'StackSansText_500Medium'],
  bold: ['Heebo_700Bold', 'StackSansText_600SemiBold'],
  head: ['Heebo_500Medium', 'StackSansHeadline_500Medium'],
} as const;
