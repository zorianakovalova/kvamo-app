import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import type { StocksStep } from '@/data/lessons';
import { memo } from '@/data/lessons/memo';
import { colors } from '@/theme/tokens';
import { Header, LESSON, LessonFrame, Option } from './LessonUI';

type Props = { step: StocksStep; total: number; done: number; onNext: () => void; onClose: () => void };

const g = (n: number) => `${Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ')} грн`;
const minus = (n: number) => `−${Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ')}`;

/** Figma 3 · 5.7 «Перевір свою частку акцій» and 5.8 «Що буде з твоїми … у поганий рік». */
export function StocksView({ step, total, done, onNext, onClose }: Props) {
  const fund = memo.basket[2] ?? 0;
  const stock = memo.basket[3] ?? 0;
  const sum = fund + stock;
  const [pick, setPick] = useState(step.value);
  const [result, setResult] = useState(false);

  if (result) {
    const r = step.results[pick];
    const rows = [
      { label: 'Ринок упав на 20%', sub: 'фонд і компанія – обидва в мінус', left: sum * 0.8 },
      { label: 'Компанія збанкрутувала', sub: 'фонд не постраждав', left: fund },
    ];
    return (
      <LessonFrame total={total} done={done + 1} onClose={onClose} footer={<Button label="Далі" onPress={onNext} />}>
        <Header chips={step.chips?.slice(0, 1)} title={r.title} />
        <View style={[styles.card, { gap: 12 }]}>
          <Text variant="text14" color={colors.textSecondary}>
            Що буде з твоїми {g(sum)} у поганий рік:
          </Text>
          {rows.map((x) => (
            <View key={x.label} style={{ gap: 12 }}>
              <View style={styles.divider} />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text variant="text14Strong">{x.label}</Text>
                  <Text variant="text14" color={colors.textSecondary}>
                    {x.sub}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Text variant="text14Strong">{g(x.left)}</Text>
                  {sum - x.left > 0 ? (
                    <View style={styles.loss}>
                      <Text variant="text14Strong" color={colors.streakIcon}>
                        {minus(sum - x.left)}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>
          ))}
        </View>
        <View style={styles.note}>
          <Text variant="text14">{r.card(stock)}</Text>
        </View>
        <Text variant="text14" color={colors.textSecondary} style={styles.pad}>
          {r.note}
        </Text>
      </LessonFrame>
    );
  }

  return (
    <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Перевірити" onPress={() => setResult(true)} />}>
      <Header chips={step.chips?.slice(0, 1)} count={step.chips?.[1]} title={step.title} />
      <Text variant="text16" color={colors.textSecondary} style={[styles.pad, { marginTop: -4 }]}>
        {step.text}
      </Text>
      <View style={[styles.card, { gap: 10 }]}>
        {[
          ['Фонд акцій', fund],
          ['Акції однієї компанії', stock],
        ].map(([label, v]) => (
          <View key={label} style={styles.row}>
            <Text variant="text16" color={colors.textSecondary} style={{ flex: 1 }}>
              {label}
            </Text>
            <Text variant="text16Strong">{g(v as number)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text variant="text16Strong" style={{ flex: 1 }}>
            Разом в акціях
          </Text>
          <Text variant="text16Strong">{g(sum)}</Text>
        </View>
      </View>
      <View style={{ gap: 16, marginTop: 8 }}>
        <Text variant="text16Strong" style={styles.pad}>
          {step.question}
        </Text>
        <View style={{ gap: 8 }} accessibilityRole="radiogroup">
          {step.options.map((o, i) => (
            <Option key={o} label={o} state={i === pick ? 'selected' : 'idle'} onPress={() => setPick(i)} />
          ))}
        </View>
      </View>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 16 },
  divider: { height: 1, backgroundColor: 'rgba(11,16,13,0.1)' },
  loss: { backgroundColor: LESSON.wrongBg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  note: { backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14 },
});
