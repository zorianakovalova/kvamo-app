import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import type { PricesStep } from '@/data/lessons';
import { memo, round } from '@/data/lessons/memo';
import { colors, fonts, radius, space, type as typeScale } from '@/theme/tokens';
import { fmt, Header, LessonFrame } from './LessonUI';

type Props = { step: PricesStep; total: number; done: number; onNext: (mistake?: boolean) => void; onClose: () => void };
type Row = { label: string; pic?: PricesStep['items'][number]['pic']; from: number; to: number };

const PIC = {
  coffee: require('../../../assets/img/obj/coffee.png'),
  groceries: require('../../../assets/img/obj/groceries.png'),
  phone: require('../../../assets/img/obj/phone.png'),
  bag: require('../../../assets/img/obj/bag.png'),
  streaming: require('../../../assets/img/obj/streaming.png'),
};
const JAR = require('../../../assets/img/sim/jar-full.png');

const digits = (t: string) => Number(t.replace(/\D/g, '').slice(0, 6)) || 0;
const num = (n: number) => n.toLocaleString('uk-UA').replace(/\s/g, ' ');

/** Figma 2 · 4.7 «Як змінились ціни на те, що купуєш ти?» and 4.8 «Твоя особиста інфляція». */
export function PricesView({ step, total, done, onNext, onClose }: Props) {
  const [rows, setRows] = useState<Row[]>(step.items);
  const [result, setResult] = useState(false);
  const set = (i: number, patch: Partial<Row>) => setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const counted = rows.filter((r) => r.from > 0 && r.to > 0);
  const from = counted.reduce((a, r) => a + r.from, 0);
  const to = counted.reduce((a, r) => a + r.to, 0);
  const pct = from ? Math.round(((to - from) / from) * 100) : 0;

  if (result) {
    const cushion = memo.cushion;
    const later = round(cushion / (1 + pct / 100));
    const loss = cushion - later;
    const sign = pct >= 0 ? '+' : '−';
    return (
      <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Далі" onPress={() => onNext()} />}>
        <Header chips={step.chips} />
        <View style={styles.card} accessible accessibilityLabel={`${step.resultTitle}: ${sign}${Math.abs(pct)}%`}>
          <Text variant="text14" color={colors.textSecondary}>
            {step.resultTitle}
          </Text>
          <Text style={styles.big}>
            {sign}
            {Math.abs(pct)}%
          </Text>
        </View>
        <View style={[styles.card, { gap: 10 }]}>
          <Text variant="text14" color={colors.textSecondary}>
            Якщо подушка рік пролежить удома
          </Text>
          <View style={styles.jars}>
            <View style={styles.jar} accessible accessibilityLabel={`${fmt(cushion)} сьогодні`}>
              <Image source={JAR} style={styles.jarPic} contentFit="contain" />
              <Text variant="text14" style={styles.strong}>
                {fmt(cushion)}
              </Text>
              <Text variant="text14" color={colors.textSecondary}>
                сьогодні
              </Text>
            </View>
            <View style={styles.arrow}>
              <Icon name="chevronRight" size={24} color={colors.ink} />
              {loss > 0 ? (
                <View style={styles.loss}>
                  <Text variant="text14" style={styles.strong}>
                    −{num(loss)}
                  </Text>
                </View>
              ) : null}
            </View>
            <View style={styles.jar} accessible accessibilityLabel={`приблизно ${fmt(later)} через рік`}>
              <Image source={JAR} style={[styles.jarPic, { opacity: 0.4 }]} contentFit="contain" />
              <Text variant="text14" style={styles.strong}>
                ≈ {fmt(later)}
              </Text>
              <Text variant="text14" color={colors.textSecondary}>
                через рік
              </Text>
            </View>
          </View>
        </View>
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          {'Офіційну інфляцію рахує Держстат.\nЦі дані бачиш лише ти.'}
        </Text>
      </LessonFrame>
    );
  }

  return (
    <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Порахувати" disabled={!from} onPress={() => setResult(true)} />}>
      <Header chips={step.chips} />
      <View style={{ gap: space.sm }}>
        <Header title={step.title} />
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          {step.text}
        </Text>
      </View>
      <View style={styles.basket}>
        <View style={styles.cols}>
          <View style={{ flex: 1 }} />
          <Text variant="text14" color={colors.textSecondary} style={styles.colLabel}>
            {'рік\nтому'}
          </Text>
          <View style={{ width: 14 }} />
          <Text variant="text14" color={colors.textSecondary} style={styles.colLabel}>
            зараз
          </Text>
          <View style={{ width: 28 }} />
        </View>
        {rows.map((r, i) => (
          <View key={i} style={[styles.row, i > 0 && styles.divider]}>
            {r.pic ? <Image source={PIC[r.pic]} style={styles.pic} contentFit="cover" /> : <View style={[styles.pic, { backgroundColor: colors.backgroundTertiary }]} />}
            {r.pic ? (
              <Text variant="text14Medium" style={styles.label}>
                {r.label}
              </Text>
            ) : (
              <TextInput
                value={r.label}
                onChangeText={(t) => set(i, { label: t })}
                placeholder="Назва"
                placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Назва покупки"
                style={[styles.input, styles.label, styles.name]}
              />
            )}
            <TextInput
              value={r.from ? String(r.from) : ''}
              onChangeText={(t) => set(i, { from: digits(t) })}
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
              keyboardType="number-pad"
              accessibilityLabel={`${r.label || 'Покупка'}: ціна рік тому, гривень`}
              style={[styles.input, styles.field, styles.fieldOld]}
            />
            <Text variant="text14" color={colors.textSecondary} style={{ width: 14, textAlign: 'center' }}>
              →
            </Text>
            <TextInput
              value={r.to ? String(r.to) : ''}
              onChangeText={(t) => set(i, { to: digits(t) })}
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
              keyboardType="number-pad"
              accessibilityLabel={`${r.label || 'Покупка'}: ціна зараз, гривень`}
              style={[styles.input, styles.field, styles.fieldNow]}
            />
            <Pressable
              onPress={() => setRows(rows.filter((_, k) => k !== i))}
              accessibilityRole="button"
              accessibilityLabel={`Прибрати ${r.label || 'покупку'}`}
              hitSlop={8}
              style={styles.remove}
            >
              <Icon name="close" size={14} color={colors.ink} />
            </Pressable>
          </View>
        ))}
        <Pressable onPress={() => setRows([...rows, { label: '', from: 0, to: 0 }])} accessibilityRole="button" style={styles.add}>
          <Text variant="text14Medium" color={colors.textSecondary}>
            + Додати свою покупку
          </Text>
        </Pressable>
      </View>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.lg, backgroundColor: colors.surface, borderRadius: radius.lg },
  big: { fontFamily: fonts.display, fontSize: 64, lineHeight: 72, letterSpacing: -1.28, color: colors.ink, marginTop: 2 },
  jars: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  jar: { width: 123, alignItems: 'center' },
  jarPic: { width: 70, height: 60, marginBottom: 8 },
  arrow: { alignItems: 'center', gap: 6, paddingTop: 28 },
  loss: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: '#f3c9bd' },
  strong: { fontWeight: '600' },
  basket: { paddingTop: 12, paddingHorizontal: space.lg, paddingBottom: space.lg, backgroundColor: colors.surface, borderRadius: radius.lg },
  cols: { flexDirection: 'row', gap: 6, paddingBottom: 4 },
  colLabel: { width: 54, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 60 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  pic: { width: 40, height: 40, borderRadius: 10, marginRight: 10 },
  label: { flex: 1 },
  input: { ...typeScale.text14, color: colors.textPrimary, padding: 0, minWidth: 0 },
  name: { height: 36, paddingHorizontal: 8, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  field: { width: 54, height: 36, borderRadius: 10, textAlign: 'center', fontWeight: '600' },
  fieldOld: { backgroundColor: colors.backgroundTertiary },
  fieldNow: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  remove: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.backgroundTertiary },
  add: { height: 46, marginTop: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
});
