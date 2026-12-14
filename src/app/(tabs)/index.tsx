import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from '@/lib/insets';

import { BANNER_H, BOOK_PITCH, PathModule } from '@/components/path/PathModule';
import { StreakPill } from '@/components/StreakPill';
import { Text } from '@/components/Text';
import { findLesson, MODULES, type Module } from '@/data/modules';
import { useProgress } from '@/store/progress';
import { colors, space } from '@/theme/tokens';

/** 01 Шлях · v2: title with the streak, the compact current-lesson card and a book trail per module. */
export default function PathScreen() {
  const insets = useSafeAreaInsets();
  const { stars, streak, currentLessonId, doneCount, ready } = useProgress();
  const current = currentLessonId ? findLesson(currentLessonId) : undefined;
  const scrollRef = useRef<ScrollViewInstance>(null);
  const top = useRef<number | null>(null);
  const viewH = useRef(0);
  const moduleY = useRef<Record<string, number>>({});
  /** Lesson the path was last anchored on, so it re-anchors only when the learner moves on. */
  const anchored = useRef<string | null>(null);

  // Open the path on the current lesson: its book sits in the upper third of the screen with the module banner
  // above it, and the learner can still scroll freely to earlier and later modules.
  const anchor = useCallback(
    (animated: boolean) => {
      if (!ready || !current || anchored.current === current.id) return;
      const y = moduleY.current[current.module.id];
      if (y === undefined || top.current === null || !viewH.current) return;
      const idx = current.module.lessons.findIndex((l) => l.id === current.id);
      const book = top.current + y + BANNER_H + 36 + idx * BOOK_PITCH;
      anchored.current = current.id;
      const target = Math.max(0, book - Math.round(viewH.current * 0.3));
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: target, animated }));
    },
    [ready, current],
  );

  useEffect(() => anchor(false), [anchor]);
  useFocusEffect(useCallback(() => anchor(true), [anchor]));

  const onModuleLayout = (m: Module, y: number) => {
    moduleY.current[m.id] = y;
    anchor(false);
  };

  const index = current ? current.module.lessons.findIndex((x) => x.id === current.id) + 1 : 0;

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        onLayout={(e) => {
          viewH.current = e.nativeEvent.layout.height;
          anchor(false);
        }}
        contentContainerStyle={{
          paddingTop: insets.top,
          paddingBottom: 110 + insets.bottom,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <Text variant="screenTitle" accessibilityRole="header" style={{ letterSpacing: -0.64 }}>
            Шлях
          </Text>
          <StreakPill days={streak} />
        </View>

        {current ? (
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/lesson/[id]',
                params: { id: current.id },
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`Продовжити: заняття ${index}, ${current.title}`}
            style={styles.now}
          >
            <View style={styles.nowTop}>
              <Text variant="text14">Заняття {index}</Text>
              <Text variant="text14">{current.minutes} хв</Text>
            </View>
            <View style={{ gap: 4 }}>
              <Text variant="display16">{current.title.replace(/^[^:]+: (.)/, (_, c: string) => c.toUpperCase())}</Text>
              <Text variant="text14" style={{ paddingRight: 56 }}>
                {current.summary}
              </Text>
            </View>
            <View style={styles.play}>
              <Svg width={48} height={48} viewBox="0 0 48 48">
                <Path d="M19 17L30 24L19 31V17Z" fill={colors.ink} stroke={colors.ink} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          </Pressable>
        ) : (
          <View style={styles.now}>
            <Text variant="display16">Усі модулі пройдено. Нові вже готуються!</Text>
          </View>
        )}

        <View
          onLayout={(e) => {
            top.current = e.nativeEvent.layout.y;
            anchor(false);
          }}
        >
          {MODULES.map((m, i) => (
            <View key={m.id} onLayout={(e) => onModuleLayout(m, e.nativeEvent.layout.y)}>
              <PathModule module={m} stars={stars} currentLessonId={currentLessonId} done={doneCount(m)} last={i === MODULES.length - 1} />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.backgroundTertiary },
  titleRow: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: space.xl,
    paddingRight: space.lg,
  },
  now: {
    marginHorizontal: space.lg,
    marginVertical: space.md,
    borderRadius: 24,
    padding: space.lg,
    backgroundColor: colors.accent,
    gap: 12,
  },
  nowTop: { flexDirection: 'row', justifyContent: 'space-between' },
  play: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
  },
});
