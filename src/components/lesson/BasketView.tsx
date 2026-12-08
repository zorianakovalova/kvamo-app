import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import type { BasketStep } from '@/data/lessons';
import { memo } from '@/data/lessons/memo';
import { colors, radius } from '@/theme/tokens';
import { Header, LessonFrame, LESSON } from './LessonUI';

type Props = { step: BasketStep; total: number; done: number; onNext: () => void; onClose: () => void };

const STEP = 500;
const num = (n: number) => Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ');
const pctOf = (part: number, all: number) => (all ? Math.round((part / all) * 100) : 0);

/** Figma 3 · 3.7 «Розподіли 10 000 грн» and 3.8 «Компанія −50%, фонд −20%». */
export function BasketView({ step, total, done, onNext, onClose }: Props) {
  const [values, setValues] = useState(step.items.map((i) => i.value));
  const [result, setResult] = useState(false);
  const sum = values.reduce((a, b) => a + b, 0);
  const change = (i: number, d: number) => setValues(values.map((v, k) => (k === i ? Math.max(0, v + d) : v)));

  if (result) {
    const after = values.map((v, i) => v * (1 - step.items[i].fall));
    const left = after.reduce((a, b) => a + b, 0);
    const drop = pctOf(sum - left, sum);
    return (
      <LessonFrame total={total} done={done + 1} onClose={onClose} footer={<Button label="Далі" onPress={onNext} />}>
        <Header chips={step.chips?.slice(0, 1)} title={step.resultTitle} />
        <Text variant="text14" color={colors.textSecondary} style={styles.lead}>
          {step.resultText}
        </Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text variant="text14" color={colors.textSecondary}>
                Було {num(sum)} грн, стало
              </Text>
              <Text variant="number24">{num(left)} грн</Text>
            </View>
            {drop ? (
              <View style={styles.badge}>
                <Text variant="text14Strong" color={colors.streakIcon}>
                  −{drop}%
                </Text>
              </View>
            ) : null}
          </View>
          {step.items.map((it, i) => {
            const loss = values[i] - after[i];
            return (
              <View key={it.label} style={styles.resultRow}>
                <View style={styles.divider} />
                <View style={styles.row}>
                  <Text variant="text14Strong" style={{ flex: 1 }}>
                    {it.label}
                  </Text>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text variant="text14Strong">{num(after[i])} грн</Text>
                    <Text variant="text14" color={loss ? colors.streakIcon : colors.textSecondary}>
                      {loss ? `−${num(loss)}` : 'без змін'}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
        <View style={styles.callout}>
          <Text variant="text14">{step.callout(sum)}</Text>
        </View>
      </LessonFrame>
    );
  }

  return (
    <LessonFrame
      total={total}
      done={done}
      onClose={onClose}
      footer={
        <Button
          label={step.cta}
          disabled={!sum}
          onPress={() => {
            memo.basket = [...values];
            setResult(true);
          }}
        />
      }
    >
      <Header chips={step.chips?.slice(0, 1)} count={step.chips?.[1]} title={step.title} />
      <Text variant="text14" color={colors.textSecondary} style={styles.lead}>
        {step.text}
      </Text>
      <View style={styles.card}>
        {step.items.map((it, i) => (
          <View key={it.label} style={styles.resultRow}>
            {i ? <View style={styles.divider} /> : null}
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="text14Strong">{it.label}</Text>
                <Text variant="text14" color={colors.textSecondary}>
                  {pctOf(values[i], sum)}%
                </Text>
              </View>
              <View style={styles.stepper}>
                <Pressable onPress={() => change(i, -STEP)} disabled={!values[i]} accessibilityRole="button" accessibilityLabel={`Менше: ${it.label}`} style={styles.stepBtn}>
                  <View style={[styles.minus, !values[i] && { opacity: 0.3 }]} />
                </Pressable>
                <Text variant="text14Strong" style={styles.value} accessibilityLiveRegion="polite">
                  {num(values[i])}
                </Text>
                <Pressable onPress={() => change(i, STEP)} accessibilityRole="button" accessibilityLabel={`Більше: ${it.label}`} style={styles.stepBtn}>
                  <Icon name="plus" size={20} />
                </Pressable>
              </View>
            </View>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text variant="text14" color={colors.textSecondary} style={{ flex: 1 }}>
            Разом
          </Text>
          <Text variant="text14Strong">{num(sum)} грн</Text>
        </View>
      </View>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  lead: { paddingHorizontal: 4, marginTop: -8 },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  resultRow: { gap: 12 },
  divider: { height: 1, backgroundColor: 'rgba(11,16,13,0.1)' },
  badge: { backgroundColor: LESSON.wrongBg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center', width: 140, height: 44, borderRadius: radius.pill, backgroundColor: colors.backgroundTertiary },
  stepBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  minus: { width: 13.5, height: 2, borderRadius: 1, backgroundColor: colors.textPrimary },
  value: { flex: 1, textAlign: 'center' },
  callout: { backgroundColor: '#c6eb7a', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14 },
});
