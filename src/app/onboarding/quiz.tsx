import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { OptionCard } from '@/components/OptionCard';
import { FlowNav, PickHint, Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { QUIZ } from '@/data/onboarding';
import { useProfile } from '@/store/profile';
import { space } from '@/theme/tokens';

/** 04–06 Three questions to see what the learner already knows. */
export default function Quiz() {
  const { update } = useProfile();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(QUIZ.map(() => null));
  const q = QUIZ[step];
  const chosen = answers[step];
  const last = step === QUIZ.length - 1;

  const next = () => {
    if (chosen == null) return;
    if (!last) return setStep(step + 1);
    update({ quiz: answers as number[] });
    router.push('/onboarding/result');
  };
  const skip = () => {
    update({ quiz: null });
    router.push('/onboarding/result');
  };

  return (
    <Screen
      nav={<FlowNav total={QUIZ.length} done={step + 1} />}
      bodyStyle={{ gap: space.xxl }}
      footer={
        <>
          {chosen == null ? <PickHint text="Обери відповідь, щоб продовжити" /> : null}
          <Button label={last ? 'Дізнатися результат' : 'Далі'} variant={chosen == null ? 'secondary' : 'primary'} disabled={chosen == null} onPress={next} />
          <Button label="Пропустити тест" variant="link" onPress={skip} />
        </>
      }
    >
      <View style={{ gap: space.sm }}>
        <Chip label={`Питання ${step + 1} з ${QUIZ.length}`} size="md" />
        <Text variant="text20Strong" accessibilityRole="header">
          {q.question}
        </Text>
      </View>
      <View style={{ gap: space.md }} accessibilityRole="radiogroup">
        {q.options.map((option, i) => (
          <OptionCard
            key={option}
            label={option}
            selected={chosen === i}
            onPress={() => setAnswers((a) => a.map((v, k) => (k === step ? i : v)))}
          />
        ))}
      </View>
    </Screen>
  );
}
