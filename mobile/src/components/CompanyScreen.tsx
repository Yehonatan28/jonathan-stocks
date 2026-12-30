import * as Linking from 'expo-linking';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import content from '../../content/concepts.he.json';
import { companyProvider, type CompanyProvider } from '../data/provider';
import type { Company } from '../data/types';
import { hebrewDate, ltr } from '../logic/format';
import { buildFlow, buildItems, companyContent, displayName, isStale, ORDER, type MetricId } from '../logic/numbers';
import { useColors } from '../theme';
import { ExplainSheet } from './ExplainSheet';
import { FlowChart } from './FlowChart';
import { MetricRow } from './MetricRow';
import { Press } from './Press';
import { Loading, Message } from './ScreenState';
import { T } from './T';

type State = { status: 'loading' | 'error' | 'empty' } | { status: 'ready'; company: Company };

export function CompanyScreen({ ticker = 'AAPL', provider = companyProvider }: { ticker?: string; provider?: CompanyProvider }) {
  const c = useColors();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    provider.get(ticker).then(
      (company) => live && setState(company ? { status: 'ready', company } : { status: 'empty' }),
      () => live && setState({ status: 'error' }),
    );
    return () => { live = false; };
  }, [ticker, provider, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  if (state.status !== 'ready') {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        {state.status === 'loading' ? <Loading />
          : state.status === 'error' ? <Message title="לא הצלחנו לטעון את הנתונים" text="בדוק את החיבור ונסה שוב." onRetry={retry} />
            : <Message title="אין נתונים לחברה הזאת" text="לא נמצאו דוחות שנתיים." />}
      </View>
    );
  }
  return <Ready company={state.company} saved={provider.savedCopy} />;
}

function Ready({ company, saved }: { company: Company; saved: boolean }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<MetricId | null>(null);
  const [term, setTerm] = useState<string | null>(null);
  const [deep, setDeep] = useState(false);
  const [price, setPrice] = useState(200);
  const [seen, setSeen] = useState<MetricId[]>([]);

  const items = buildItems(company);
  const flow = buildFlow(company);
  const name = displayName(company);

  const pick = (id: MetricId) => {
    setTerm(null);
    setOpen(id);
    setSeen((s) => (s.includes(id) ? s : [...s, id]));
  };
  const close = () => { setOpen(null); setTerm(null); };

  const link = company.filing?.url;
  const source = (
    <View>
      <T size={14.5} color={c.mut}>
        מקור: הדוח השנתי ({ltr('10-K')}) של {name} ל-{ltr('SEC')}
        {company.filing ? `, הוגש ב-${hebrewDate(company.filing.filed)}` : ''}. האחוזים והיחסים חושבו מתוכו.
        {saved ? ` הנתונים נשמרו באפליקציה ב-${hebrewDate(company.retrieved)}.` : ''}
      </T>
      {link ? (
        <Press accessibilityRole="link" onPress={() => Linking.openURL(link)} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
          <T size={15} weight="semi" color={c.act} style={{ textDecorationLine: 'underline' }}>פתח את הדוח באתר {ltr('SEC')}</T>
        </Press>
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
        <View style={{ backgroundColor: c.coin }}>
          <View style={[s.wrap, { paddingTop: insets.top + 16, paddingBottom: 18 }]}>
            <T size={15} color={c.on}>{name}, השנה הכספית שהסתיימה ב-{hebrewDate(company.current.period_end)}</T>
            <T size={28} weight="head" color={c.on} style={{ marginVertical: 6 }} accessibilityRole="header">מכל 100 דולר שנכנסו, כמה נשאר?</T>
            {flow ? (
              <>
                <T color={c.on}>לחץ על שורה כדי להבין מה היא אומרת.</T>
                <FlowChart rows={flow} onPick={pick} />
              </>
            ) : (
              <T color={c.on}>אין מספיק נתונים בדוח כדי לצייר את התרשים.</T>
            )}
          </View>
        </View>

        <View style={s.wrap}>
          {isStale(company.current.period_end, new Date()) && (
            <View style={[s.banner, { borderColor: c.ink }]}>
              <T weight="semi">ייתכן שהנתונים ישנים: כנראה כבר פורסם דוח שנתי חדש יותר.</T>
            </View>
          )}
          <View style={s.progress}>
            <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: c.line, overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${(seen.length / ORDER.length) * 100}%`, backgroundColor: c.act }} />
            </View>
            <T size={14.5} color={c.mut}>פתחת {seen.length} מתוך {ORDER.length}</T>
          </View>

          {content.groups.map((g, i) => (
            <View key={g} style={{ marginTop: 18 }}>
              <T size={22} weight="head" style={{ marginBottom: 6 }} accessibilityRole="header">{g}</T>
              {items.filter((it) => it.group === i).map((it) => (
                <MetricRow key={it.id} item={it} seen={seen.includes(it.id)} onPress={() => pick(it.id)} />
              ))}
            </View>
          ))}

          <View style={{ marginTop: 24, paddingTop: 14, borderTopWidth: 1, borderColor: c.line }}>
            {source}
            <T size={14.5} color={c.mut}>
              {companyContent(company) ? '' : 'אין עדיין טקסט "מה זה אומר כאן" לשנה הזאת. '}
              אב טיפוס ללימוד בלבד: הוא מסביר מושגים ולא מביע דעה על המניה.
            </T>
          </View>
        </View>
      </ScrollView>

      <ExplainSheet items={items} open={open} term={term} deep={deep} price={price} eps={company.current.metrics.eps}
        source={source} onDeep={setDeep} onPrice={setPrice} onMetric={pick} onTerm={setTerm} onClose={close} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 16 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  banner: { borderWidth: 2, borderRadius: 12, padding: 12, marginTop: 14 },
});
