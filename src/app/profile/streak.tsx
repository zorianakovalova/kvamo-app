import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { GlassButton } from '@/components/GlassButton';
import { Icon, type IconName } from '@/components/Icon';
import { SectionTitle, WEEKDAYS } from '@/components/profile/ProfileUI';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { plural } from '@/data/modules';
import { useProfile } from '@/store/profile';
import { dayKey, useProgress } from '@/store/progress';
import { colors, radius, space } from '@/theme/tokens';

const MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
const RULES: [IconName, string][] = [
  ['check', 'Пройди хоча б один урок за день.'],
  ['clock', 'Вистачить 3–5 хвилин, навіть повторення рахується.'],
  ['bell', 'Дні поза розкладом нагадувань не гасять вогник.'],
];

/** 05 Streak details: the count, this month's calendar and how to keep the streak. */
export default function StreakDetails() {
  const { streak, days } = useProgress();
  const { reminders } = useProfile();
  const now = new Date();
  const today = dayKey(now);
  const y = now.getFullYear();
  const m = now.getMonth();
  const total = new Date(y, m + 1, 0).getDate();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const monthPrefix = `${y}-${String(m + 1).padStart(2, '0')}-`;
  const active = days.filter((d) => d.startsWith(monthPrefix)).length;
  const offDays = reminders?.enabled ? reminders.days : null;

  return (
    <Screen
      nav={<GlassButton icon="chevronLeft" label="Назад" onPress={() => router.back()} />}
      bodyStyle={{ paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.xxxl, gap: space.xxl }}
    >
      <View style={styles.hero} accessible accessibilityLabel={`Твій вогник: ${streak} ${plural(streak, 'день', 'дні', 'днів')} поспіль`}>
        <View style={styles.flame}>
          <Image source={require('../../../assets/img/flame.png')} style={StyleSheet.absoluteFill} contentFit="contain" />
          <Text variant="displayLarge" color={colors.textInverse} style={styles.count}>
            {streak}
          </Text>
        </View>
        <Text variant="text16Strong">{plural(streak, 'день', 'дні', 'днів')} поспіль</Text>
      </View>

      <View style={styles.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text variant="text16Strong">
            {MONTHS[m]} {y}
          </Text>
          <Text variant="text14" color={colors.textSecondary}>
            {active} {plural(active, 'день', 'дні', 'днів')} із заняттями
          </Text>
        </View>
        <View style={styles.week}>
          {WEEKDAYS.map((d) => (
            <View key={d} style={{ width: 40, alignItems: 'center' }}>
              <Text variant="caption" color={colors.textSecondary}>
                {d}
              </Text>
            </View>
          ))}
        </View>
        {weeks.map((w, wi) => (
          <View key={wi} style={styles.week}>
            {w.map((n, i) => {
              if (!n) return <View key={i} style={styles.cell} />;
              const key = `${monthPrefix}${String(n).padStart(2, '0')}`;
              const isToday = key === today;
              const done = days.includes(key);
              const future = key > today;
              const off = !done && !future && !isToday && offDays && !offDays[i];
              return (
                <View
                  key={i}
                  style={[styles.cell, styles.day, done && styles.done, off && styles.off, isToday && (done ? styles.todayDone : styles.today)]}
                  accessibilityLabel={`${n} ${MONTHS[m].toLowerCase()}${done ? ', заняття' : ''}${isToday ? ', сьогодні' : ''}`}
                >
                  <Text
                    variant={done || isToday ? 'text14Strong' : 'text14'}
                    color={isToday && !done ? colors.textInverse : done ? colors.textPrimary : future ? 'rgba(11,16,13,0.32)' : colors.textSecondary}
                  >
                    {n}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
        <View style={styles.legend}>
          <Legend dot={{ backgroundColor: colors.accent }} label="Заняття" />
          <Legend dot={{ backgroundColor: 'rgba(118,138,126,0.12)' }} label="Вихідний" />
          <Legend dot={{ backgroundColor: colors.ink }} label="Сьогодні" />
        </View>
      </View>

      <View style={{ gap: space.md }}>
        <SectionTitle title="Як не втратити вогник" />
        <View style={[styles.card, { gap: space.md }]}>
          {RULES.map(([icon, text]) => (
            <View key={icon} style={{ flexDirection: 'row', gap: space.md }}>
              <Icon name={icon} size={20} strokeWidth={1.5} />
              <Text variant="text14" style={{ flex: 1 }}>
                {text}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

function Legend({ dot, label }: { dot: object; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      <View style={[{ width: 12, height: 12, borderRadius: 6 }, dot]} />
      <Text variant="text14" color={colors.textSecondary}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: space.sm },
  flame: { width: 115, height: 162, alignItems: 'center' },
  count: { position: 'absolute', top: 100 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.glassStrong, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  day: { borderWidth: 1, borderColor: '#dfe5e1' },
  done: { backgroundColor: colors.accent, borderWidth: 0 },
  off: { backgroundColor: 'rgba(118,138,126,0.12)', borderWidth: 0 },
  today: { backgroundColor: colors.ink, borderWidth: 2, borderColor: colors.ink },
  todayDone: { backgroundColor: colors.accent, borderWidth: 2, borderColor: colors.ink },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: space.sm, marginTop: 4 },
});
