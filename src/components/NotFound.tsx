import { Image } from 'expo-image';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen, ScreenHeader } from '@/components/Screen';
import { space } from '@/theme/tokens';

/** Shown for an unknown address or a lesson id that no longer exists: the frog, a short reason and a way back to the path. */
export function NotFound({ title = 'Сторінку не знайдено', text = 'Можливо, посилання застаріло. Повернися на Шлях і продовжуй навчання.' }: { title?: string; text?: string }) {
  return (
    <Screen scroll={false} footer={<Button label="Повернутися на Шлях" onPress={() => router.replace('/')} />} bodyStyle={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: space.xl, paddingHorizontal: space.lg }}>
      <Image source={require('../../assets/img/result-0.png')} style={{ width: 200, height: 200 }} contentFit="contain" accessibilityIgnoresInvertColors />
      <View style={{ alignSelf: 'stretch' }}>
        <ScreenHeader title={title} description={text} align="center" />
      </View>
    </Screen>
  );
}
