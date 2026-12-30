import Slider from '@react-native-community/slider';
import { View } from 'react-native';

import { ltr, num, peRatio, usd } from '../logic/format';
import { useColors } from '../theme';
import { Press } from './Press';
import { T } from './T';

export const PRICE_MIN = 5;
export const PRICE_MAX = 1000;
export const clampPrice = (x: number) => Math.min(PRICE_MAX, Math.max(PRICE_MIN, x));

/** The P/E with a price the user sets. No market price is shown anywhere. */
export function PriceControl({ eps, price, onChange }: { eps: number | null; price: number; onChange: (p: number) => void }) {
  const c = useColors();
  const pe = peRatio(price, eps);
  if (pe == null) return <T>אין מכפיל: {eps == null ? 'הרווח למניה לא ידוע' : 'החברה לא הרוויחה בשנה הזאת, ולמכפיל על הפסד אין משמעות'}.</T>;
  const step = (d: number, label: string) => (
    <Press onPress={() => onChange(clampPrice(price + d))} accessibilityLabel={label}
      style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
      <T size={24} weight="bold" center>{d > 0 ? '+' : '−'}</T>
    </Press>
  );
  const line = (label: string, value: string, strong = false) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderBottomWidth: strong ? 0 : 1, borderColor: c.line }}>
      <T weight={strong ? 'bold' : 'regular'} style={{ flexShrink: 1 }}>{label}</T>
      <T weight={strong ? 'bold' : 'regular'}>{value}</T>
    </View>
  );
  return (
    <View>
      <T size={15} color={c.mut}>מחיר מניה להמחשה, לא מחיר שוק</T>
      {/* the price grows from left to right, like the numbers */}
      <View style={{ direction: 'ltr', flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 }}>
        {step(-5, 'הורד מחיר ב-5 דולר')}
        <Slider style={{ flex: 1, height: 48 }} minimumValue={PRICE_MIN} maximumValue={PRICE_MAX} step={5} value={price}
          onValueChange={onChange} minimumTrackTintColor={c.act} maximumTrackTintColor={c.line} thumbTintColor={c.act}
          accessibilityLabel="מחיר מניה להמחשה" />
        {step(5, 'העלה מחיר ב-5 דולר')}
      </View>
      <View style={{ backgroundColor: c.soft, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6 }}>
        {line('מחיר שבחרת', usd(price))}
        {line('חלקי רווח למניה', usd(eps))}
        {line('מכפיל רווח', num(pe), true)}
      </View>
      <T style={{ marginTop: 8 }} accessibilityLiveRegion="polite">
        במחיר הזה משלמים כ-{ltr(num(pe))} דולר על כל דולר של רווח שנתי.
      </T>
    </View>
  );
}
