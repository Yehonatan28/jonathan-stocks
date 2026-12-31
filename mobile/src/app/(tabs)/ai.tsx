import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Press } from '../../components/Press';
import { T } from '../../components/T';
import { Chip, Hero, Icon, ICONS, inputStyle, TAB_SPACE } from '../../components/ui';
import { ask, engine, type Answer, type Engine } from '../../data/assistant';
import { directoryEntry } from '../../data/directory';
import { useColors } from '../../theme';

type Message = { mine: true; text: string } | ({ mine: false } & Answer);

export default function Guide() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { about } = useLocalSearchParams<{ about?: string }>();
  const company = about ? directoryEntry(about) : undefined;
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [partial, setPartial] = useState('');
  const [by, setBy] = useState<Engine | null>(null);
  const stop = useRef<AbortController | null>(null);
  useEffect(() => { engine().then(setBy); }, []);
  const scroll = useRef<ScrollViewInstance>(null);

  const send = async (question: string) => {
    const q = question.trim();
    if (q.length < 3 || busy) return;
    setText('');
    setBusy(true);
    const history = messages.map((m) => ({ role: m.mine ? 'user' as const : 'assistant' as const, content: m.text }));
    setMessages((m) => [...m, { mine: true, text: q }]);
    stop.current = new AbortController();
    const a = await ask(q, { history, signal: stop.current.signal, onText: setPartial });
    setMessages((m) => [...m, { mine: false, ...a }]);
    setPartial('');
    setBusy(false);
  };

  const name = company?.he ?? 'אפל';
  const suggestions = [`מה ההכנסות של ${name}?`, `מה תזרים המזומנים של ${name}?`, 'מה זה מכפיל רווח?', 'כדאי לי לקנות?'];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ paddingBottom: 12 }}>
        <Hero>
          <T size={28} weight="head" color="#fff" accessibilityRole="header">המדריך החכם</T>
          <T size={14.5} color="#ffffffd9">אני מסביר מושגים ודוחות, עם מקור לכל תשובה. אני לא ממליץ מה לקנות.</T>
        </Hero>
        <View style={{ width: '100%', maxWidth: 640, alignSelf: 'center', padding: 16, gap: 10 }}>
          <T size={12.5} color={c.mut}>
            {by === 'claude' ? 'אפשר לשאול בחופשיות. השאלה נשלחת ל-Claude ומשתמשת במכסה של חשבון ה-Claude שלך. אל תכתוב בה פרטים אישיים.'
              : by === 'server' ? 'השאלה שלך נשלחת לשרת ול-Google Gemini. אל תכתוב בה פרטים אישיים.'
                : by === 'local' ? 'כרגע בלי שרת: התשובות נבנות בטלפון מהמילון ומהדוחות, בלי AI. שום דבר לא נשלח החוצה.' : ' '}
          </T>
          {messages.map((m, i) => (m.mine ? (
            <View key={i} style={{ alignSelf: 'flex-start', maxWidth: '85%', backgroundColor: c.btn, borderRadius: 18, borderTopStartRadius: 4, padding: 12 }}>
              <T color={c.onBtn}>{m.text}</T>
            </View>
          ) : (
            <View key={i} style={{ alignSelf: 'flex-end', maxWidth: '92%', backgroundColor: c.card, borderRadius: 18, borderTopEndRadius: 4, padding: 14, gap: 8 }}>
              <T>{m.text}</T>
              {m.note ? <T size={13} color={c.mut}>{m.note}</T> : null}
              <T size={12} color={c.mut}>
                {m.by === 'claude' ? 'AI · Claude · ייתכנו טעויות' : m.by === 'ai' ? 'AI · Google Gemini · ייתכנו טעויות' : 'מהמילון ומהדוחות'}
                {m.sources.length ? ` · מקור: ${m.sources.join(', ')}` : ''}
              </T>
            </View>
          )))}
          {busy && (
            <View style={{ alignSelf: 'flex-end', maxWidth: '92%', backgroundColor: c.card, borderRadius: 18, borderTopEndRadius: 4, padding: 14, gap: 8 }}
              accessibilityLiveRegion="polite">
              {partial ? <T>{partial}</T> : <ActivityIndicator color={c.act} />}
              {by !== 'local' && <Chip label="עצור" onPress={() => stop.current?.abort()} />}
            </View>
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
            {suggestions.map((s) => <Chip key={s} label={s} onPress={() => send(s)} />)}
          </View>
        </View>
      </ScrollView>
      <View style={{ width: '100%', maxWidth: 640, alignSelf: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: TAB_SPACE - 14 + insets.bottom }}>
        <TextInput value={text} onChangeText={setText} onSubmitEditing={() => send(text)} returnKeyType="send" maxLength={500}
          placeholder="כתוב שאלה…" placeholderTextColor={c.mut} accessibilityLabel="שאלה" style={[inputStyle(c), { flex: 1 }]} />
        <Press onPress={() => send(text)} accessibilityLabel="שלח" testID="send"
          style={{ width: 50, height: 50, borderRadius: 12, backgroundColor: c.btn, alignItems: 'center', justifyContent: 'center' }}>
          <Icon d={ICONS.send} color={c.onBtn} />
        </Press>
      </View>
    </KeyboardAvoidingView>
  );
}
