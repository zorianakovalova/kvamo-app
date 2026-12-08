import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import type { Habit, HabitsStep, ReduceStep } from '@/data/lessons';
import { memo, round } from '@/data/lessons/memo';
import { colors, fonts, radius, space } from '@/theme/tokens';
import { fmt, Header, LessonFrame } from './LessonUI';

type Props<S> = { step: S; total: number; done: number; onNext: (mistake?: boolean) => void; onClose: () => void };

const PIC: Record<Habit['pic'], number> = {
  coffee: require('../../../assets/img/habit/coffee.png'),
  delivery: require('../../../assets/img/habit/delivery.png'),
  snacks: require('../../../assets/img/habit/snacks.png'),
  taxi: require('../../../assets/img/habit/taxi.png'),
  subscription: require('../../../assets/img/habit/subscription.png'),
};
const JAR = require('../../../assets/img/obj/savings-jar-d8f28a-flat.png');
const LIME = '#d8f28a';
const month = (h: Habit) => h.price * h.times;

/** Figma 2 · 2.7 «Що з цього ти купуєш щомісяця?»: habit tiles to mark and the monthly total. */
export function HabitsView({ step, total, done, onNext, onClose }: Props<HabitsStep>) {
  const [picked, setPicked] = useState<number[]>(memo.habits);
  const toggle = (i: number) => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i].sort());
  const sum = picked.reduce((a, i) => a + month(step.items[i]), 0);
  const next = () => {
    memo.habits = picked;
    onNext();
  };
  return (
    <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Далі" disabled={!picked.length} onPress={next} />}>
      <Header chips={step.chips} />
      <Header title={step.title} />
      <View style={styles.grid}>
        {step.items.map((h, i) => {
          const on = picked.includes(i);
          return (
            <Pressable
              key={h.label}
              onPress={() => toggle(i)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${h.label}, ${fmt(month(h))} на місяць`}
              style={({ pressed }) => [styles.tile, on && styles.tileOn, pressed && { opacity: 0.85 }]}
            >
              <Image source={PIC[h.pic]} style={{ width: 48, height: 48, borderRadius: 14 }} />
              <View style={[styles.control, on ? { backgroundColor: colors.ink } : styles.controlIdle]}>
                {on ? <Icon name="check" size={14} color="#fff" strokeWidth={2.5} /> : null}
              </View>
              <View>
                <Text variant="text14">{h.label}</Text>
                <Text variant="text14Strong">{`${h.price} грн × ${h.times}\n= ${fmt(month(h))}`}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.paper}>
        <Text variant="text14Strong" style={{ flex: 1 }}>
          {step.totalLabel}
        </Text>
        <Text style={styles.paperSum}>{fmt(sum)}</Text>
      </View>
    </LessonFrame>
  );
}

const CHOICES = ['Як є', 'Менше', 'Прибрати'];
const cut = (h: Habit, c: number) => (c === 2 ? month(h) : c === 1 ? month(h) / 2 : 0);

/** Figma 2 · 2.8 «Що можна зменшити?»: keep, less or drop for each marked habit; the jar shows the monthly saving. */
export function ReduceView({ step, total, done, onNext, onClose }: Props<ReduceStep>) {
  const items = memo.habits.map((i) => step.items[i]).filter(Boolean);
  // Figma defaults: «Менше» for everyday habits, «Прибрати» for a one-off like the extra subscription.
  const [choice, setChoice] = useState<number[]>(items.map((h) => (h.times === 1 ? 2 : 1)));
  const saving = Math.round(items.reduce((a, h, i) => a + cut(h, choice[i]), 0));
  const next = () => {
    if (saving) memo.saving = saving;
    onNext();
  };
  return (
    <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Далі" onPress={next} />}>
      <Header chips={step.chips} />
      <View style={{ gap: space.sm }}>
        <Header title={step.title} />
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          {step.text}
        </Text>
        {items.map((h, i) => {
          const minus = Math.round(cut(h, choice[i]));
          return (
            <View key={h.label} style={styles.card}>
              <View style={styles.row}>
                <Image source={PIC[h.pic]} style={{ width: 40, height: 40, borderRadius: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text variant="text14Medium">{h.label}</Text>
                  <Text variant="text14" color={colors.textSecondary}>
                    {fmt(month(h))} на місяць
                  </Text>
                </View>
                {minus ? (
                  <View style={styles.saving}>
                    <Text variant="text14Strong">−{fmt(minus)}</Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.segments} accessibilityRole="radiogroup">
                {CHOICES.map((c, k) => {
                  const on = choice[i] === k;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setChoice(choice.map((x, j) => (j === i ? k : x)))}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={`${h.label}: ${c}`}
                      style={[styles.segment, on && { backgroundColor: colors.ink }]}
                    >
                      <Text variant={on ? 'text14Strong' : 'text14Medium'} color={on ? colors.textInverse : colors.textPrimary}>
                        {c}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
        <View style={styles.jar} accessible accessibilityLabel={`Відкладаю щомісяця ${fmt(saving)}, за рік приблизно ${fmt(round(saving * 12))}`}>
          <Image source={JAR} style={{ width: 66, height: 66 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="text14">Відкладаю щомісяця</Text>
            <Text style={styles.jarSum}>{fmt(saving)}</Text>
            <Text variant="text14">за рік ≈ {fmt(round(saving * 12))}</Text>
          </View>
        </View>
      </View>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '48%',
    flexGrow: 1,
    maxWidth: '50%',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(20,35,26,0.06)',
  },
  tileOn: { borderWidth: 1.5, borderColor: colors.ink },
  control: { position: 'absolute', top: 10, right: 12, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  controlIdle: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  paper: { flexDirection: 'row', alignItems: 'center', padding: space.md, backgroundColor: colors.surface, borderRadius: radius.lg },
  paperSum: { fontFamily: fonts.display, fontSize: 16, lineHeight: 24, color: colors.ink },
  card: { gap: 10, padding: space.md, backgroundColor: colors.surface, borderRadius: radius.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  saving: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: LIME },
  segments: { flexDirection: 'row', gap: 4, padding: 3, borderRadius: 12, backgroundColor: colors.backgroundTertiary },
  segment: { flex: 1, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  jar: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, paddingHorizontal: 14, backgroundColor: LIME, borderRadius: radius.lg },
  jarSum: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32, color: colors.ink },
});
