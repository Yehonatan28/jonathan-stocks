import { useEffect, useRef, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import content from '../../content/concepts.he.json';
import { ltr } from '../logic/format';
import { isMetric, type Item, type MetricId, type Text } from '../logic/numbers';
import { useColors } from '../theme';
import { Press } from './Press';
import { PriceControl } from './PriceControl';
import { Rich } from './Rich';
import { T } from './T';

type Props = {
  items: Item[];
  open: MetricId | null;
  term: string | null;
  deep: boolean;
  price: number;
  eps: number | null;
  source: ReactNode;
  onDeep: (d: boolean) => void;
  onPrice: (p: number) => void;
  onMetric: (id: MetricId) => void;
  onTerm: (id: string | null) => void;
  onClose: () => void;
};

/** The bottom sheet: one number, or one term. */
export function ExplainSheet(p: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  const visible = p.open != null || p.term != null;
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [p.open, p.term]);

  const onTerm = (id: string) => (isMetric(id) ? p.onMetric(id) : p.onTerm(id));
  const item = p.items.find((i) => i.id === p.open);
  const term = p.term ? (content.terms as Record<string, Text>)[p.term] : null;
  const back = () => (p.term && p.open ? p.onTerm(null) : p.onClose());

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={back}>
      <View style={s.fill}>
        <Pressable style={s.veil} onPress={p.onClose} accessibilityLabel="סגור" />
        <View style={[s.sheet, { backgroundColor: c.card }]} accessibilityViewIsModal>
          <View style={s.top}>
            {term ? (
              p.open ? (
                <Press onPress={() => p.onTerm(null)} style={[s.pill, { backgroundColor: c.soft }]}>
                  <T weight="semi">חזרה למספר</T>
                </Press>
              ) : <View />
            ) : (
              <View style={[s.seg, { backgroundColor: c.soft }]}>
                {[false, true].map((d) => (
                  <Press key={String(d)} onPress={() => p.onDeep(d)} accessibilityState={{ selected: p.deep === d }}
                    style={[s.segBtn, p.deep === d && { backgroundColor: c.btn }]}>
                    <T weight="semi" color={p.deep === d ? c.onBtn : c.ink}>{d ? 'לעומק' : 'בפשטות'}</T>
                  </Press>
                ))}
              </View>
            )}
            <Press onPress={p.onClose} style={[s.close, { backgroundColor: c.soft }]} accessibilityLabel="סגור">
              <T size={20} weight="bold" center>✕</T>
            </Press>
          </View>

          <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 + insets.bottom }}>
            {term ? (
              <>
                <T size={27} weight="head" accessibilityRole="header">{term.he}</T>
                <T size={15} color={c.mut}>{ltr(term.en)}</T>
                <T style={{ marginTop: 14 }}>{term.s}</T>
              </>
            ) : item ? (
              <>
                <T size={28} weight="head" accessibilityRole="header">{item.text.he}</T>
                <T size={15} color={c.mut}>{ltr(item.text.en)}</T>
                {item.why ? (
                  <View style={[s.deep, { backgroundColor: c.mint }]}>
                    <T size={18} weight="head" style={{ marginBottom: 4 }}>למה אין כאן מספר</T>
                    <T>{item.why}</T>
                  </View>
                ) : null}
                {item.id !== 'pe' && !item.why && (
                  <>
                    <T size={38} weight="head" color={c.act} style={{ marginTop: 6 }}>{item.value}</T>
                    <T size={15} color={c.mut}>{item.change}</T>
                  </>
                )}

                <H>מה זה</H>
                <Rich onTerm={onTerm}>{item.text.s}</Rich>

                {!item.why && <H>איך מחשבים</H>}
                {item.why ? null : item.id === 'pe' ? (
                  <PriceControl eps={p.eps} price={p.price} onChange={p.onPrice} />
                ) : (
                  <View style={[s.calc, { backgroundColor: c.soft }]}>
                    {item.calc.map((r, i) => {
                      const last = i === item.calc.length - 1;
                      return (
                        <View key={r.label} style={[s.calcRow, !last && { borderBottomWidth: 1, borderColor: c.line }]}>
                          <Rich onTerm={onTerm} weight={last ? 'bold' : 'regular'} style={{ flexShrink: 1 }}>{r.label}</Rich>
                          <T weight={last ? 'bold' : 'regular'}>{r.value}</T>
                        </View>
                      );
                    })}
                  </View>
                )}

                {item.years.length > 1 && <Years item={item} />}

                {item.text.h ? (
                  <>
                    <H>מה זה אומר כאן</H>
                    <Rich onTerm={onTerm}>{item.text.h}</Rich>
                  </>
                ) : null}

                {item.text.x ? (
                  <View style={[s.not, { borderColor: c.ink }]}>
                    <T size={18} weight="head" style={{ marginBottom: 4 }}>מה זה לא אומר</T>
                    <Rich onTerm={onTerm}>{item.text.x}</Rich>
                  </View>
                ) : null}

                {p.deep && (
                  <View style={[s.deep, { backgroundColor: c.mint }]}>
                    <T size={18} weight="head" style={{ marginBottom: 4 }}>לעומק</T>
                    {item.text.d ? (
                      <Rich onTerm={onTerm}>{item.text.d}</Rich>
                    ) : (
                      <T>אין עדיין הסבר מעמיק למספר הזה.</T>
                    )}
                  </View>
                )}

                <View style={{ marginTop: 18 }}>{p.source}</View>
                <Pager items={p.items} id={item.id} onMetric={p.onMetric} />
              </>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function H({ children }: { children: string }) {
  return <T size={18} weight="head" style={{ marginTop: 20, marginBottom: 4 }} accessibilityRole="header">{children}</T>;
}

function Years({ item }: { item: Item }) {
  const c = useColors();
  const max = Math.max(...item.years.map((y) => Math.abs(y.value ?? 0)));
  return (
    <>
      <H>שנה מול שנה</H>
      {item.years.map((y, i) => (
        <View key={y.year} style={s.year}>
          <T size={15.5} style={{ minWidth: 42 }}>{ltr(String(y.year))}</T>
          <View style={{ flex: 1, height: 18, borderRadius: 3, backgroundColor: c.soft }}>
            {y.value != null && max > 0 && (
              <View style={{ height: '100%', width: `${(Math.abs(y.value) / max) * 100}%`, borderRadius: 3, backgroundColor: i === 0 ? c.act : c.mut }} />
            )}
          </View>
          <T size={15.5} style={{ minWidth: 58 }}>{y.label}</T>
        </View>
      ))}
    </>
  );
}

function Pager({ items, id, onMetric }: { items: Item[]; id: MetricId; onMetric: (id: MetricId) => void }) {
  const c = useColors();
  const i = items.findIndex((x) => x.id === id);
  const button = (to: Item | undefined, label: string, primary: boolean) =>
    to ? (
      <Press onPress={() => onMetric(to.id)} style={[s.btn, { borderColor: primary ? c.btn : c.line, backgroundColor: primary ? c.btn : 'transparent' }]}>
        <T weight="bold" center color={primary ? c.onBtn : c.ink} style={{ lineHeight: 21 }}>{label}: {to.text.he}</T>
      </Press>
    ) : <View style={{ flex: 1 }} />;
  return (
    <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
      {button(items[i - 1], 'הקודם', false)}
      {button(items[i + 1], 'הבא', true)}
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: '#0008' },
  sheet: { maxHeight: '88%', borderTopStartRadius: 24, borderTopEndRadius: 24, width: '100%', maxWidth: 640, alignSelf: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 8 },
  seg: { flexDirection: 'row', borderRadius: 26, padding: 3 },
  segBtn: { minHeight: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center' },
  pill: { minHeight: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center' },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  calc: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6, marginTop: 4 },
  calcRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 8, minHeight: 44 },
  year: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  not: { borderWidth: 2, borderRadius: 12, padding: 14, marginTop: 20 },
  deep: { borderRadius: 12, padding: 14, marginTop: 16 },
  btn: { flex: 1, minHeight: 48, borderWidth: 2, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, justifyContent: 'center' },
});
