import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import content from '../../content/concepts.he.json';
import { companyProvider, type CompanyProvider } from '../data/provider';
import { useStored } from '../data/store';
import type { Company } from '../data/types';
import { billions, hebrewDate, ltr, percent } from '../logic/format';
import { buildFlow, buildItems, companyContent, displayName, isStale, ORDER, type MetricId } from '../logic/numbers';
import { useColors } from '../theme';
import { ExplainSheet } from './ExplainSheet';
import { FlowChart } from './FlowChart';
import { MetricRow } from './MetricRow';
import { Press } from './Press';
import { Loading, Message } from './ScreenState';
import { T } from './T';
import { Button, Card, Hero, Icon, ICONS, Screen, Section, Segmented } from './ui';

type State = { status: 'loading' | 'error' | 'empty' } | { status: 'ready'; company: Company };

export function CompanyScreen({ ticker, provider = companyProvider }: { ticker: string; provider?: CompanyProvider }) {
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
      <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: 40 }}>
        {state.status === 'loading' ? <Loading />
          : state.status === 'error' ? <Message title="לא הצלחנו לטעון את הנתונים" text="בדוק את החיבור ונסה שוב." onRetry={retry} />
            : <Message title="אין נתונים לחברה הזאת" text="לא נמצאו דוחות שנתיים." />}
        <View style={{ padding: 16, paddingBottom: 110 }}><Button label="לכל החברות" ghost onPress={back} /></View>
      </View>
    );
  }
  return <Ready company={state.company} saved={provider.savedCopy} />;
}

const back = () => router.setParams({ t: '' });

