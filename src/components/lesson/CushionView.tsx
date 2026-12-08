import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import type { CushionStep } from '@/data/lessons';
import { memo } from '@/data/lessons/memo';
import { colors, fonts, radius, space, type as typeScale } from '@/theme/tokens';
import { fmt, Header, LessonFrame } from './LessonUI';
import { Stat } from './SimFlow';

type Props = { step: CushionStep; total: number; done: number; onNext: (mistake?: boolean) => void; onClose: () => void };
type Row = { label: string; value: number; own?: boolean };

const EDGE = require('../../../assets/img/lesson/receipt-edge.png');
const WALLET = require('../../../assets/img/sim/wallet-full.png');
const JAR = require('../../../assets/img/sim/jar-full.png');

const digits = (t: string) => Number(t.replace(/\D/g, '').slice(0, 7)) || 0;
const num = (n: number) => n.toLocaleString('uk-UA').replace(/\s/g, ' ');

/** Figma 2 · 3.7 «Скільки щомісяця йде на найпотрібніше?» and 3.8 «Твоя подушка безпеки». */
export function CushionView({ step, total, done, onNext, onClose }: Props) {
  const [income, setIncome] = useState(0);
  const [rows, setRows] = useState<Row[]>(step.fields);
  const [stable, setStable] = useState(true);
  const [result, setResult] = useState(false);
  const sum = rows.reduce((a, r) => a + r.value, 0);
  const months = stable ? 3 : 6;
  const cushion = sum * months;
  const set = (i: number, patch: Partial<Row>) => setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));

  if (result) {
    const per = memo.saving;
    const fifth = Math.round(income * 0.2);
    return (
      <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Далі" onPress={() => onNext()} />}>
        <Header chips={step.chips} />
        <Header title={step.resultTitle} />
        <View style={styles.pair}>
          <View style={styles.tile} accessible accessibilityLabel={`${fmt(per)} відкладаєш щомісяця`}>
            <Image source={WALLET} style={{ width: 69, height: 66 }} contentFit="contain" />
            <Text style={styles.money}>{fmt(per)}</Text>
            <Text variant="text14" color={colors.textSecondary}>
              відкладаєш щомісяця
            </Text>
          </View>
          <View style={styles.tile} accessible accessibilityLabel={`${fmt(cushion)}, запас на ${months} місяців`}>
            <Image source={JAR} style={{ width: 66, height: 66 }} contentFit="contain" />
            <Text style={styles.money}>{fmt(cushion)}</Text>
            <Text variant="text14" color={colors.textSecondary}>
              запас на {months} {months === 3 ? 'місяці' : 'місяців'}
            </Text>
          </View>
        </View>
        <View style={styles.pair}>
          <Stat icon="clock" bg="#e4f6ec" color="#309457" value={`≈ ${Math.round(cushion / per)} міс`} label="уся подушка" />
          {fifth ? <Stat icon="trend" bg="#e4f6ec" color="#309457" value={`≈ ${Math.round(cushion / fifth)} міс`} label="з 20% доходу" /> : null}
        </View>
        <Text variant="text16" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          {fifth ? `20% доходу – це ${fmt(fifth)} на місяць. Ці дані бачиш лише ти.` : 'Ці дані бачиш лише ти.'}
        </Text>
      </LessonFrame>
    );
  }

  const count = () => {
    memo.monthly = sum;
    memo.cushion = cushion;
    setResult(true);
  };

  return (
    <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Порахувати" disabled={!sum} onPress={count} />}>
      <Header chips={step.chips} />
      <View style={{ gap: space.sm }}>
        <Header title={step.title} />
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          {step.text}
        </Text>
      </View>
      <View style={{ gap: space.sm }}>
        <Text variant="text16" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          Скільки отримуєш щомісяця?
        </Text>
        <View style={styles.income}>
          <TextInput
            value={income ? num(income) : ''}
            onChangeText={(t) => setIncome(digits(t))}
            placeholder="Введіть суму"
            placeholderTextColor={colors.textSecondary}
            keyboardType="number-pad"
            accessibilityLabel="Скільки отримуєш щомісяця, гривень"
            style={[styles.input, { flex: 1 }]}
          />
          <Text variant="text16" color={colors.textSecondary}>
            грн
          </Text>
        </View>
      </View>
      <View>
        <View style={styles.receipt}>
          <View style={{ alignItems: 'center', gap: 2 }}>
            <Text variant="text16Medium">Мої витрати на найпотрібніше</Text>
            <Text variant="text14" color={colors.textSecondary}>
              за місяць
            </Text>
          </View>
          <View style={styles.dash} />
          <View style={{ gap: space.md }}>
            {rows.map((r, i) => (
              <View key={i} style={styles.row}>
                {r.own ? (
                  <TextInput
                    value={r.label}
                    onChangeText={(t) => set(i, { label: t })}
                    placeholder="Назва, напр. «Кава»"
                    placeholderTextColor={colors.textSecondary}
                    accessibilityLabel="Назва категорії"
                    style={[styles.input, styles.name]}
                  />
                ) : (
                  <Text variant="text16" style={{ flex: 1 }}>
                    {r.label}
                  </Text>
                )}
                <View style={styles.amount}>
                  <TextInput
                    value={r.value ? num(r.value) : ''}
                    onChangeText={(t) => set(i, { value: digits(t) })}
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="number-pad"
                    accessibilityLabel={`${r.label || 'Нова категорія'}, гривень на місяць`}
                    style={[styles.input, styles.amountInput, !!r.value && styles.strong]}
                  />
                  <Text variant={r.value ? 'text16Strong' : 'text16'} color={r.value ? colors.textPrimary : colors.textSecondary}>
                    грн
                  </Text>
                </View>
              </View>
            ))}
            <Pressable onPress={() => setRows([...rows, { label: '', value: 0, own: true }])} accessibilityRole="button" style={[styles.row, { gap: space.sm }]}>
              <View style={styles.plus}>
                <Text variant="text14">+</Text>
              </View>
              <Text variant="text16Medium">Додати категорію</Text>
            </Pressable>
          </View>
          <View style={styles.dash} />
          <View style={[styles.row, { minHeight: 40 }]}>
            <Text variant="text16Strong" style={{ flex: 1 }}>
              Разом
            </Text>
            <Text style={styles.sum}>{fmt(sum)}</Text>
          </View>
        </View>
        <Image source={EDGE} style={{ width: '100%', aspectRatio: 361 / 8 }} contentFit="fill" />
      </View>
      <View style={{ gap: space.sm }}>
        <Text variant="text16" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          Гроші приходять щомісяця однаково?
        </Text>
        <View style={styles.pair} accessibilityRole="radiogroup">
          {['Так', 'Ні'].map((c, i) => {
            const on = stable === (i === 0);
            return (
              <Pressable
                key={c}
                onPress={() => setStable(i === 0)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={[styles.choice, on && styles.choiceOn]}
              >
                <Text variant="text16Medium">{c}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1, alignItems: 'center', gap: 6, padding: space.md, backgroundColor: colors.surface, borderRadius: radius.lg },
  money: { fontFamily: fonts.display, fontSize: 20, lineHeight: 25, color: colors.ink },
  income: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 56, paddingHorizontal: 14, backgroundColor: colors.surface, borderRadius: radius.lg },
  input: { ...typeScale.text16, color: colors.textPrimary, padding: 0, minWidth: 0 },
  receipt: { gap: 10, paddingTop: space.lg, paddingHorizontal: space.lg, paddingBottom: space.md, backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  dash: { height: 1, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(11,16,13,0.3)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 48 },
  name: { flex: 1, height: 48, paddingHorizontal: 10, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.ink },
  amount: { flexDirection: 'row', alignItems: 'center', gap: 4, width: 120, height: 48, paddingHorizontal: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  amountInput: { flex: 1, textAlign: 'right' },
  strong: { fontWeight: '600' },
  plus: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#d8f28a' },
  sum: { fontFamily: fonts.display, fontSize: 16, lineHeight: 24, color: colors.ink },
  choice: { flex: 1, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.surface },
  choiceOn: { borderColor: colors.ink },
});
