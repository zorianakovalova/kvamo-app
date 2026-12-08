import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Icon } from '@/components/Icon';
import { Screen, ScreenHeader } from '@/components/Screen';
import { Text } from '@/components/Text';
import { QUIZ } from '@/data/onboarding';
import { useProfile } from '@/store/profile';
import { colors, radius, space } from '@/theme/tokens';

const MASCOT = {
  strong: require('../../../assets/img/result-3.png'),
  good: require('../../../assets/img/result-2.png'),
  start: require('../../../assets/img/result-0.png'),
  skip: require('../../../assets/img/result-skip.png'),
};
const LEARN = '#e8a740';

function verdict(score: number | null) {
  if (score === null) return { title: 'Почнемо з основ', text: 'Рівень визначимо по ходу перших уроків. Тест можна пройти пізніше в профілі.', pic: MASCOT.skip };
  if (score === 3) return { title: 'Сильна база!', text: 'Ти вже добре орієнтуєшся.\nБудемо рухатися швидше й більше практикуватися на реальних ситуаціях.', pic: MASCOT.strong };
  if (score === 2) return { title: 'Хороший старт!', text: 'Ти знаєш більше, ніж багато однолітків. Почнемо з тем, де є прогалини.', pic: MASCOT.good };
  return { title: 'Є з чого почати', text: 'Це нормально: саме для цього існує Квамо. Пояснимо все з нуля, простими словами.', pic: MASCOT.start };
}

/** 07 Test result: score, verdict and which topics we will study. */
export default function Result() {
  const { quiz } = useProfile();
  const score = quiz ? quiz.filter((a, i) => a === QUIZ[i].correct).length : null;
  const v = verdict(score);

  return (
    <Screen
      bodyStyle={score === null ? { flexGrow: 1, justifyContent: 'center', gap: space.lg } : { gap: space.lg, paddingTop: space.xl }}
      footer={<Button label="Налаштувати навчання" onPress={() => router.push('/onboarding/goal')} />}
    >
      <View style={[styles.illustration, score === null && { height: 200 }]}>
        <Image source={v.pic} style={score === null ? { width: 200, height: 200 } : styles.mascot} contentFit="contain" />
        {score !== null && (
          <View style={styles.score}>
            <Text variant="title1" color={colors.textInverse}>
              {score}/{QUIZ.length}
            </Text>
          </View>
        )}
      </View>

      <View style={{ gap: score === null ? 0 : space.xxxl, alignItems: 'center' }}>
        {score !== null && <Chip label={`Правильних відповідей: ${score} з ${QUIZ.length}`} size="md" style={{ alignSelf: 'center' }} />}
        <ScreenHeader title={v.title} description={v.text} align="center" />
      </View>

      {quiz && (
        <View style={styles.topics}>
          {QUIZ.map((q, i) => {
            const known = quiz[i] === q.correct;
            return (
              <View key={q.topic} style={[styles.row, i > 0 && styles.divider]}>
                <Text variant="text16Medium" style={{ flex: 1 }}>
                  {q.topic}
                </Text>
                <View style={styles.status}>
                  <Icon name={known ? 'check' : 'flag'} size={16} color={known ? colors.brand : LEARN} />
                  <Text variant="text14Strong">
                    {known ? 'знаєш' : 'вивчимо'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  illustration: { height: 176, alignItems: 'center' },
  mascot: { width: 176, height: 176 },
  score: {
    position: 'absolute',
    top: 16,
    left: '50%',
    marginLeft: 62,
    backgroundColor: colors.ink,
    borderRadius: radius.lg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    transform: [{ rotate: '4deg' }],
  },
  topics: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: space.lg },
  row: { height: 48, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  divider: { borderTopWidth: 1, borderTopColor: colors.backgroundTertiary },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
