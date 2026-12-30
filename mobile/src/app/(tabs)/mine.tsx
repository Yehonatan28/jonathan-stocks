import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Press } from '../../components/Press';
import { T } from '../../components/T';
import { Button, Card, Icon, ICONS, inputStyle, Screen, Section } from '../../components/ui';
import { directoryEntry } from '../../data/directory';
import { useStored } from '../../data/store';
import { ltr, num, percent, usd } from '../../logic/format';
import { positionSize } from '../../logic/position';
import { useColors } from '../../theme';

export default function Mine() {
  const c = useColors();
  const [watch, setWatch] = useStored<string[]>('watch', ['AAPL', 'MSFT', 'KO']);
  const [removed, setRemoved] = useState<string[] | null>(null);
  return (
    <Screen>
      <Section eyebrow="My list" title="החברות שלי">
        <Card style={{ paddingVertical: 2 }}>
          {watch.map((t, i) => (
            <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
              <Press onPress={() => router.navigate(`/company?t=${t}`)} style={{ flex: 1, minHeight: 56, justifyContent: 'center' }}>
                <T weight="bold">{directoryEntry(t)?.name ?? t}</T>
                <T size={13} color={c.mut}>{ltr(t)}</T>
              </Press>
              <Press onPress={() => { setRemoved(watch); setWatch(watch.filter((x) => x !== t)); }} accessibilityLabel={`הסר את ${t}`}
                style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <T size={18} color={c.mut} center>✕</T>
              </Press>
            </View>
          ))}
          {!watch.length && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 16 }}>
              <Icon d={ICONS.star} color={c.mut} />
              <T color={c.mut} style={{ flex: 1 }}>הרשימה ריקה. פתח חברה ולחץ על הכוכב.</T>
            </View>
          )}
        </Card>
        {removed ? <Button label="ביטול ההסרה" ghost onPress={() => { setWatch(removed); setRemoved(null); }} /> : null}
      </Section>

      <Calculator />

      <Section eyebrow="About" title="חשוב לדעת">
        <Card style={{ gap: 8 }}>
          <T size={14.5}>האפליקציה מסבירה ולא מביעה דעה. אין בה המלצות, ציונים למניות או מחירי יעד.</T>
          <T size={14.5}>מה שאתה שומר נשאר בטלפון הזה. אין הרשמה.</T>
          <T size={14.5}>נתוני החברות: דוחות שנתיים מ-SEC EDGAR. נתוני השוק במסך "היום": דמה.</T>
        </Card>
      </Section>
    </Screen>
  );
}

function Calculator() {
  const c = useColors();
  const [form, setForm] = useState({ account: '10000', risk: '1', entry: '50', stop: '46' });
  const n = (s: string) => Number(s.replace(/,/g, ''));
  const out = positionSize(n(form.account), n(form.risk), n(form.entry), n(form.stop));
  const field = (key: keyof typeof form, label: string) => (
    <View style={{ flexBasis: '47%', flexGrow: 1, gap: 4 }}>
      <T size={13} weight="semi">{label}</T>
      <TextInput value={form[key]} onChangeText={(v) => setForm({ ...form, [key]: v })} keyboardType="decimal-pad"
        accessibilityLabel={label} style={[inputStyle(c), { textAlign: 'left' }]} />
    </View>
  );
  const row = (label: string, value: string) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
      <T size={14.5}>{label}</T>
      <T size={14.5} weight="bold">{value}</T>
    </View>
  );
  return (
    <Section eyebrow="Position size" title="כמה מניות מתאימות לסיכון שלי?">
      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {field('account', 'גודל החשבון ($)')}
          {field('risk', 'סיכון לעסקה (%)')}
          {field('entry', 'מחיר כניסה ($)')}
          {field('stop', 'מחיר סטופ ($)')}
        </View>
        {out ? (
          <View style={{ borderRadius: 14, padding: 14, gap: 4, backgroundColor: c.mint }}>
            <T size={13} color={c.mut}>מספר מניות</T>
            <T size={32} weight="head" testID="shares">{num(out.shares, 0)}</T>
            {row('עלות הפוזיציה', usd(out.cost))}
            {row('הפסד אם הסטופ מתממש', usd(out.loss))}
            {row('חלק מהחשבון', percent(out.share))}
            {out.capped ? <T size={13}>הוגבל לגודל החשבון: בלי מינוף.</T> : null}
          </View>
        ) : (
          <T size={14} color={c.mut}>מלא מספרים חיוביים, ומחיר סטופ שונה ממחיר הכניסה.</T>
        )}
        <T size={13} color={c.mut}>חישוב בלבד: (חשבון × אחוז סיכון) חלקי המרחק לסטופ. פער מחיר יכול להגדיל את ההפסד מעבר לזה. המחירים הם שלך, לא מהשוק.</T>
      </Card>
    </Section>
  );
}
