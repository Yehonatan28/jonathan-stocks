import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Press } from '../../components/Press';
import { T } from '../../components/T';
import { GLOSSARY, TermSheet } from '../../components/TermSheet';
import { Card, inputStyle, Screen, Section, Segmented } from '../../components/ui';
import { LESSONS } from '../../data/lessons';
import { useStored } from '../../data/store';
import { useColors } from '../../theme';

export default function Learn() {
  const c = useColors();
  const [view, setView] = useState('path');
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <Screen>
        <Section title="ללמוד">
          <Segmented options={[['path', 'המסלול'], ['words', 'מילון']]} value={view} onChange={setView} />
          {view === 'path' ? <Path /> : <Words onOpen={setOpen} color={c.mut} />}
        </Section>
      </Screen>
      <TermSheet id={open} onClose={() => setOpen(null)} />
    </>
  );
}

function Path() {
  const c = useColors();
  const [done] = useStored<string[]>('lessons.done', []);
  const current = LESSONS.find((l) => !done.includes(l.id))?.id;
  return (
    <View style={{ gap: 4 }}>
      <T size={14} color={c.mut}>סיימת {done.length} מתוך {LESSONS.length} שיעורים</T>
      {LESSONS.map((l, i) => {
        const finished = done.includes(l.id);
        const now = l.id === current;
        return (
          <View key={l.id} style={{ flexDirection: 'row', gap: 12 }}>
            {/* the line joins the lessons into one way forward */}
            <View style={{ alignItems: 'center', width: 36 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginTop: 18,
                backgroundColor: finished ? c.act : now ? c.card : c.soft, borderWidth: now ? 2 : 0, borderColor: c.act }}>
                <T size={14} weight="head" color={finished ? c.onAct : c.ink}>{finished ? '✓' : i + 1}</T>
              </View>
              {i < LESSONS.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: finished ? c.act : c.line }} />}
            </View>
            <Press onPress={() => router.navigate(`/lesson?id=${l.id}`)} testID={`lesson-${l.id}`} style={{ flex: 1, paddingVertical: 6 }}>
              <Card style={now ? { borderWidth: 2, borderColor: c.act } : undefined}>
                <T size={17} weight="bold">{l.title}</T>
                <T size={13.5} color={c.mut}>{l.about} · {l.minutes} דקות</T>
              </Card>
            </Press>
          </View>
        );
      })}
    </View>
  );
}

function Words({ onOpen, color }: { onOpen: (id: string) => void; color: string }) {
  const c = useColors();
  const [q, setQ] = useState('');
  const low = q.trim().toLowerCase();
  const found = Object.entries(GLOSSARY)
    .filter(([, t]) => !low || t.he.includes(low) || t.en.toLowerCase().includes(low))
    .sort((a, b) => a[1].he.localeCompare(b[1].he, 'he'));
  return (
    <View style={{ gap: 12 }}>
      <TextInput value={q} onChangeText={setQ} placeholder="חיפוש מושג" placeholderTextColor={color}
        autoCorrect={false} accessibilityLabel="חיפוש מושג" style={inputStyle(c)} />
      <Card style={{ paddingVertical: 2 }}>
        {found.map(([id, t], i) => (
          <Press key={id} onPress={() => onOpen(id)} testID={`term-${id}`}
            style={{ minHeight: 56, justifyContent: 'center', paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
            <T weight="semi">{t.he}</T>
            <T size={12.5} color={c.mut}>{t.en}</T>
          </Press>
        ))}
        {!found.length && <T color={c.mut} style={{ paddingVertical: 14 }}>אין מושג כזה במילון.</T>}
      </Card>
    </View>
  );
}
