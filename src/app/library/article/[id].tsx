import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from '@/lib/insets';

import { NavPill } from '@/components/library/LibraryUI';
import { Text } from '@/components/Text';
import { ARTICLES, KIND_LABEL, findMaterial } from '@/data/library';
import { colors, radius, space } from '@/theme/tokens';

/** Library article, from the Figma "Стаття" screens. */
export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const article = ARTICLES[id];
  const material = findMaterial(id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/library'));

  if (!article || !material) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <NavPill icon="chevronLeft" label="Назад" onPress={back} />
        <Text variant="title3" style={{ padding: space.xl }}>
          Статтю не знайдено
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavPill icon="chevronLeft" label="Назад" onPress={back} />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]} showsVerticalScrollIndicator={false}>
        <View style={{ gap: space.lg }}>
          <View style={styles.chips}>
            {[KIND_LABEL[material.kind], article.chapter, `${material.minutes} хв`].map((c) => (
              <View key={c} style={styles.chip}>
                <Text variant="text14">{c}</Text>
              </View>
            ))}
          </View>
          <Text variant="screenTitle" accessibilityRole="header" style={[styles.padText, { letterSpacing: -0.64 }]}>
            {material.title}
          </Text>
        </View>
        {article.heroLast ? null : <Image source={article.hero} style={styles.hero} contentFit="cover" accessibilityIgnoresInvertColors />}

        <Text variant="text16" style={styles.padText}>
          {article.intro}
        </Text>
        <Text variant="number24" accessibilityRole="header" style={[styles.padText, { letterSpacing: -0.24 }]}>
          {article.heading}
        </Text>
        {article.visuals.map((v, i) => (
          <Image key={i} source={v.src} style={[styles.visual, { aspectRatio: v.ratio, marginHorizontal: v.inset ?? 0 }]} contentFit="contain" accessibilityLabel={v.alt} />
        ))}
        <Text variant="text16" style={styles.padText}>
          {article.text.split('\n\n').map((para, k, all) => {
            const nl = para.indexOf('\n');
            const tail = k < all.length - 1 ? '\n\n' : '';
            return nl > 0 ? (
              <Text key={k} variant="text16">
                <Text variant="text16Strong">{para.slice(0, nl)}</Text>
                {para.slice(nl) + tail}
              </Text>
            ) : (
              <Text key={k} variant="text16">
                {para + tail}
              </Text>
            );
          })}
        </Text>
        {article.heroLast ? <Image source={article.hero} style={styles.hero} contentFit="cover" accessibilityIgnoresInvertColors /> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.backgroundTertiary },
  body: { paddingTop: space.xxl, gap: space.lg },
  padText: { paddingHorizontal: space.xl },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingHorizontal: space.lg },
  chip: { paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: colors.glassStrong, borderWidth: 1, borderColor: colors.glass },
  hero: { marginHorizontal: space.lg, aspectRatio: 1083 / 489 },
  visual: { alignSelf: 'stretch' },
});
