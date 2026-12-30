import { Heebo_400Regular, Heebo_500Medium, Heebo_700Bold } from '@expo-google-fonts/heebo';
import { StackSansHeadline_500Medium } from '@expo-google-fonts/stack-sans-headline';
import { StackSansText_400Regular, StackSansText_500Medium, StackSansText_600SemiBold } from '@expo-google-fonts/stack-sans-text';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Slot, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Loading } from '../components/ScreenState';
import { useColors } from '../theme';

export default function Root() {
  const c = useColors();
  const scheme = useColorScheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const [loaded, failed] = useFonts({
    Heebo_400Regular, Heebo_500Medium, Heebo_700Bold,
    StackSansHeadline_500Medium, StackSansText_400Regular, StackSansText_500Medium, StackSansText_600SemiBold,
  });

  // The phone gets right to left from the expo-localization settings in app.json.
  // The browser preview needs it on the page itself.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'he';
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider value={{ ...base, colors: { ...base.colors, primary: c.act, background: c.bg, card: c.bg, text: c.ink, border: c.line } }}>
        {/* if a font fails to load the app still opens, with the system font */}
        {loaded || failed ? <Slot /> : <Loading />}
        <StatusBar style="auto" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
