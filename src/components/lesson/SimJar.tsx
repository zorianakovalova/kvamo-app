import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { colors, fonts, radius, space } from '@/theme/tokens';
import { fmt } from './LessonUI';

/** Pieces of the Module 2 practice «Непередбачені витрати» (Figma 2 · S.1–S.8). */

const PAYSLIP = require('../../../assets/img/sim/s2-payslip.png');
const JAR_OBJ = require('../../../assets/img/sim/s2-jar.png');
const FLAG = require('../../../assets/img/obj/red-flag.png');
const JAR = require('../../../assets/img/sim/jar-full.png');

const GLASS = 80;

/** S.1 title and lead: Unbounded 24/32, then the grey lead 16/24. */
export function JarTitle({ title, text }: { title: string; text: string }) {
  return (
    <View style={{ gap: space.lg, paddingHorizontal: 4 }}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text variant="text16" color={colors.textSecondary}>
        {text}
      </Text>
    </View>
  );
}

/** S.1: what Marta saves, what is in the cushion, and the five months ahead. */
export function JarIntro({ saving, months }: { saving: number; months: number }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={styles.pair}>
        <IntroTile pic={PAYSLIP} label="Відкладає щомісяця" value={fmt(saving)} />
        <IntroTile pic={JAR_OBJ} label="Подушка зараз" value={fmt(0)} />
      </View>
      <DaysRow title={`${months} місяців – ${months} несподіванок`} labels={Array.from({ length: months }, (_, i) => String(i + 1))} a11y={`${months} місяців до фінішу`} />
    </View>
  );
}

/** White card: a caption, then numbered dots → the lime finish flag. */
export function DaysRow({ title, labels, a11y, strong }: { title: string; labels: string[]; a11y: string; strong?: boolean }) {
  return (
    <View style={[styles.white, { paddingTop: 14, paddingBottom: 14, gap: 10 }]}>
      <Text variant="text14Medium">{title}</Text>
      <View style={styles.days} accessible accessibilityLabel={a11y}>
        {labels.map((l) => (
          <View key={l} style={styles.dot}>
            <Text variant="text14" style={strong ? { fontWeight: '600' } : undefined}>
              {l}
            </Text>
          </View>
        ))}
        <Text variant="text16">→</Text>
        <View style={[styles.dot, { backgroundColor: '#c6eb7a' }]}>
          <Icon name="flag" size={18} color={colors.ink} />
        </View>
      </View>
    </View>
  );
}

function IntroTile({ pic, label, value }: { pic: number; label: string; value: string }) {
  return (
    <View style={[styles.white, styles.tile]} accessible accessibilityLabel={`${label}: ${value}`}>
      <Image source={pic} style={{ width: 48, height: 48 }} contentFit="cover" />
      <Text variant="text14" color={colors.textSecondary} style={{ marginTop: 6 }}>
        {label}
      </Text>
      <Text style={styles.money}>{value}</Text>
    </View>
  );
}

/** Month chips: done months white, the current one black, the next ones faded. */
export function MonthChips({ labels, index }: { labels: string[]; index: number }) {
  return (
    <View style={styles.months}>
      {labels.map((l, i) => (
        <View key={l} style={[styles.month, i === index && { backgroundColor: colors.ink }, i > index && { opacity: 0.4 }]}>
          <Text variant="text14Medium" color={i === index ? colors.textInverse : colors.textPrimary}>
            {l}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Jar filled by monthly contributions, the cushion sum and the debts tile. */
export function JarCard({ cushion, debt, goal, step }: { cushion: number; debt: number; goal: number; step: number }) {
  const h = Math.min(GLASS, (cushion / goal) * GLASS);
  const part = (step / goal) * GLASS;
  const lines = [];
  for (let y = part; y < h - 1; y += part) lines.push(y);
  return (
    <View style={styles.jarRow} accessible accessibilityLabel={`Подушка ${fmt(cushion)}, мета ${fmt(goal)}. Борги ${fmt(debt)}`}>
      <View style={{ width: 56, height: 88 }}>
        <View style={styles.lid} />
        <View style={styles.glass}>
          <View style={[styles.fill, { height: h }]} />
          {lines.map((y) => (
            <View key={y} style={[styles.line, { bottom: y - 1.5 }]} />
          ))}
        </View>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="text14" color={colors.textSecondary}>
          Подушка
        </Text>
        <Text style={styles.sum}>{fmt(cushion)}</Text>
        <Text variant="text14" color={colors.textSecondary}>
          мета {fmt(goal)}
        </Text>
      </View>
      <View style={styles.debt}>
        <Image source={FLAG} style={{ width: 32, height: 32, borderRadius: 10 }} contentFit="cover" />
        <Text variant="text14" style={{ fontWeight: '600', marginTop: 2 }}>
          {fmt(debt)}
        </Text>
        <Text variant="text14" color={colors.textSecondary}>
          борги
        </Text>
      </View>
    </View>
  );
}

/** S.8: the cushion collected and the debts, under the stars. */
export function JarResult({ cushion, debt, goal }: { cushion: number; debt: number; goal: number }) {
  const goalText = fmt(goal).replace(' грн', '');
  return (
    <View style={styles.pair}>
      <View style={[styles.white, styles.result]} accessible accessibilityLabel={`Подушка ${fmt(cushion)}`}>
        <Image source={JAR} style={{ width: 66, height: 66 }} contentFit="contain" />
        <Text style={styles.money}>{fmt(cushion)}</Text>
        <Text variant="text14" color={colors.textSecondary}>
          {cushion >= goal ? `мета ${goalText} зібрано` : `мета ${goalText} грн`}
        </Text>
      </View>
      <View style={[styles.white, styles.result]} accessible accessibilityLabel={`Боргів ${fmt(debt)}`}>
        <Image source={FLAG} style={{ width: 66, height: 66, borderRadius: 16 }} contentFit="cover" />
        <Text style={styles.money}>{fmt(debt)}</Text>
        <Text variant="text14" color={colors.textSecondary}>
          боргів
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: space.sm },
  white: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: space.lg },
  tile: { flex: 1, paddingTop: 14, paddingBottom: 14 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32, color: colors.ink },
  money: { fontFamily: fonts.display, fontSize: 20, lineHeight: 25, color: colors.ink, marginTop: 6 },
  days: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f6f8f6' },
  months: { flexDirection: 'row', justifyContent: 'space-between' },
  month: { height: 36, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center', backgroundColor: colors.surface },
  jarRow: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 100 },
  lid: { position: 'absolute', left: 10, top: 0, width: 36, height: 10, borderRadius: 4, backgroundColor: '#c8d0cb' },
  glass: { position: 'absolute', left: 0, top: 8, width: 56, height: GLASS, borderRadius: 18, overflow: 'hidden', backgroundColor: colors.surface },
  fill: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#a9d25a' },
  line: { position: 'absolute', left: 0, right: 0, height: 3, backgroundColor: colors.surface },
  sum: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32, color: colors.ink },
  debt: { width: 100, height: 96, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  result: { flex: 1, alignItems: 'center', paddingTop: 12, paddingBottom: 12, gap: 0 },
});
