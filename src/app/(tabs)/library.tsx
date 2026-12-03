import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from '@/lib/insets';

import { Button } from '@/components/Button';
import { FolderCard } from '@/components/library/Folders';
import { FilterChip, MaterialRow, SearchField, openTerm, useMaterialOpener } from '@/components/library/LibraryUI';
import { Text } from '@/components/Text';
import { FOLDERS, KIND_LABEL, POPULAR, TERMS, folderItems, isCryptoQuery, plural, search, type Folder } from '@/data/library';
import { colors, radius, space } from '@/theme/tokens';

const countLabel = (f: Folder) => {
  const n = f.id === 'terms' ? TERMS.length : folderItems(f).length;
  return n ? `${n} ${plural(n, ...f.forms)}` : 'Скоро';
};

const FIRST = 3;

/** 01 Бібліотека / Головна · Папки; 03–05 search happens in place under the same title, like in Figma. */
export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { open, overlay } = useMaterialOpener(insets.bottom + 24);
  const searching = focused || !!query;

  useEffect(() => () => { if (blurTimer.current) clearTimeout(blurTimer.current); }, []);
  useEffect(() => {
    if (!query) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setQuery('');
      return true;
    });
    return () => sub.remove();
  }, [query]);

  // Keep the search panel for a moment after blur so a tap on a popular chip still lands.
  const onFocusChange = (f: boolean) => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    if (f) setFocused(true);
    else blurTimer.current = setTimeout(() => setFocused(false), 200);
  };
  const change = (q: string) => {
    setQuery(q);
    setShowAll(false);
  };
  const openFolder = (f: Folder) => (f.id === 'terms' ? router.push('/library/glossary') : router.push({ pathname: '/library/folder/[id]', params: { id: f.id } }));
  const rows = [FOLDERS.slice(0, 2), FOLDERS.slice(2, 4), FOLDERS.slice(4, 6)];

  const { terms, materials } = search(query);
  const total = terms.length + materials.length;
  const shown = showAll ? materials : materials.slice(0, FIRST);
  const popular = (strongTitle: boolean) => (
    <View style={{ gap: space.md }}>
      <Text variant={strongTitle ? 'text16Strong' : 'display16'} accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
        Часто шукають
      </Text>
      <View style={styles.wrap}>
        {POPULAR.map((p) => (
          <FilterChip key={p} label={p} onPress={() => change(p)} />
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 110 + insets.bottom }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.title}>
          <Text variant="screenTitle" accessibilityRole="header">
            Бібліотека
          </Text>
        </View>
        <View style={[styles.body, searching && { gap: query.trim() && total === 0 ? 20 : space.lg }]}>
          <SearchField value={query} onChangeText={change} onFocusChange={onFocusChange} placeholder="Пошук: кешбек, ОВДП, подушка…" style={{ marginHorizontal: space.lg }} />
          {!searching ? (
            <View style={styles.grid}>
              {rows.map((row, i) => (
                <View key={i} style={styles.row}>
                  {row.map((f) => (
                    <FolderCard key={f.id} folder={f} count={countLabel(f)} onPress={() => openFolder(f)} />
                  ))}
                </View>
              ))}
            </View>
          ) : !query.trim() ? (
            <View style={styles.pad}>{popular(false)}</View>
          ) : total === 0 ? (
            <>
              <View style={styles.empty}>
                <Image source={require('../../../assets/img/lib/empty-search-clear.png')} style={{ width: 150, height: 150 }} contentFit="cover" />
                <View style={{ gap: 4 }}>
                  <Text variant="title1" accessibilityRole="header" style={{ textAlign: 'center' }}>
                    Нічого не знайдено
                  </Text>
                  <Text variant="text16" color={colors.textSecondary} style={{ textAlign: 'center' }}>
                    Спробуй інше слово або подивись популярні запити.
                  </Text>
                </View>
              </View>
              <View style={styles.pad}>{popular(true)}</View>
              {isCryptoQuery(query) ? (
                <View style={[styles.info, { marginHorizontal: space.lg }]}>
                  <Text variant="text14" color="#2b6cb0">
                    Криптовалют у застосунку поки немає. Ми записали твій запит, щоб врахувати його в наступних модулях.
                  </Text>
                </View>
              ) : null}
            </>
          ) : (
            <>
              <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: space.lg + 4 }} accessibilityLiveRegion="polite">
                Знайдено {total}
              </Text>
              {terms.length ? (
                <View style={[styles.group, styles.pad]}>
                  <Text variant="display16" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
                    Словник
                  </Text>
                  {terms.map((t) => (
                    <MaterialRow key={t.id} title={t.title} subtitle={t.definition} subtitleLines={1} onPress={() => openTerm(t.id)} />
                  ))}
                </View>
              ) : null}
              {materials.length ? (
                <View style={[styles.group, styles.pad]}>
                  <Text variant="display16" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
                    Матеріали
                  </Text>
                  {shown.map((m) => (
                    <MaterialRow key={m.id} material={m} title={m.title} subtitle={KIND_LABEL[m.kind]} onPress={() => open(m)} />
                  ))}
                  {materials.length > shown.length ? <Button label={`Показати ще ${materials.length - shown.length}`} variant="link" onPress={() => setShowAll(true)} /> : null}
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.backgroundTertiary },
  title: { height: 64, justifyContent: 'center', paddingHorizontal: space.xl },
  body: { paddingTop: space.sm, gap: space.xxl },
  grid: { paddingHorizontal: space.lg, gap: space.xl },
  row: { flexDirection: 'row', gap: space.lg },
  pad: { paddingHorizontal: space.lg },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  group: { gap: space.sm },
  empty: { alignItems: 'center', gap: space.md, paddingTop: space.sm, paddingHorizontal: space.lg + 12 },
  info: { padding: space.md, borderRadius: radius.lg, backgroundColor: '#e6f1fb', borderWidth: 1, borderColor: '#2b6cb0' },
});
