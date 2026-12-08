import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import type { GoalStep } from '@/data/lessons';
import { memo, round } from '@/data/lessons/memo';
import { plural } from '@/data/modules';
import { colors, fonts, radius, space, type as typeScale } from '@/theme/tokens';
import { ChoiceChips, fmt, Header, LessonFrame, Option } from './LessonUI';

type Props = { step: GoalStep; total: number; done: number; onNext: (mistake?: boolean) => void; onClose: () => void };

const TERMS = [3, 6, 12];
const months = (n: number) => `${n} ${plural(n, 'місяць', 'місяці', 'місяців')}`;
const digits = (t: string) => Number(t.replace(/\D/g, '').slice(0, 7)) || 0;
const num = (n: number) => n.toLocaleString('uk-UA').replace(/\s/g, ' ');

/** Figma 2 · 6.7 «На що ти хочеш накопичити?» and 6.8, the plan check against the learner's monthly saving. */
export function GoalView({ step, total, done, onNext, onClose }: Props) {
  const [name, setName] = useState(step.name);
  const [sum, setSum] = useState(step.sum);
  const [term, setTerm] = useState(1);
  const [plan, setPlan] = useState(false);
  const [pick, setPick] = useState(0);
  const n = TERMS[term];
  const need = Math.ceil(sum / n);
  const have = memo.saving;

  if (plan) {
    const longer = Math.ceil(sum / have);
    const fits = need <= have;
    const options: [string, string][] = fits
      ? [[`Відкладати ${fmt(need)} на місяць`, `Встигнеш за ${months(n)}`]]
      : [
          [`Збирати довше, ${months(longer)}`, `Та сама ціль, але на ${months(longer - n)} пізніше`],
          [`Знайти ще ${fmt(round(need - have, 50))} на місяць`, 'Ще раз подивитись на свої дрібні витрати'],
          [`Зменшити ціль до ${fmt(round(have * n))}`, `Встигнеш за ${months(n)}`],
        ];
    return (
      <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Зберегти ціль" onPress={() => onNext()} />}>
        <Header chips={step.chips} />
        <Header title={`Потрібно ${fmt(need)} на місяць, а ти відкладаєш ${fmt(have)}`} />
        <View style={{ gap: space.sm }} accessibilityRole="radiogroup">
          {options.map(([label, sub], i) => (
            <Option key={label} label={label} sub={sub} state={pick === i ? 'selected' : 'idle'} onPress={() => setPick(i)} />
          ))}
        </View>
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          Ціль з’явиться в профілі. Відзначай кожен внесок, щоб бачити прогрес. Ці дані бачиш лише ти.
        </Text>
      </LessonFrame>
    );
  }

  return (
    <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Перевірити план" disabled={!sum || !name.trim()} onPress={() => setPlan(true)} />}>
      <Header chips={step.chips} />
      <Header title={step.title} />
      <View style={{ gap: 12 }}>
        <View style={{ gap: 8 }}>
          <Text variant="text14" style={styles.label}>
            На що
          </Text>
          <TextInput value={name} onChangeText={setName} accessibilityLabel="На що накопичуєш" placeholder="Наприклад, навушники" placeholderTextColor={colors.textSecondary} style={[styles.input, styles.field]} />
        </View>
        <View style={{ gap: 8 }}>
          <Text variant="text14" style={styles.label}>
            Скільки
          </Text>
          <View style={[styles.field, styles.row]}>
            <TextInput
              value={sum ? num(sum) : ''}
              onChangeText={(t) => setSum(digits(t))}
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
              keyboardType="number-pad"
              accessibilityLabel="Скільки потрібно, гривень"
              style={[styles.input, { width: [...(sum ? num(sum) : '0')].reduce((w, c) => w + (c === '1' ? 6.5 : /\s/.test(c) ? 4.5 : 9.8), 2) }]}
            />
            <Text variant="text16" style={{ marginLeft: 4 }}>
              грн
            </Text>
          </View>
        </View>
      </View>
      <View style={{ gap: space.sm }}>
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          До коли
        </Text>
        <ChoiceChips items={TERMS.map(months)} value={term} onChange={setTerm} />
      </View>
      <View style={styles.card} accessible accessibilityLabel={`${fmt(need)} потрібно відкладати на місяць`}>
        <Text style={styles.big}>{fmt(need)}</Text>
        <Text variant="text14" color={colors.textSecondary}>
          потрібно відкладати на місяць
        </Text>
      </View>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: '600', paddingHorizontal: 8 },
  field: { height: 56, paddingHorizontal: 16, backgroundColor: colors.surface, borderRadius: radius.lg },
  row: { flexDirection: 'row', alignItems: 'center' },
  input: { ...typeScale.text16, color: colors.textPrimary, minWidth: 0 },
  card: { gap: 2, paddingHorizontal: space.lg, paddingVertical: 16, backgroundColor: colors.surface, borderRadius: radius.lg },
  big: { fontFamily: fonts.display, fontSize: 40, lineHeight: 48, letterSpacing: -0.8, color: colors.ink },
});
