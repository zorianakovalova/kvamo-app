import { View } from 'react-native';

import { Button } from '@/components/Button';
import { BottomSheet } from '@/components/library/LibraryUI';
import { Text } from '@/components/Text';
import { plural, type Lesson, type Module } from '@/data/modules';
import type { Stars } from '@/store/progress';
import { colors, space } from '@/theme/tokens';
import { LessonBook } from './LessonBook';

export type PathTap = { lesson: Lesson; module: Module; index: number; stars?: Stars };

/**
 * Tap on a finished or a locked book on the path. Follows Figma «Симуляція: пройти ще раз» (07 Бібліотека):
 * bottom sheet with the art, the title, one line of state and the main action.
 */
export function LessonSheet({ tap, current, onClose, onOpen }: { tap: PathTap | null; current?: Lesson; onClose: () => void; onOpen: (lesson: Lesson) => void }) {
  const done = !!tap?.stars;
  return (
    <BottomSheet visible={!!tap} onClose={onClose}>
      {tap ? (
        <>
          <View style={{ alignItems: 'center', marginTop: space.xl }}>
            <View style={{ width: 130, height: 152 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <LessonBook moduleId={tap.module.id} index={tap.index} state={done ? 'done' : 'locked'} stars={tap.stars ?? 0} />
            </View>
          </View>
          <View style={{ gap: space.sm, marginTop: space.lg, paddingHorizontal: 4 }}>
            <Text variant="title1" accessibilityRole="header" style={{ textAlign: 'center' }}>
              {done ? tap.lesson.title.replace(/^Практика: (.)/, (_, c: string) => c.toUpperCase()) : 'Заняття поки закрите'}
            </Text>
            <Text variant="body" color={colors.textSecondary} style={{ textAlign: 'center' }}>
              {done
                ? `Заняття вже пройдено: ${tap.stars} ${plural(tap.stars!, 'зірка', 'зірки', 'зірок')} з 3. Можна пройти ще раз, щоб повторити або покращити результат.`
                : current
                  ? `«${tap.lesson.title}» відкриється, коли пройдеш попередні заняття. Зараз на черзі «${current.title}».`
                  : `«${tap.lesson.title}» відкриється, коли пройдеш попередні заняття.`}
            </Text>
          </View>
          <View style={{ marginTop: space.xl, gap: space.sm }}>
            {done ? (
              <Button label="Пройти ще раз" onPress={() => onOpen(tap.lesson)} />
            ) : current ? (
              <Button label="Перейти до поточного заняття" onPress={() => onOpen(current)} />
            ) : null}
            <Button label={done ? 'Закрити' : 'Зрозуміло'} variant={done || current ? 'link' : 'primary'} onPress={onClose} />
          </View>
        </>
      ) : null}
    </BottomSheet>
  );
}
