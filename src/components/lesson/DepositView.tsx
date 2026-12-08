import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Switch } from '@/components/profile/ProfileUI';
import { Text } from '@/components/Text';
import type { DepositStep } from '@/data/lessons';
import { memo, round } from '@/data/lessons/memo';
import { plural } from '@/data/modules';
import { colors, fonts, radius, space, type as typeScale } from '@/theme/tokens';
import { Blocks, ChoiceChips, fmt, Header, LessonFrame } from './LessonUI';

type Props = { step: DepositStep; total: number; done: number; onNext: (mistake?: boolean) => void; onClose: () => void };

const PIC = [require('../../../assets/img/obj/savings-jar.png'), require('../../../assets/img/obj/coin.png'), require('../../../assets/img/obj/chart.png')];
const YEARS = [1, 3, 5];
const LABELS = ['1 рік', '3 роки', '5 років'];

const digits = (t: string) => Number(t.replace(/\D/g, '').slice(0, 7)) || 0;
const num = (n: number) => n.toLocaleString('uk-UA').replace(/\s/g, ' ');
/** Width of a 16px number so the unit sits right after it, as in Figma. */
const textWidth = (t: string) => [...t].reduce((w, c) => w + (c === '1' ? 6.5 : /\s/.test(c) ? 4.5 : 9.8), 2);

/** Figma 2 · 5.7 «Скільки виросте твоя подушка?» and 5.8, the deposit result. */
export function DepositView({ step, total, done, onNext, onClose }: Props) {
  const [start, setStart] = useState(memo.monthly);
  const [add, setAdd] = useState(step.add);
  const [rate, setRate] = useState(step.rate);
  const [period, setPeriod] = useState(1);
  const [compound, setCompound] = useState(true);
  const [result, setResult] = useState(false);

  if (result) {
    const n = YEARS[period] * 12;
    const r = rate / 100 / 12;
    const fv = r === 0 ? start + add * n : compound ? start * (1 + r) ** n + (add * ((1 + r) ** n - 1)) / r : start * (1 + r * n) + add * n + (add * r * n * (n - 1)) / 2;
    const paid = start + add * n;
    const gain = Math.max(0, fv - paid);
    const cover = Math.floor(fv / memo.monthly);
    return (
      <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Далі" onPress={() => onNext()} />}>
        <Header chips={step.chips} />
        <View style={[styles.card, { paddingVertical: 16 }]}>
          <Text style={styles.big}>≈ {fmt(round(fv))}</Text>
          <Text variant="text14" color={colors.textSecondary}>
            буде на депозиті через {LABELS[period]}
          </Text>
        </View>
        <View style={[styles.card, { gap: 12, paddingVertical: 16 }]}>
          <View style={styles.bar} accessible={false}>
            <View style={{ flex: paid, height: 20, borderRadius: 8, backgroundColor: '#7cc95a' }} />
            {gain > 0 ? <View style={{ flex: gain, height: 20, borderRadius: 8, backgroundColor: '#ffc75a' }} /> : null}
          </View>
          <Line dot="#c6eb7a" label="Ти внесеш" value={fmt(paid)} />
          <Line dot="#a9d25a" label="Принесуть відсотки" value={`≈ ${fmt(round(gain))}`} />
        </View>
        {cover > 0 ? (
          <Blocks blocks={[{ t: 'callout', tone: 'example', text: `Цього вистачить на подушку на ${cover} ${plural(cover, 'місяць', 'місяці', 'місяців')} найпотрібнішого.` }]} />
        ) : null}
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          Без податків і без інфляції. Справжній приріст = відсоток банку мінус інфляція. Ці дані бачиш лише ти.
        </Text>
      </LessonFrame>
    );
  }

  const fields: [string, number, (n: number) => void, string][] = [
    ['Починаю з', start, setStart, 'грн'],
    ['Додаю щомісяця', add, setAdd, 'грн'],
    ['Ставка мого банку на рік', rate, (v) => setRate(Math.min(v, 100)), '%'],
  ];

  return (
    <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Порахувати" disabled={!start && !add} onPress={() => setResult(true)} />}>
      <Header chips={step.chips} />
      <View style={{ gap: space.sm }}>
        <Header title={step.title} />
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          {step.text}
        </Text>
      </View>
      <View style={{ gap: 12 }}>
        {fields.map(([label, value, set, unit], i) => (
          <View key={label} style={styles.field}>
            <Image source={PIC[i]} style={styles.pic} contentFit="cover" />
            <View style={{ flex: 1, gap: 8 }}>
              <Text variant="text14" style={{ fontWeight: '600', paddingHorizontal: 8 }}>
                {label}
              </Text>
              <View style={styles.input}>
                <TextInput
                  value={value ? num(value) : ''}
                  onChangeText={(t) => set(digits(t))}
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="number-pad"
                  accessibilityLabel={`${label}, ${unit === '%' ? 'відсотків' : 'гривень'}`}
                  style={[styles.inputText, { width: textWidth(value ? num(value) : '0') }]}
                />
                <Text variant="text16" style={{ marginLeft: unit === '%' ? 0 : 4 }}>
                  {unit}
                </Text>
                <View style={{ flex: 1 }} />
              </View>
            </View>
          </View>
        ))}
      </View>
      <View style={{ gap: space.sm }}>
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          На скільки
        </Text>
        <ChoiceChips items={LABELS} value={period} onChange={setPeriod} />
      </View>
      <View style={styles.toggle}>
        <Text variant="text14Medium" style={{ flex: 1 }}>
          Відсоток додається до суми
        </Text>
        <Switch value={compound} onChange={setCompound} label="Відсоток додається до суми" />
      </View>
    </LessonFrame>
  );
}

function Line({ dot, label, value }: { dot: string; label: string; value: string }) {
  return (
    <View style={styles.line} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <Text variant="text14" style={{ flex: 1 }}>
        {label}
      </Text>
      <Text variant="text14" style={{ fontWeight: '600' }}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: space.lg, backgroundColor: colors.surface, borderRadius: radius.lg },
  big: { fontFamily: fonts.display, fontSize: 40, lineHeight: 48, letterSpacing: -0.8, color: colors.ink, marginBottom: 2 },
  bar: { flexDirection: 'row', gap: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  field: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  pic: { width: 56, height: 56, borderRadius: 16 },
  input: { flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 16, backgroundColor: colors.surface, borderRadius: radius.lg },
  inputText: { ...typeScale.text16, color: colors.textPrimary, padding: 0, minWidth: 0 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 16, paddingRight: 12, backgroundColor: colors.surface, borderRadius: radius.lg },
});
