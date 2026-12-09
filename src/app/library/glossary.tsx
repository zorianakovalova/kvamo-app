import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from '@/lib/insets';

import { Icon } from '@/components/Icon';
import { FolderIcon } from '@/components/library/Folders';
import { FilterChip, SearchField, TermRow, openTerm } from '@/components/library/LibraryUI';
import { Text } from '@/components/Text';
import { FOLDERS, TERMS, searchTerms, termsLabel, type Term } from '@/data/library';
import { colors, radius, space } from '@/theme/tokens';

const firstLetter = (t: Term) => t.title[0].toLocaleUpperCase('uk');

function groupByLetter(list: Term[]) {
  const groups: { letter: string; terms: Term[] }[] = [];
  for (const t of list) {
    const l = firstLetter(t);
    const g = groups[groups.length - 1];
    if (g?.letter === l) g.terms.push(t);
    else groups.push({ letter: l, terms: [t] });
  }
  return groups;
}

const LETTERS = groupByLetter(TERMS).map((g) => g.letter);
const FOLDER = FOLDERS.find((f) => f.id === 'terms')!;
/** Figma 41.6 «Часто шукають» chips. */
const POPULAR_TERMS = ['депозит', 'ОВДП', 'ПДФО', 'дивіденди', 'ЄСВ'];

export default function GlossaryScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const groupY = useRef<Record<string, number>>({});
  const groups = groupByLetter(searchTerms(query));

  const jump = (letter: string) => {
    setActive(letter);
    const y = groupY.current[letter];
    if (y != null) scroll.current?.scrollTo({ y, animated: true });
  };

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.backgroundTertiary }}>
      <View style={styles.nav}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/library'))} accessibilityRole="button" accessibilityLabel="Назад" hitSlop={8} style={styles.back}>
          <Icon name="chevronLeft" size={24} strokeWidth={1.6} />
        </Pressable>
      </View>
      <View style={styles.title}>
        <FolderIcon folder={FOLDER} />
        <Text variant="screenTitle" accessibilityRole="header">
          Словник
        </Text>
      </View>
      <View style={styles.header}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Знайти термін" style={{ marginHorizontal: space.lg }} />
        {!query ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.letters}>
            {LETTERS.map((l) => (
              <Pressable key={l} onPress={() => jump(l)} hitSlop={{ top: 8, bottom: 8, left: 2, right: 2 }} accessibilityRole="button" accessibilityLabel={`Літера ${l}`} accessibilityState={{ selected: active === l }} style={[styles.letter, active === l && styles.letterOn]}>
                <Text variant="subheadlineStrong" color={active === l ? colors.textInverse : colors.textPrimary}>
                  {l}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>
      <ScrollView ref={scroll} contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxl }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={{ gap: space.lg }}>
          {query.trim() && groups.length ? (
            <View style={{ gap: space.sm }}>
              <Text variant="display16" accessibilityRole="header" accessibilityLiveRegion="polite" style={{ paddingHorizontal: space.xl }}>
                Знайдено {termsLabel(groups.reduce((n, g) => n + g.terms.length, 0))}
              </Text>
              <View style={{ gap: space.sm, paddingHorizontal: space.lg }}>
                {groups.flatMap((g) => g.terms).map((t) => (
                  <TermRow key={t.id} title={t.title} subtitle={t.short} onPress={() => openTerm(t.id)} />
                ))}
              </View>
            </View>
          ) : groups.length ? (
            groups.map((g) => (
              <View key={g.letter} style={{ gap: space.sm }} onLayout={(e) => (groupY.current[g.letter] = e.nativeEvent.layout.y)}>
                <Text variant="display16" accessibilityRole="header" style={{ paddingHorizontal: space.xl }}>
                  {g.letter}
                </Text>
                <View style={{ gap: space.sm, paddingHorizontal: space.lg }}>
                  {g.terms.map((t) => (
                    <TermRow key={t.id} title={t.title} subtitle={t.short} onPress={() => openTerm(t.id)} />
                  ))}
                </View>
              </View>
            ))
          ) : (
            <View style={{ gap: space.lg }}>
              <View style={styles.empty}>
                <Image source={require('../../../assets/img/lib/empty-search-clear.png')} style={{ width: 150, height: 150 }} contentFit="cover" />
                <View style={{ gap: 4 }}>
                  <Text variant="title1" accessibilityRole="header" accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
                    Такого терміна поки немає
                  </Text>
                  <Text variant="text16" color={colors.textSecondary} style={{ textAlign: 'center' }}>
                    Перевір, чи правильно написано слово, або подивись терміни, які шукають найчастіше.
                  </Text>
                </View>
              </View>
              <View style={{ gap: space.md, paddingHorizontal: space.lg + 4 }}>
                <Text variant="text16Strong" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
                  Часто шукають
                </Text>
                <View style={styles.wrap}>
                  {POPULAR_TERMS.map((p) => (
                    <FilterChip key={p} label={p} onPress={() => setQuery(p)} />
                  ))}
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: { height: 52, justifyContent: 'center', paddingHorizontal: space.lg },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.borderGlass, alignItems: 'center', justifyContent: 'center' },
  title: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: space.xl, paddingRight: space.lg, paddingVertical: space.md },
  header: { paddingTop: space.sm, paddingBottom: space.lg, gap: space.lg },
  body: {},
  letters: { gap: 4, paddingHorizontal: space.lg },
  letter: { width: 28, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  letterOn: { backgroundColor: colors.ink },
  empty: { minHeight: 391, alignItems: 'center', justifyContent: 'center', gap: space.md, paddingHorizontal: space.lg + 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
