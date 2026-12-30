import { router } from 'expo-router';
import { View } from 'react-native';

import { Press } from '../../components/Press';
import { T } from '../../components/T';
import { Icon, ICONS, Screen, Section } from '../../components/ui';
import { useColors } from '../../theme';

const GROUPS = [
  {
    eyebrow: 'Research', title: 'מחקר', tools: [
      { to: '/company', he: 'חברה', text: 'דוח, מוסבר', icon: ICONS.company },
      { to: '/compare', he: 'השוואה', text: 'שתיים זו לצד זו', icon: ICONS.compare },
      { to: '/screener', he: 'מיון חברות', text: 'לפי נתון מהדוח', icon: ICONS.filter },
    ],
  },
  {
    eyebrow: 'Calculators', title: 'מחשבונים', tools: [
      { to: '/compound', he: 'ריבית דריבית', text: 'חיסכון לאורך זמן', icon: ICONS.grow },
      { to: '/sizer', he: 'גודל פוזיציה', text: 'כמה מניות לסיכון', icon: ICONS.calc },
      { to: '/mine?view=paper', he: 'תיק דמה', text: 'לתרגל בלי כסף', icon: ICONS.wallet },
    ],
  },
] as const;

export default function Tools() {
  const c = useColors();
  return (
    <Screen>
      {GROUPS.map((g) => (
        <Section key={g.title} eyebrow={g.eyebrow} title={g.title}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {g.tools.map((t) => (
              <Press key={t.he} onPress={() => router.navigate(t.to)} testID={`tool-${t.he}`}
                style={{ flexBasis: '30%', flexGrow: 1, minHeight: 124, borderRadius: 16, padding: 12, gap: 6, backgroundColor: c.card }}>
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.mint, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d={t.icon} color={c.act} />
                </View>
                <T size={14.5} weight="bold">{t.he}</T>
                <T size={12} color={c.mut} style={{ lineHeight: 16 }}>{t.text}</T>
              </Press>
            ))}
          </View>
        </Section>
      ))}
      <T size={13} color={c.mut}>הכול פתוח: בלי פרסומות, בלי תוכן נעול ובלי הרשמה.</T>
    </Screen>
  );
}
