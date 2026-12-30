import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { T } from '../../components/T';
import { BackHeader, Card, Chip, Screen, Section } from '../../components/ui';
import { DIRECTORY, directoryEntry } from '../../data/directory';
import { SAVED } from '../../data/saved';
import { hebrewDate, ltr } from '../../logic/format';
import { buildItems } from '../../logic/numbers';
import { useColors } from '../../theme';

export default function Compare() {
  const c = useColors();
  const params = useLocalSearchParams<{ a?: string }>();
  const [pair, setPair] = useState(['AAPL', 'MSFT']);
  useEffect(() => {
    const a = params.a;
    if (a && SAVED[a]) setPair((p) => [a, p.find((x) => x !== a)!]);
  }, [params.a]);

  const companies = pair.map((t) => SAVED[t]);
  const items = companies.map(buildItems);

  const picker = (side: number) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
      {DIRECTORY.filter((d) => d.ticker !== pair[1 - side]).map((d) => (
        <Chip key={d.ticker} label={d.ticker} on={d.ticker === pair[side]} onPress={() => setPair(pair.map((x, i) => (i === side ? d.ticker : x)))} />
      ))}
    </ScrollView>
  );

  return (
    <Screen>
      <BackHeader to="/tools" label="לכלים" />
      <Section eyebrow="Compare" title="שתי חברות, זו לצד זו">
        {picker(0)}
        {picker(1)}
        <Card>
          <View style={{ flexDirection: 'row', gap: 10, paddingBottom: 10 }}>
            {pair.map((t, i) => (
              <View key={t} style={{ flex: 1 }}>
                <T size={18} weight="head">{directoryEntry(t)!.name}</T>
                <T size={12} color={c.mut}>{ltr(t)} · שנה עד {hebrewDate(companies[i].current.period_end)}</T>
              </View>
            ))}
          </View>
          {items[0].filter((i) => i.id !== 'pe').map((it) => (
            <View key={it.id} style={{ borderTopWidth: 1, borderColor: c.line, paddingVertical: 10 }}>
              <T size={13} color={c.mut}>{it.text.he} · {it.text.en}</T>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {items.map((list, i) => (
                  <T key={i} size={16} weight="head" style={{ flex: 1 }}>{list.find((x) => x.id === it.id)!.value}</T>
                ))}
              </View>
            </View>
          ))}
        </Card>
        <T size={13.5} color={c.mut}>
          מקור: הדוחות השנתיים ל-SEC. השנים הכספיות של החברות לא תמיד חופפות, וענפים שונים נראים שונה. מספר גדול יותר לא אומר שהמניה עדיפה.
        </T>
      </Section>
    </Screen>
  );
}