function Ready({ company, saved }: { company: Company; saved: boolean }) {
  const c = useColors();
  const [open, setOpen] = useState<MetricId | null>(null);
  const [term, setTerm] = useState<string | null>(null);
  const [deep, setDeep] = useState(false);
  const [price, setPrice] = useState(200);
  const [group, setGroup] = useState('0');
  const [seen, setSeen] = useStored<string[]>(`seen.${company.ticker}`, []);
  const [watch, setWatch] = useStored<string[]>('watch', ['AAPL', 'MSFT', 'KO']);

  const items = buildItems(company);
  const flow = buildFlow(company);
  const name = displayName(company);
  const watched = watch.includes(company.ticker);
  const m = company.current.metrics;

  const pick = (id: MetricId) => {
    setTerm(null);
    setOpen(id);
    if (!seen.includes(id)) setSeen([...seen, id]);
  };
  const close = () => { setOpen(null); setTerm(null); };

  const link = company.filing?.url;
  const source = (
    <View>
      <T size={13.5} color={c.mut}>
        מקור: הדוח השנתי של {name} לרשות ניירות הערך של ארצות הברית
        {company.filing ? `, הוגש ב-${hebrewDate(company.filing.filed)}` : ''}. האחוזים והיחסים חושבו מתוכו.
        {saved ? ` הנתונים נשמרו באפליקציה ב-${hebrewDate(company.retrieved)}.` : ''}
      </T>
      {link ? (
        <Press accessibilityRole="link" onPress={() => Linking.openURL(link)} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
          <T size={14.5} weight="semi" color={c.act} style={{ textDecorationLine: 'underline' }}>פתח את הדוח המקורי</T>
        </Press>
      ) : null}
    </View>
  );

  const round = { width: 44, height: 44, borderRadius: 22, backgroundColor: '#ffffff1f', alignItems: 'center', justifyContent: 'center' } as const;
  const stat = (label: string, value: string) => (
    <View style={{ flex: 1, borderRadius: 14, padding: 10, backgroundColor: '#ffffff1f' }}>
      <T size={11.5} color="#ffffffb3">{label}</T>
      <T size={16} weight="head" color="#fff">{value}</T>
    </View>
  );

  const hero = (
    <Hero>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Press onPress={back} style={round} accessibilityLabel="לכל החברות" testID="back"><Icon d={ICONS.back} color="#fff" /></Press>
        <View style={{ flex: 1 }} />
        <Press onPress={() => router.navigate(`/compare?a=${company.ticker}`)} style={round} accessibilityLabel="השוואה לחברה אחרת">
          <Icon d={ICONS.compare} color="#fff" />
        </Press>
        <Press style={[round, watched && { backgroundColor: '#fff' }]} accessibilityState={{ selected: watched }}
          accessibilityLabel={watched ? 'הסר מהחברות שלי' : 'הוסף לחברות שלי'}
          onPress={() => setWatch(watched ? watch.filter((t) => t !== company.ticker) : [...watch, company.ticker])}>
          <Icon d={ICONS.star} color={watched ? '#1c6353' : '#fff'} />
        </Press>
      </View>
      <View>
        <T size={30} weight="head" color="#fff" accessibilityRole="header">{name}</T>
        <T size={13} color="#ffffffb3">{ltr(company.ticker)} · שנה כספית שהסתיימה ב-{hebrewDate(company.current.period_end)}</T>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {stat('הכנסות', billions(m.revenue))}
        {stat('רווח נקי', billions(m.net_income))}
        {company.kind ? stat('תשואה להון', percent(m.roe)) : stat('תזרים חופשי', billions(m.fcf))}
      </View>
    </Hero>
  );

  return (
    <View style={{ flex: 1 }}>
      <Screen hero={hero}>
        {isStale(company.current.period_end, new Date()) && (
          <Card style={{ borderWidth: 2, borderColor: c.ink }}>
            <T weight="semi">ייתכן שהנתונים ישנים: כנראה כבר פורסם דוח שנתי חדש יותר.</T>
          </Card>
        )}
        <Section title="מכל 100 דולר שנכנסו, כמה נשאר?">
          <Card>
            {flow ? (
              <>
                <T size={14} color={c.mut}>לחץ על שורה כדי להבין מה היא אומרת.</T>
                <FlowChart rows={flow} onPick={pick} />
              </>
            ) : (
              <T color={c.mut}>
                {company.kind ? 'בעסק פיננסי או בנדל"ן התרשים הזה היה מטעה, ולכן הוא לא מוצג.' : 'הדוח הזה לא מתחלק לתרשים בלי להטעות (למשל כשהכנסות אחרות גדולות מהמס), ולכן הוא לא מוצג.'}
              </T>
            )}
          </Card>
        </Section>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: c.soft, overflow: 'hidden' }}>
            <View style={{ height: '100%', width: `${(seen.length / ORDER.length) * 100}%`, backgroundColor: c.act }} />
          </View>
          <T size={13.5} color={c.mut}>פתחת {seen.length} מתוך {ORDER.length}</T>
        </View>

        <Section title="עשרת המספרים">
          <Segmented options={[['0', 'רווחים'], ['1', 'למניה'], ['2', 'חוסן']]} value={group} onChange={setGroup} />
          <Card style={{ paddingVertical: 2 }}>
            <T size={13.5} color={c.mut} style={{ paddingTop: 10 }}>{content.groups[Number(group)]}. לחץ על מספר להסבר.</T>
            {items.filter((it) => it.group === Number(group)).map((it, n) => (
              <MetricRow key={it.id} item={it} first={n === 0} seen={seen.includes(it.id)} onPress={() => pick(it.id)} />
            ))}
          </Card>
        </Section>

        <Button label="יש לך שאלה? שאל את המדריך" onPress={() => router.navigate(`/ai?about=${company.ticker}`)} />
        <View>
          {source}
          <T size={13.5} color={c.mut}>
            {companyContent(company) ? '' : 'לחברה הזאת אין עדיין טקסט "מה זה אומר כאן". '}
            כלי ללימוד בלבד: הוא מסביר מושגים ולא מביע דעה על המניה.
          </T>
        </View>
      </Screen>

      <ExplainSheet items={items} open={open} term={term} deep={deep} price={price} eps={company.current.metrics.eps}
        source={source} onDeep={setDeep} onPrice={setPrice} onMetric={pick} onTerm={setTerm} onClose={close} />
    </View>
  );
}
