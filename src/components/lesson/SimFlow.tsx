import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Text } from '@/components/Text';
import type { Simulation } from '@/data/lessons';
import type { Lesson, Module } from '@/data/modules';
import { useProgress, type Stars } from '@/store/progress';
import { colors, radius, space } from '@/theme/tokens';
import { useAfterLesson } from './LessonFlow';
import { ArtImage, DoneHeader, FeedbackPanel, fmt, Header, LessonFrame, Option } from './LessonUI';

type Choice = { option: number; wants: number; bank: number };

const WALLET = [require('../../../assets/img/sim/wallet-full.png'), require('../../../assets/img/sim/wallet.png')];
const JAR = [require('../../../assets/img/sim/jar-full.png'), require('../../../assets/img/sim/jar-low.png')];
const num = (n: number) => n.toLocaleString('uk-UA').replace(/\s/g, ' ');
const LIME = '#c6eb7a';

/** Practice «Тиждень після зарплати» (Figma S.1–S.8): five days, five decisions, the wallet for wants and the «банка». */
export function SimFlow({ lesson, module, sim }: { lesson: Lesson; module: Module; sim: Simulation }) {
  const { completeLesson, stars } = useProgress();
  const after = useAfterLesson();
  const [phase, setPhase] = useState<'intro' | 'play' | 'result'>('intro');
  const [choices, setChoices] = useState<Choice[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [risk, setRisk] = useState(false);
  const [first, setFirst] = useState(false);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const last = choices[choices.length - 1];
  const wants = last?.wants ?? sim.wants;
  const bank = last?.bank ?? sim.bank;
  const spent = (i: number) => (i === 0 ? sim.wants : choices[i - 1].wants) - choices[i].wants;
  const riskyDays = sim.days.filter((d) => d.options.some((o) => o.risk)).length;
  const safe = choices.filter((c, i) => sim.days[i].options.some((o) => o.risk) && !sim.days[i].options[c.option].risk).length;

  const finish = (all: Choice[]) => {
    const risky = all.filter((c, i) => sim.days[i].options[c.option].risk).length;
    setFirst(Object.keys(stars).length === 0);
    completeLesson(lesson.id, Math.max(1, 3 - risky) as Stars);
    setPhase('result');
  };

  /** Figma S.5: a risky choice is applied first, then the sheet explains it. */
  const choose = () => {
    if (picked === null) return;
    const day = sim.days[choices.length];
    const o = day.options[picked];
    const cost = o.cost ?? (o.from === 'bank' ? bank : 0);
    const next = [...choices, { option: picked, wants: o.from === 'bank' ? wants : wants - cost, bank: o.from === 'bank' ? bank - cost : bank }];
    setChoices(next);
    if (o.risk) return setRisk(true);
    setPicked(null);
    if (next.length === sim.days.length) finish(next);
  };
  const afterRisk = () => {
    setRisk(false);
    setPicked(null);
    if (choices.length === sim.days.length) finish(choices);
  };

  if (phase === 'intro') {
    return (
      <LessonFrame onClose={close} footer={<Button label="Почати тиждень" onPress={() => setPhase('play')} />}>
        <ArtImage art="sim1-intro" />
        <View style={{ gap: space.sm, paddingHorizontal: 4 }}>
          <Text variant="number24" accessibilityRole="header">
            {sim.title}
          </Text>
          <Text variant="text16" color={colors.textSecondary}>
            {sim.text}
          </Text>
        </View>
        <ArtImage
          art="sim1-budget"
          alt={`На бажання ${fmt(sim.wants)}, можна витрачати. «Банка» ${fmt(sim.bank)}, не чіпати. 5 днів – 5 рішень, мета: банка ціла.`}
        />
      </LessonFrame>
    );
  }

  if (phase === 'result') {
    const next = module.lessons[module.lessons.findIndex((x) => x.id === lesson.id) + 1];
    return (
      <LessonFrame
        onClose={after.leave}
        footer={
          <>
            {next ? <Button label="Далі: підсумковий тест" onPress={() => after.open(next.id, first)} /> : null}
            <Button
              label="Пройти ще раз"
              variant="secondary"
              onPress={() => {
                setChoices([]);
                setPhase('intro');
              }}
            />
            <Button label="Завершити на сьогодні" variant="link" onPress={after.leave} />
          </>
        }
      >
        <DoneHeader stars={Math.max(1, 3 - (riskyDays - safe))} />
        <View style={{ gap: space.sm }}>
          <Money wants={wants} total={sim.wants} bank={bank} bankFull={bank === sim.bank} result />
          <Week sim={sim} choices={choices} spent={spent} today={-1} />
        </View>
        <View style={styles.row}>
          <Stat icon="shield" bg="#e4f6ec" color="#309457" value={`${safe} з ${riskyDays}`} label="без ризику" />
          <Stat icon="wallet" bg="#fdf3ef" color="#d96b52" value={fmt(sim.wants - wants)} label="на бажання" />
        </View>
      </LessonFrame>
    );
  }

  const index = risk ? choices.length - 1 : choices.length;
  const day = sim.days[index];
  const o = picked === null ? null : day.options[picked];
  return (
    <LessonFrame
      total={sim.days.length}
      done={index + 1}
      onClose={close}
      footer={<Button label="Обрати" disabled={picked === null} onPress={choose} />}
      feedback={
        risk && o?.risk ? (
          <FeedbackPanel tone="risk" title={o.risk.title} text={o.risk.text}>
            <Button label="Далі" onPress={afterRisk} />
          </FeedbackPanel>
        ) : null
      }
    >
      <Money wants={wants} total={sim.wants} bank={bank} bankFull={bank === sim.bank} />
      <Week sim={sim} choices={choices.slice(0, index)} spent={spent} today={index} />
      <ArtImage art={day.scene} alt={day.sceneAlt} />
      <Header title={day.text} />
      <View style={{ gap: space.sm }} accessibilityRole="radiogroup">
        {day.options.map((opt, i) => {
          const cost = opt.cost ?? 0;
          const value = opt.amount ?? (cost ? `−${fmt(cost)}` : '0 грн');
          return <Option key={opt.label} label={opt.label} value={value} state={i === picked ? 'selected' : 'idle'} disabled={risk} onPress={() => setPicked(i)} />;
        })}
      </View>
    </LessonFrame>
  );
}

/** Figma «Гаманець і банка»: money left for wants and the savings jar. */
function Money({ wants, total, bank, bankFull, result }: { wants: number; total: number; bank: number; bankFull: boolean; result?: boolean }) {
  return (
    <View style={styles.row}>
      <View style={styles.tile} accessible accessibilityLabel={`На бажання ${fmt(wants)} з ${fmt(total)}`}>
        <Image source={WALLET[wants === total ? 0 : 1]} style={{ width: 69, height: 66 }} contentFit="contain" />
        <Text style={styles.money}>{fmt(wants)}</Text>
        <Text variant="text14" color={colors.textSecondary}>
          {result ? `лишилося з ${num(total)}` : `на бажання з ${num(total)}`}
        </Text>
      </View>
      <View style={styles.tile} accessible accessibilityLabel={`«Банка» ${fmt(bank)}`}>
        <Image source={JAR[bankFull ? 0 : 1]} style={{ width: 66, height: 66 }} contentFit="contain" />
        <Text style={styles.money}>{fmt(bank)}</Text>
        <Text variant="text14" color={colors.textSecondary}>
          {result ? (bankFull ? 'банка ціла' : 'у банці') : 'у банці, не чіпати'}
        </Text>
      </View>
    </View>
  );
}

/** Figma «Тиждень · блокнот»: a ring-bound strip of the five days with what each one cost. */
function Week({ sim, choices, spent, today }: { sim: Simulation; choices: Choice[]; spent: (i: number) => number; today: number }) {
  return (
    <View style={styles.week}>
      <View style={styles.rings} pointerEvents="none">
        {sim.days.map((d) => (
          <View key={d.day} style={styles.ringSlot}>
            <View style={styles.hole} />
            <View style={styles.ring} />
          </View>
        ))}
      </View>
      <View style={styles.days}>
        {sim.days.map((d, i) => {
          const past = i < choices.length;
          const now = i === today;
          const s = past ? spent(i) : 0;
          const value = past ? (s ? `−${num(s)}` : '0 грн') : '-';
          return (
            <View key={d.day} style={[styles.day, past && styles.dayPast, now && styles.dayNow]} accessible accessibilityLabel={`${d.day}: ${past ? value : now ? 'сьогодні' : 'попереду'}`}>
              <Text variant={now ? 'text14Strong' : 'text14Medium'} color={past ? colors.textSecondary : colors.ink}>
                {d.day}
              </Text>
              <Text variant="text14" color={past ? colors.textSecondary : colors.ink}>
                {value}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function Stat({ icon, bg, color, value, label }: { icon: IconName; bg: string; color: string; value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: bg }]}>
        <Icon name={icon} size={18} color={color} strokeWidth={1.2} />
      </View>
      <View style={{ gap: 2, flex: 1 }}>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
        <Text variant="text14" color={colors.textSecondary}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1, alignItems: 'center', gap: 6, padding: space.md, backgroundColor: colors.surface, borderRadius: radius.lg },
  money: { fontFamily: 'Unbounded_600SemiBold', fontSize: 20, lineHeight: 25, color: colors.ink },
  week: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingTop: 20, paddingBottom: space.md, paddingHorizontal: space.lg, marginTop: 8 },
  rings: { position: 'absolute', top: -8, left: space.lg, right: space.lg, flexDirection: 'row', gap: space.sm },
  ringSlot: { flex: 1, alignItems: 'center' },
  hole: { position: 'absolute', top: 12, width: 16, height: 15, borderRadius: 8, backgroundColor: colors.backgroundTertiary },
  ring: { width: 12, height: 22, borderRadius: 8, backgroundColor: '#b9d4f2' },
  days: { flexDirection: 'row', gap: space.sm },
  day: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 4, borderRadius: radius.md, borderWidth: 1, borderColor: '#dfe5e1' },
  dayPast: { backgroundColor: colors.backgroundTertiary, borderColor: colors.backgroundTertiary },
  dayNow: { backgroundColor: LIME, borderColor: LIME },
  stat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: space.md, backgroundColor: colors.surface, borderRadius: radius.lg },
  statIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontFamily: 'Unbounded_600SemiBold', fontSize: 17, lineHeight: 21 },
});
