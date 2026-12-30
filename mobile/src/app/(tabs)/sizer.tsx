import { useState } from 'react';
import { View } from 'react-native';

import { T } from '../../components/T';
import { BackHeader, Card, NumberField, Row, Screen, Section, toNumber } from '../../components/ui';
import { num, percent, usd } from '../../logic/format';
import { positionSize } from '../../logic/position';
import { useColors } from '../../theme';

export default function Sizer() {
  const c = useColors();
  const [form, setForm] = useState({ account: '10000', risk: '1', entry: '50', stop: '46' });
  const out = positionSize(toNumber(form.account), toNumber(form.risk), toNumber(form.entry), toNumber(form.stop));
  const field = (key: keyof typeof form, label: string) => <NumberField label={label} value={form[key]} onChange={(v) => setForm({ ...form, [key]: v })} />;
  return (
    <Screen>
      <BackHeader to="/tools" label="לכלים" />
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
              <Row label="עלות הפוזיציה" value={usd(out.cost)} />
              <Row label="הפסד אם הסטופ מתממש" value={usd(out.loss)} />
              <Row label="חלק מהחשבון" value={percent(out.share)} />
              {out.capped ? <T size={13}>הוגבל לגודל החשבון: בלי מינוף.</T> : null}
            </View>
          ) : (
            <T size={14} color={c.mut}>מלא מספרים חיוביים, ומחיר סטופ שונה ממחיר הכניסה.</T>
          )}
          <T size={13} color={c.mut}>חישוב בלבד: (חשבון × אחוז סיכון) חלקי המרחק לסטופ. פער מחיר יכול להגדיל את ההפסד מעבר לזה. המחירים הם שלך, לא מהשוק.</T>
        </Card>
      </Section>
    </Screen>
  );
}
