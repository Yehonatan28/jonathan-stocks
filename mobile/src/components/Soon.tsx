import { SafeAreaView } from 'react-native-safe-area-context';

import { useColors } from '../theme';
import { Message } from './ScreenState';

export function Soon({ title, text }: { title: string; text: string }) {
  const c = useColors();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <Message title={title} text={`בקרוב. ${text}`} />
    </SafeAreaView>
  );
}
