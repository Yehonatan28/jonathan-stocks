import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Candles } from '../../components/Candles';
import { CandleLab, CompoundLab, FlowLab, OrderLab, PeLab, RiskLab, SliceLab, SpreadLab } from '../../components/Labs';
import { Press } from '../../components/Press';
import { RsiLab } from '../../components/RsiLab';
import { T } from '../../components/T';
import { GLOSSARY, TermSheet } from '../../components/TermSheet';
import { Button, Card, Chip } from '../../components/ui';
import { LESSONS, type Lesson, type Quiz, type Widget } from '../../data/lessons';
import { useStored } from '../../data/store';
import { useColors } from '../../theme';

const WIDGETS: Record<Widget, () => ReactNode> = {
  slice: () => <SliceLab />, flow: () => <FlowLab />, pe: () => <PeLab />, candle: () => <CandleLab />, candles: () => <Candles />,
  rsi: () => <RsiLab />, order: () => <OrderLab />, spread: () => <SpreadLab />, compound: () => <CompoundLab />, risk: () => <RiskLab />,
};

export default function LessonRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const lesson = LESSONS.find((l) => l.id === id) ?? LESSONS[0];
  return <Player key={lesson.id} lesson={lesson} />;
}

function Player({ lesson }: { lesson: Lesson }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [term, setTerm] = useState<string | null>(null);
  const [done, setDone] = useStored<string[]>('lessons.done', []);
  const fade = useRef(new Animated.Value(1)).current;
  const scroll = useRef<ScrollViewInstance>(null);
  const step = lesson.steps[at];
  const last = at === lesson.steps.length - 1;
  const next = LESSONS[LESSONS.indexOf(lesson) + 1];
  const answered = !step.quiz || picked != null;

  // a short fade says "new step"; it is skipped when the phone asks for less motion
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    AccessibilityInfo.isReduceMotionEnabled().then((less) => {
      if (less) return;
      fade.setValue(0);
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    });
  }, [at, fade]);

  const leave = () => { setAt(0); setPicked(null); router.navigate('/learn'); };
  const forward = () => {
    setPicked(null);
    if (!last) return setAt(at + 1);
    if (!done.includes(lesson.id)) setDone([...done, lesson.id]);
    setAt(0);
    if (next) router.setParams({ id: next.id });
    else router.navigate('/learn');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ width: '100%', maxWidth: 640, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: insets.top + 10 }}>
        <Press onPress={leave} accessibilityLabel="סגור את השיעור" testID="close-lesson"
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
          <T size={18} weight="bold" center>✕</T>
        </Press>
        <View style={{ flex: 1, flexDirection: 'row', gap: 4 }} accessibilityLabel={`שלב ${at + 1} מתוך ${lesson.steps.length}`}>
          {lesson.steps.map((_, i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= at ? c.act : c.soft }} />)}
        </View>
      </View>

      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <Animated.View style={{ opacity: fade, width: '100%', maxWidth: 640, alignSelf: 'center', gap: 16 }}>
          <View style={{ gap: 6 }}>
            <T size={13} color={c.mut}>{lesson.title}</T>
            <T size={26} weight="head" accessibilityRole="header">{step.title}</T>
            <T>{step.text}</T>
          </View>
          {step.widget && <Card>{WIDGETS[step.widget]()}</Card>}
          {step.quiz && <QuizBlock quiz={step.quiz} picked={picked} onPick={setPicked} />}
          {step.terms && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {step.terms.map((t) => <Chip key={t} label={GLOSSARY[t].he} onPress={() => setTerm(t)} />)}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <View style={{ width: '100%', maxWidth: 640, alignSelf: 'center', flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingBottom: insets.bottom + 14 }}>
        {at > 0 && <View style={{ flex: 1 }}><Button label="הקודם" ghost onPress={() => { setPicked(null); setAt(at - 1); }} /></View>}
        <View style={{ flex: 2 }}>
          <Button label={!answered ? 'בחר תשובה' : !last ? 'המשך' : next ? `לשיעור הבא: ${next.title}` : 'סיום המסלול'} disabled={!answered} onPress={forward} />
        </View>
      </View>
      <TermSheet id={term} onClose={() => setTerm(null)} />
    </View>
  );
}

function QuizBlock({ quiz, picked, onPick }: { quiz: Quiz; picked: number | null; onPick: (i: number) => void }) {
  const c = useColors();
  return (
    <Card style={{ gap: 10 }}>
      <T weight="bold">{quiz.q}</T>
      {quiz.options.map((o, i) => {
        const right = picked != null && i === quiz.answer;
        const wrong = picked === i && i !== quiz.answer;
        return (
          <Press key={o} onPress={() => onPick(i)} disabled={picked != null} testID={`answer-${i}`} accessibilityState={{ selected: picked === i }}
            style={{ minHeight: 52, borderRadius: 14, borderWidth: 2, paddingHorizontal: 14, paddingVertical: 10, justifyContent: 'center',
              borderColor: right ? '#2f9e6e' : wrong ? '#d0574a' : c.line, backgroundColor: right ? '#2f9e6e22' : wrong ? '#d0574a22' : 'transparent' }}>
            <T weight={right || wrong ? 'bold' : 'regular'}>{right ? '✓ ' : wrong ? '✕ ' : ''}{o}</T>
          </Press>
        );
      })}
      {picked != null && (
        <View style={{ borderRadius: 14, padding: 12, backgroundColor: c.mint }} accessibilityLiveRegion="polite">
          <T weight="bold">{picked === quiz.answer ? 'נכון.' : 'לא בדיוק.'}</T>
          <T size={14.5}>{quiz.why}</T>
        </View>
      )}
    </Card>
  );
}
