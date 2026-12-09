import { View } from 'react-native';

import { Button } from '@/components/Button';
import { BottomSheet } from '@/components/library/LibraryUI';
import { Text } from '@/components/Text';
import type { Lesson, Module } from '@/data/modules';
import { colors, space } from '@/theme/tokens';
import { LessonBook } from './LessonBook';

type Locked = { lesson: Lesson; module: Module; index: number };

/**
 * Tap on a locked book on the path. There is no Figma frame for it, so it reuses the app's bottom sheet,
 * the locked book itself and the button styles: what is closed, why, and a way to the lesson that is open now.
 */
export function LockedSheet({ locked, current, onClose, onOpenCurrent }: { locked: Locked | null; current?: Lesson; onClose: () => void; onOpenCurrent: () => void }) {
  return (
    <BottomSheet visible={!!locked} onClose={onClose}>
      {locked ? (
        <>
          <View style={{ alignItems: 'center', marginTop: space.xl }}>
            <View style={{ width: 130, height: 152 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <LessonBook moduleId={locked.module.id} index={locked.index} state="locked" stars={0} />
            </View>
          </View>
          <View style={{ gap: space.sm, marginTop: space.lg, paddingHorizontal: 4 }}>
            <Text variant="title1" accessibilityRole="header" style={{ textAlign: 'center' }}>
              Заняття поки закрите
            </Text>
            <Text variant="body" color={colors.textSecondary} style={{ textAlign: 'center' }}>
              {current
                ? `«${locked.lesson.title}» відкриється, коли пройдеш попередні заняття. Зараз на черзі «${current.title}».`
                : `«${locked.lesson.title}» відкриється, коли пройдеш попередні заняття.`}
            </Text>
          </View>
          <View style={{ marginTop: space.xl, gap: space.sm }}>
            {current ? <Button label="Перейти до поточного заняття" onPress={onOpenCurrent} /> : null}
            <Button label="Зрозуміло" variant={current ? 'link' : 'primary'} onPress={onClose} />
          </View>
        </>
      ) : null}
    </BottomSheet>
  );
}
