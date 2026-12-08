import { router } from 'expo-router';
import { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View, type ImageStyle } from 'react-native';

import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Callout } from '@/components/library/LibraryUI';
import { TestStepDone } from '@/components/path/Cube';
import { BadgeArt } from '@/components/profile/ProfileUI';
import { Text } from '@/components/Text';
import { BADGES } from '@/data/badges';
import type { Art, Test, TestQuestion } from '@/data/lessons';
import { findLesson, MODULES, plural, type Lesson, type Module } from '@/data/modules';
import { useProgress, type Stars } from '@/store/progress';
import { colors, fonts, radius, space } from '@/theme/tokens';
import { useAfterLesson } from './LessonFlow';
import { ArtImage, DataTable, DoneHeader, FeedbackPanel, Header, LeaveSheet, LessonChip, LessonFrame, Message, Option, OptionTile, type OptionState } from './LessonUI';
import { Stat } from './SimFlow';

type Phase =
  | { name: 'intro' }
  | { name: 'question'; index: number; picked: number[]; checked: boolean }
  | { name: 'result' }
  | { name: 'review'; index: number }
  | { name: 'badge' };

const same = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));
const openLesson = (id: string) => router.push({ pathname: '/lesson/[id]', params: { id } });

/** Final module test from Figma: intro, 10 questions, pass or fail result, mistake review, badge, second attempt. */
export function TestFlow({ lesson, module, test }: { lesson: Lesson; module: Module; test: Test }) {
  const { completeLesson, stars } = useProgress();
  const after = useAfterLesson();
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<Phase>({ name: 'intro' });
  const [answers, setAnswers] = useState<number[][]>([]);
  const [leaving, setLeaving] = useState(false);
  const [previous, setPrevious] = useState<number | null>(null);
  const copy = test.copy;
  /** Figma screens of Modules 1–2 (facts intro, badge screen, score card); Module 3 keeps its own copy screens. */
  const fresh = !copy || !!test.topics;
  const questions = test.attempts[attempt % test.attempts.length];
  const total = questions.length;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const score = answers.filter((a, i) => same(a, questions[i].correct)).length;
  const mistakes = questions.map((q, i) => ({ q, i })).filter(({ i }) => answers[i] && !same(answers[i], questions[i].correct));
  const passed = score >= test.pass;

  const start = () => {
    setAnswers([]);
    setPhase({ name: 'question', index: 0, picked: [], checked: false });
  };

  if (phase.name === 'intro' && copy && !fresh) {
    const topics = [...questions.reduce((m, q) => m.set(q.topic, (m.get(q.topic) ?? 0) + 1), new Map<string, number>())];
    return (
      <LessonFrame onClose={close} footer={<Button label={attempt > 0 ? `Почати спробу ${attempt + 1}` : 'Почати тест'} onPress={start} />}>
        {attempt === 0 ? <ArtImage art={test.art ?? 'test1-intro'} /> : null}
        <Header chips={attempt > 0 ? [`Спроба ${attempt + 1}`] : copy.introChips} />
        {attempt > 0 ? (
          <>
            <Header title="Нові питання, ті самі теми" sub="Минулих питань тут не буде. Більше уваги темам, де були помилки." />
            <DataTable title="Цього разу" rows={topics.map(([t, n]) => [t, `${n} ${plural(n, 'питання', 'питання', 'питань')}`])} />
            {previous != null ? <Message text={`Минула спроба: ${previous} з ${total}. Зараховується найкращий результат.`} /> : null}
          </>
        ) : (
          <>
            <Header title={copy.introTitle} sub={copy.introText} />
            <DataTable
              rows={[
                ['Питань', String(total)],
                ['Час', `≈ ${test.minutes} хв`],
                ['Щоб отримати бейдж', `від ${test.pass} з ${total}`],
              ]}
            />
            {copy.introNote ? <Message text={copy.introNote} /> : null}
          </>
        )}
      </LessonFrame>
    );
  }

  if (phase.name === 'intro') {
    return (
      <LessonFrame onClose={close} footer={<Button label={attempt > 0 && test.retryText ? `Почати спробу ${attempt + 1}` : 'Почати тест'} onPress={start} />}>
        <ArtImage art={test.art ?? 'test1-intro'} />
        {attempt > 0 ? (
          <View style={{ flexDirection: 'row' }}>
            <LessonChip label={`Спроба ${attempt + 1}`} />
          </View>
        ) : null}
        <Header title="Підсумковий тест" display />
        <Text variant="text16" color={colors.textSecondary}>
          {attempt > 0 ? (test.retryText ?? 'Питання інші, тема та сама. Ти вже знаєш, на що звернути увагу.') : (copy?.introText ?? `${total} питань з усіх занять модуля. Можна пройти ще раз.`)}
        </Text>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Fact icon="book" color="#4573bf" bg="#d2e4fa" value={String(total)} label={plural(total, 'питання', 'питання', 'питань')} />
          <Fact icon="clock" color="#306b33" bg="#c6eb7a" value={`≈ ${test.minutes} хв`} label={test.minutesLabel ?? 'на проходження'} />
          <Fact icon="trophy" color="#309457" bg="#e4f6ec" value={`${test.pass} з ${total}`} label="щоб скласти" />
        </View>
        {test.topics ? (
          <View style={styles.topics}>
            <Text variant="text14Medium" color={colors.textSecondary}>
              Що перевіримо
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {test.topics.map((t) => (
                <View key={t} style={styles.topic}>
                  <Text variant="text14Medium">{t}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </LessonFrame>
    );
  }

  if (phase.name === 'question') {
    const q = questions[phase.index];
    const multi = q.correct.length > 1;
    const right = same(phase.picked, q.correct);
    const pick = (i: number) =>
      setPhase({ ...phase, picked: multi ? (phase.picked.includes(i) ? phase.picked.filter((x) => x !== i) : [...phase.picked, i]) : [i] });
    const state = (i: number): OptionState => {
      const on = phase.picked.includes(i);
      if (!phase.checked) return on ? 'selected' : 'idle';
      if (on) return q.correct.includes(i) ? 'right' : 'wrong';
      return q.correct.includes(i) ? 'right' : 'idle';
    };
    const next = () => {
      const all = [...answers, phase.picked];
      setAnswers(all);
      if (phase.index < total - 1) return setPhase({ name: 'question', index: phase.index + 1, picked: [], checked: false });
      const result = all.filter((a, i) => same(a, questions[i].correct)).length;
      setPrevious(result);
      if (result >= test.pass) completeLesson(lesson.id, rating(result, total));
      setPhase({ name: 'result' });
    };
    return (
      <>
        <LessonFrame
          total={total}
          done={phase.index + 1}
          onClose={() => setLeaving(true)}
          footer={<Button label={copy ? 'Відповісти' : 'Перевірити'} disabled={!phase.picked.length} onPress={() => setPhase({ ...phase, checked: true })} />}
          feedback={
            phase.checked ? (
              <FeedbackPanel tone={right ? 'right' : 'wrong'} title={right ? 'Правильно!' : 'Не зовсім'} text={right ? q.explain : (q.wrongExplain ?? q.explain)}>
                <Button label={copy ? (phase.index === total - 1 ? 'До результату' : 'Наступне питання') : 'Далі'} onPress={next} />
                {!right ? <Button label={`Повторити заняття «${lessonName(q)}»`} variant="link" onPress={() => openLesson(q.lesson)} /> : null}
              </FeedbackPanel>
            ) : null
          }
        >
          <Header chips={[`Питання ${phase.index + 1} з ${total}`]} />
          <Header title={q.q} />
          {q.art ? <ArtImage art={q.art} alt={q.alt} style={BLEED[q.art]} /> : null}
          {q.icons ? (
            <View style={styles.grid} accessibilityRole="radiogroup">
              {q.options.map((o, i) => (
                <OptionTile key={o} label={o} icon={q.icons![i]} state={state(i)} disabled={phase.checked} onPress={() => pick(i)} />
              ))}
            </View>
          ) : (
            <View style={{ gap: space.sm }} accessibilityRole={multi ? undefined : 'radiogroup'}>
              {q.options.map((o, i) => (
                <Option key={o} label={o} checkbox={multi} state={state(i)} disabled={phase.checked} onPress={() => pick(i)} />
              ))}
            </View>
          )}
        </LessonFrame>
        <LeaveSheet
          visible={leaving}
          title="Вийти з тесту?"
          text="Відповіді цієї спроби не збережуться. Почати знову можна будь-коли."
          stay="Продовжити тест"
          leave="Вийти"
          onStay={() => setLeaving(false)}
          onLeave={() => {
            setLeaving(false);
            close();
          }}
        />
      </>
    );
  }

  if (phase.name === 'review' && copy) {
    // Module 2 and 3 copy: one mistake at a time, opened from the result table.
    const { q, i } = mistakes[phase.index];
    const picked = answers[i];
    return (
      <LessonFrame
        onClose={() => setPhase({ name: 'result' })}
        footer={
          <>
            <Button label={`Повторити заняття «${lessonName(q)}»`} onPress={() => openLesson(q.lesson)} />
            <Button label="Назад до результату" variant="link" onPress={() => setPhase({ name: 'result' })} />
          </>
        }
      >
        <Header chips={['Розбір помилки']} count={`Питання ${i + 1}`} />
        <Header title={q.q} />
        <View style={{ gap: space.sm }}>
          {q.options.map((o, k) => {
            const right = q.correct.includes(k);
            const mine = picked.includes(k);
            if (!right && !mine) return null;
            return <Option key={o} label={o} sub={right ? 'Правильна відповідь' : 'Твоя відповідь'} checkbox={q.correct.length > 1} state={right ? 'right' : 'wrong'} disabled />;
          })}
        </View>
        <Callout text={q.explain} tone="example" />
      </LessonFrame>
    );
  }

  if (phase.name === 'review') {
    const { q, i } = mistakes[phase.index];
    const picked = answers[i];
    const last = phase.index === mistakes.length - 1;
    return (
      <LessonFrame
        total={mistakes.length}
        done={phase.index + 1}
        onClose={() => setPhase({ name: 'result' })}
        footer={
          <>
            <Button label="Далі" onPress={() => setPhase(last ? { name: 'result' } : { name: 'review', index: phase.index + 1 })} />
            <Button label={`Повторити заняття «${q.topic}»`} variant="link" onPress={() => openLesson(q.lesson)} />
          </>
        }
      >
        <Header chips={['Розбір помилок']} count={`${phase.index + 1} з ${mistakes.length}`} />
        <Header title={q.q} />
        <View style={{ gap: space.sm }}>
          {q.options.map((o, k) => (
            <Option key={o} label={o} checkbox={q.correct.length > 1} state={q.correct.includes(k) ? 'right' : picked.includes(k) ? 'wrong' : 'idle'} disabled />
          ))}
        </View>
        <Callout text={q.explain} tone="example" />
      </LessonFrame>
    );
  }

  if (phase.name === 'badge' && fresh) {
    const badge = BADGES.find((b) => b.module?.id === module.id);
    const lessons = module.lessons.filter((x) => x.kind === 'lesson');
    const next = MODULES[module.number];
    const home = () => router.dismissTo('/');
    return (
      <LessonFrame
        onClose={home}
        footer={
          <>
            <Button label={copy?.nextCta ?? (next ? `До модуля ${next.number}` : 'На головну')} onPress={home} />
            {next ? (
              <Button label="На головну" variant="link" onPress={home} />
            ) : copy?.badgeLink ? (
              <Button label={copy.badgeLink.label} variant="link" onPress={() => router.push(copy.badgeLink!.href)} />
            ) : null}
          </>
        }
      >
        <View style={{ alignItems: 'center', gap: 6 }}>
          {test.badgeArt ? (
            <ArtImage art={test.badgeArt} alt={badge ? `Бейдж «${badge.title}»` : undefined} />
          ) : badge ? (
            <BadgeArt badge={badge} earned size={176} />
          ) : null}
          {badge ? (
            <Text variant="title1" accessibilityRole="header" style={{ textAlign: 'center' }}>
              Бейдж «{badge.title}»
            </Text>
          ) : null}
          <Text variant="text16" color={colors.textSecondary} style={{ textAlign: 'center' }}>
            Модуль {module.number} пройдено
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Stat icon="book" bg="#d2e4fa" color="#4573bf" value={`${lessons.filter((x) => stars[x.id]).length} з ${lessons.length}`} label="занять" />
          <Stat icon="trophy" bg="#e4f6ec" color="#309457" value={`${score} з ${total}`} label="у тесті" />
        </View>
        {next ? (
          <Pressable
            onPress={home}
            accessibilityRole="button"
            accessibilityLabel={`Модуль ${next.number}: ${test.nextTitle ?? next.title}`}
            style={({ pressed }) => [styles.next, pressed && { opacity: 0.85 }]}
          >
            <Image source={NEXT_PIC[module.id] ?? NEXT_JAR} style={{ width: 56, height: 56, borderRadius: 12 }} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="text14" color={colors.textSecondary}>
                Модуль {next.number}
              </Text>
              <Text variant="subheadlineStrong" style={{ lineHeight: 18 }}>
                {test.nextTitle ?? next.title}
              </Text>
            </View>
            <Icon name="chevronRight" size={20} color={colors.ink} />
          </Pressable>
        ) : null}
      </LessonFrame>
    );
  }

  if (phase.name === 'badge') {
    const badge = BADGES.find((b) => b.module?.id === module.id);
    const lessons = module.lessons.filter((x) => x.kind === 'lesson');
    const home = () => router.dismissTo('/');
    return (
      <LessonFrame
        onClose={home}
        footer={
          <>
            <Button label={copy?.nextCta ?? `До модуля ${module.number + 1}`} onPress={home} />
            {copy?.badgeLink ? (
              <Button label={copy.badgeLink.label} variant="link" onPress={() => router.push(copy.badgeLink!.href)} />
            ) : (
              <Button label="На головну" variant="link" onPress={home} />
            )}
          </>
        }
      >
        <View style={{ alignItems: 'center', gap: space.lg, paddingTop: space.sm }}>
          {badge ? <BadgeArt badge={badge} earned size={160} /> : null}
          <Text variant="subheadline" color={colors.textSecondary} accessibilityRole="header" style={{ textAlign: 'center' }}>
            {copy ? `Модуль ${module.number} «${copy.moduleTitle}» пройдено` : `Модуль ${module.number} пройдено`}
          </Text>
        </View>
        <DataTable
          rows={[
            [copy ? 'Занять' : 'Заняття', `${lessons.filter((x) => stars[x.id]).length} з ${lessons.length}`],
            [copy ? 'У тесті' : 'Підсумковий тест', `${score} з ${total}`],
          ]}
        />
        {test.nextModule ? <Message text={test.nextModule} /> : null}
        {copy?.badgeCallout ? <Callout text={copy.badgeCallout} tone="example" /> : null}
        {copy?.badgeNote ? (
          <Text variant="footnote" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
            {copy.badgeNote}
          </Text>
        ) : null}
      </LessonFrame>
    );
  }

  const again = () => {
    setAttempt(attempt + 1);
    setAnswers([]);
    setPhase({ name: 'intro' });
  };

  if (passed && copy && !fresh) {
    return (
      <LessonFrame
        onClose={() => setPhase({ name: 'badge' })}
        footer={
          <>
            <Button label="До бейджа" onPress={() => setPhase({ name: 'badge' })} />
            <Button label="Пройти ще раз з новими питаннями" variant="secondary" onPress={again} />
          </>
        }
      >
        <DoneHeader title="Тест складено" stars={score === total ? 3 : score >= total - 2 ? 2 : 1} sub={`${score} з ${total} правильних`} />
        <Callout text={`Модуль ${module.number} пройдено. Бейдж уже в профілі.`} />
        {mistakes.length ? (
          <DataTable
            title={`${mistakes.length} ${plural(mistakes.length, 'помилка', 'помилки', 'помилок')}`}
            rows={mistakes.map(({ q, i }) => [`Питання ${i + 1}: ${q.short}`, q.topic])}
            onRowPress={(k) => setPhase({ name: 'review', index: k })}
          />
        ) : null}
      </LessonFrame>
    );
  }

  if (!passed && copy && !fresh) {
    return (
      <LessonFrame
        onClose={after.leave}
        footer={
          <>
            <Button label="Пройти ще раз" onPress={again} />
            <Button label="Спершу повторити заняття" variant="secondary" onPress={() => openLesson(mistakes[0].q.lesson)} />
          </>
        }
      >
        <View style={{ alignItems: 'center', gap: space.sm }}>
          <TestStepDone />
          <Text variant="title1" accessibilityRole="header" style={{ textAlign: 'center' }}>
            Ще трохи практики
          </Text>
          <Text variant="subheadline" color={colors.textSecondary} style={{ textAlign: 'center' }}>
            {score} з {total}. Для бейджа потрібно {test.pass} з {total}.
          </Text>
        </View>
        <Callout text={copy.failCallout} />
        <DataTable title="Що варто повторити" rows={byLesson(mistakes.map((m) => m.q))} />
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: space.md }}>
          <Text variant="subheadline">{copy.failNote}</Text>
        </View>
      </LessonFrame>
    );
  }

  // Result
  if (passed) {
    return (
      <LessonFrame
        onClose={() => setPhase({ name: 'badge' })}
        footer={
          <>
            <Button label={copy ? 'До бейджа' : 'Отримати бейдж'} onPress={() => setPhase({ name: 'badge' })} />
            {copy ? (
              <Button label="Пройти ще раз з новими питаннями" variant="secondary" onPress={again} />
            ) : mistakes.length ? (
              <Button label="Розібрати помилки" variant="secondary" onPress={() => setPhase({ name: 'review', index: 0 })} />
            ) : null}
          </>
        }
      >
        <DoneHeader title="Тест складено" stars={rating(score, total)} sub={`${score} з ${total} правильних`} />
        <Callout text={`Модуль ${module.number} пройдено. Бейдж уже в профілі.`} />
        {mistakes.length ? (
          <DataTable
            title="Помилки"
            large
            rows={mistakes.map(({ q, i }) => [`${i + 1}. ${q.short}`, q.topic])}
            onRowPress={copy ? (k) => setPhase({ name: 'review', index: k }) : undefined}
          />
        ) : null}
      </LessonFrame>
    );
  }

  return (
    <LessonFrame
      onClose={after.leave}
      footer={
        <>
          {copy ? (
            <>
              <Button label="Пройти ще раз" onPress={again} />
              <Button label="Спершу повторити заняття" variant="secondary" onPress={() => openLesson(mistakes[0].q.lesson)} />
            </>
          ) : (
            <>
              {mistakes.length ? <Button label="Повторити помилки" onPress={() => setPhase({ name: 'review', index: 0 })} /> : null}
              <Button
                label="Пройти тест ще раз"
                variant="secondary"
                onPress={() => {
                  setAttempt(attempt + 1);
                  setAnswers([]);
                  setPhase({ name: 'intro' });
                }}
              />
              <Button label="Завершити на сьогодні" variant="link" onPress={after.leave} />
            </>
          )}
        </>
      }
    >
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Image source={RATING_OFF} style={{ width: 144, height: 78 }} contentFit="contain" accessibilityLabel="0 з 3 зірок" />
        <Text variant="title1" accessibilityRole="header" style={{ textAlign: 'center' }}>
          Ще трохи практики
        </Text>
      </View>
      <Score score={score} total={total} pass={test.pass} />
      <View style={styles.repeat}>
        <Text variant="text14" color={colors.textSecondary} style={{ paddingBottom: 0 }}>
          Варто повторити
        </Text>
        {repeatRows(mistakes.map((m) => m.q)).map((r, i, all) => (
          <View key={r.id} style={[styles.repeatRow, i < all.length - 1 && styles.divider]}>
            <View style={[styles.repeatIcon, { backgroundColor: r.bg }]}>
              <Icon name={r.icon} size={24} color={colors.ink} strokeWidth={1.6} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant="text16Strong">{r.title}</Text>
              <Text variant="text14" color={colors.textSecondary}>
                {r.n} {plural(r.n, 'помилка', 'помилки', 'помилок')}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </LessonFrame>
  );
}

/** Stars for a passed test: Figma T.14 shows three stars for 8 of 10. */
const rating = (score: number, total: number): Stars => (score >= total - 2 ? 3 : score >= total - 3 ? 2 : 1);

/** Figma pictures overhang their frames (shadow, sticker); keep the layout spacing of the frame. */
const BLEED: Partial<Record<Art, ImageStyle>> = {
  't1-contract': { marginTop: -2, marginBottom: -26 },
  't1-cashback': { marginTop: -12 },
  't2-rate': { marginBottom: -8 },
};

const RATING_OFF = require('../../../assets/img/rating/r0.png');
const NEXT_JAR = require('../../../assets/img/lesson/t1-next-jar.png');
const NEXT_PIC: Record<string, number> = { m2: require('../../../assets/img/lesson/t2-next.png') };

/** Lesson rows of «Варто повторити» (Figma T.17). */
const REPEAT: Record<string, { title: string; icon: IconName; bg: string }> = {
  m1l2: { title: 'Дохід: брудна і чиста', icon: 'wallet', bg: '#d2e4fa' },
  m1l3: { title: 'Потреби і бажання', icon: 'compass', bg: '#e4f6ec' },
  m1l4: { title: 'Правило 50/30/20', icon: 'book', bg: '#d8f28a' },
  m1l5: { title: 'Облік витрат', icon: 'clock', bg: '#f1f6fd' },
  m1l6: { title: 'Пастки витрат', icon: 'shield', bg: '#fdf3ef' },
  m2l2: { title: 'Спочатку заплати собі', icon: 'wallet', bg: '#e4f6ec' },
  m2l3: { title: 'Фінансова подушка', icon: 'wallet', bg: '#d2e4fa' },
  m2l4: { title: 'Інфляція', icon: 'book', bg: '#d8f28a' },
  m2l5: { title: 'Депозит і складний відсоток', icon: 'trend', bg: '#e4f6ec' },
  m2l6: { title: 'Ціль накопичення', icon: 'flag', bg: '#f1f6fd' },
  m2l7: { title: 'Непередбачені витрати', icon: 'shield', bg: '#fdf3ef' },
  m3l1: { title: 'Інвестування і заощадження', icon: 'compass', bg: '#e4f6ec' },
  m3l2: { title: 'Ризик і дохідність', icon: 'wallet', bg: '#d2e4fa' },
  m3l3: { title: 'Диверсифікація', icon: 'compass', bg: '#e4f6ec' },
  m3l4: { title: 'ОВДП', icon: 'shield', bg: '#f1f6fd' },
  m3l5: { title: 'Акції та фонди', icon: 'book', bg: '#d8f28a' },
  m3l6: { title: 'Шахраї', icon: 'shield', bg: '#fdf3ef' },
  m3l7: { title: 'Перші 1 000 грн', icon: 'trend', bg: '#e4f6ec' },
};

/** Lesson name for «Повторити заняття «…»» (Module 2 Figma names the lesson, not the short topic). */
const lessonName = (q: TestQuestion) => (q.lesson.startsWith('m2') ? (REPEAT[q.lesson]?.title ?? q.topic) : q.topic);

function repeatRows(qs: TestQuestion[]) {
  const counts = new Map<string, number>();
  qs.forEach((q) => counts.set(q.lesson, (counts.get(q.lesson) ?? 0) + 1));
  return [...counts].map(([id, n]) => ({ id, n, ...(REPEAT[id] ?? { title: findLesson(id)?.title ?? id, icon: 'book' as IconName, bg: '#d2e4fa' }) }));
}

/** Fact tile on the test intro (Figma T.1 «Факти тесту»). */
function Fact({ icon, color, bg, value, label }: { icon: IconName; color: string; bg: string; value: string; label: string }) {
  return (
    <View style={styles.fact}>
      <View style={[styles.factIcon, { backgroundColor: bg }]}>
        <Icon name={icon} size={18} color={color} strokeWidth={1.4} />
      </View>
      <Text style={styles.factValue}>{value}</Text>
      {/* Figma lets «на проходження» run into the tile padding. */}
      <Text variant="text14" color={colors.textSecondary} style={{ marginHorizontal: -8, textAlign: 'center' }}>
        {label}
      </Text>
    </View>
  );
}

/** Score card with ten cells and the pass mark (Figma T.17 «Рахунок»). */
function Score({ score, total, pass }: { score: number; total: number; pass: number }) {
  const need = pass - score;
  return (
    <View style={styles.score} accessible accessibilityLabel={`${score} з ${total} правильних, поріг ${pass}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4, flex: 1 }}>
          <Text style={styles.scoreValue}>{score}</Text>
          <Text variant="subheadlineMedium" color={colors.textSecondary}>
            з {total}
          </Text>
        </View>
        {need > 0 ? (
          <View style={styles.topic}>
            <Text variant="text14Medium">ще {need} до заліку</Text>
          </View>
        ) : null}
      </View>
      <View>
        <View style={{ flexDirection: 'row', gap: 4, height: 20, alignItems: 'center' }}>
          {Array.from({ length: total }, (_, i) => (
            <View
              key={i}
              style={[
                styles.cell,
                i < score ? { backgroundColor: colors.accent } : i < pass ? { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.ink } : { backgroundColor: colors.backgroundTertiary },
              ]}
            />
          ))}
          <View style={[styles.mark, { left: `${(pass / total) * 100}%` }]} />
        </View>
        <View style={{ flexDirection: 'row' }}>
          <Text variant="text14" color={colors.textSecondary} style={{ flex: 1 }}>
            правильні
          </Text>
          <Text variant="text14Medium" style={{ position: 'absolute', right: `${100 - (pass / total) * 100}%` }}>
            поріг {pass}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fact: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 14, paddingHorizontal: 8, backgroundColor: colors.surface, borderRadius: 12 },
  factIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  factValue: { fontFamily: fonts.display, fontSize: 18, lineHeight: 22, color: colors.ink },
  topics: { gap: space.md, padding: space.lg, backgroundColor: colors.surface, borderRadius: radius.lg },
  topic: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.pill, backgroundColor: colors.backgroundTertiary },
  next: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, backgroundColor: colors.surface, borderRadius: radius.lg },
  score: { gap: space.md, paddingVertical: 14, paddingHorizontal: space.lg, backgroundColor: colors.surface, borderRadius: radius.lg },
  scoreValue: { fontFamily: fonts.display, fontSize: 28, lineHeight: 35, color: colors.ink },
  cell: { flex: 1, height: 14, borderRadius: 4 },
  mark: { position: 'absolute', top: 0, width: 2, height: 20, marginLeft: -3, borderRadius: 1, backgroundColor: colors.ink },
  repeat: { paddingTop: 14, paddingBottom: 6, paddingHorizontal: space.lg, backgroundColor: colors.surface, borderRadius: radius.lg },
  repeatRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  repeatIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  divider: { borderBottomWidth: 1, borderBottomColor: 'rgba(11,16,13,0.1)' },
});

function byLesson(qs: TestQuestion[]): [string, string][] {
  const counts = new Map<string, number>();
  qs.forEach((q) => counts.set(q.lesson, (counts.get(q.lesson) ?? 0) + 1));
  return [...counts].map(([id, n]) => [findLesson(id)?.title ?? id, `${n} ${plural(n, 'помилка', 'помилки', 'помилок')}`]);
}
