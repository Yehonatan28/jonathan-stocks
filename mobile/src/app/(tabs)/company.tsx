import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { CompanyScreen } from '../../components/CompanyScreen';
import { Press } from '../../components/Press';
import { T } from '../../components/T';
import { BackHeader, Button, Card, inputStyle, Screen, Section } from '../../components/ui';
import { API_URL } from '../../data/config';
import { searchDirectory } from '../../data/directory';
import { ltr } from '../../logic/format';
import { useColors } from '../../theme';

export default function CompanyTab() {
  const { t } = useLocalSearchParams<{ t?: string }>();
  return t ? <CompanyScreen key={t} ticker={t.toUpperCase()} /> : <Search />;
}

function Search() {
  const c = useColors();
  const [q, setQ] = useState('');
  const found = searchDirectory(q);
  const symbol = q.trim().toUpperCase();
  const open = (t: string) => router.setParams({ t });
  return (
    <Screen>
      <BackHeader to="/tools" label="לכלים" />
      <Section eyebrow="Companies" title="איזו חברה נבין היום?">
        <TextInput value={q} onChangeText={setQ} placeholder="חפש לפי שם או סימול" placeholderTextColor={c.mut}
          autoCorrect={false} autoCapitalize="characters" accessibilityLabel="חיפוש חברה" style={inputStyle(c)} />
        {found.length ? (
          <Card style={{ paddingVertical: 2 }}>
            {found.map((d, i) => (
              <Press key={d.ticker} onPress={() => open(d.ticker)} testID={`company-${d.ticker}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.mint, alignItems: 'center', justifyContent: 'center' }}>
                  <T size={16} weight="head" color={c.act}>{d.name[0]}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <T weight="bold">{d.name}</T>
                  <T size={13} color={c.mut}>{d.he} · {d.sector}</T>
                </View>
                <T size={14} weight="semi" color={c.mut}>{ltr(d.ticker)}</T>
              </Press>
            ))}
          </Card>
        ) : (
          <Card style={{ gap: 10 }}>
            <T weight="bold">לא מצאתי את "{q.trim()}" בחברות השמורות.</T>
            {API_URL && /^[A-Z.\-]{1,6}$/.test(symbol)
              ? <Button label={`חפש את ${symbol} ב-SEC`} onPress={() => open(symbol)} />
              : <T size={14.5} color={c.mut}>בגרסה הזאת יש 20 חברות אמריקאיות בתוך האפליקציה. חברות נוספות יגיעו כשיחובר שרת.</T>}
          </Card>
        )}
      </Section>
    </Screen>
  );
}
