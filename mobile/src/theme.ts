import { useColorScheme } from 'react-native';

// The colours of the approved prototype.
const light = {
  bg: '#ffffff', ink: '#1b1a17', mut: '#5f5b52', line: '#dedad0', soft: '#f6f4ee',
  coin: '#ffcb3d', on: '#1b1a17', act: '#1f3fe0', onAct: '#ffffff', onCoinLink: '#17309f',
};
const dark: typeof light = {
  bg: '#15140f', ink: '#f6f3ea', mut: '#b9b3a4', line: '#38352b', soft: '#201e17',
  coin: '#f2ba2c', on: '#1b1a17', act: '#9db0ff', onAct: '#10122a', onCoinLink: '#17309f',
};
export type Colors = typeof light;
export const useColors = (): Colors => (useColorScheme() === 'dark' ? dark : light);

export const fonts = {
  regular: 'Assistant_400Regular',
  semi: 'Assistant_600SemiBold',
  bold: 'Assistant_700Bold',
  head: 'Rubik_700Bold',
} as const;
