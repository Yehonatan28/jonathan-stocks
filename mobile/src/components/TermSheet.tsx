import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import content from '../../content/concepts.he.json';
import { ltr } from '../logic/format';
import type { Text } from '../logic/numbers';
import { useColors } from '../theme';
import { Rich } from './Rich';
import { T } from './T';
import { Button } from './ui';

export const GLOSSARY = { ...content.terms, ...content.concepts } as unknown as Record<string, Text>;

/** One term from the glossary; a term inside it opens in the same sheet. */
export function TermSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState(id);
  useEffect(() => setCurrent(id), [id]);
  const term = current ? GLOSSARY[current] : null;
  return (
    <Modal visible={id != null} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={{ ...StyleSheet.absoluteFill, backgroundColor: '#0008' }} onPress={onClose} accessibilityLabel="סגור" />
        <View style={[s.sheet, { backgroundColor: c.card, paddingBottom: 16 + insets.bottom }]} accessibilityViewIsModal>
          {term && (
            <ScrollView contentContainerStyle={{ padding: 20, gap: 10 }}>
              <T size={26} weight="head" accessibilityRole="header">{term.he}</T>
              <T size={14} color={c.mut}>{ltr(term.en)}</T>
              <Rich onTerm={setCurrent}>{term.s}</Rich>
              {term.x ? (
                <View style={{ borderRadius: 14, padding: 14, backgroundColor: c.mint }}>
                  <T weight="bold">מה זה לא אומר</T>
                  <Rich onTerm={setCurrent}>{term.x}</Rich>
                </View>
              ) : null}
              <Button label="הבנתי" onPress={onClose} />
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  sheet: { maxHeight: '85%', borderTopStartRadius: 24, borderTopEndRadius: 24, width: '100%', maxWidth: 640, alignSelf: 'center' },
});
