import { router } from 'expo-router';
import { useState } from 'react';

import { GlassButton } from '@/components/GlassButton';
import { BadgeNotebook, BadgeSheet } from '@/components/profile/ProfileUI';
import { Screen, ScreenHeader } from '@/components/Screen';
import { BADGE_CATEGORIES, BADGES, type Badge } from '@/data/badges';
import { space } from '@/theme/tokens';

/** 06 All badges by category; 07 the condition sheet opens on tap. */
export default function Badges() {
  const [badge, setBadge] = useState<Badge | null>(null);
  return (
    <Screen
      nav={<GlassButton icon="chevronLeft" label="Назад" onPress={() => router.back()} />}
      bodyStyle={{ paddingHorizontal: space.lg, gap: space.lg }}
    >
      <ScreenHeader title="Бейджі" />
      {BADGE_CATEGORIES.map((c) => (
        <BadgeNotebook key={c.id} title={c.title} badges={BADGES.filter((b) => b.category === c.id)} onPress={setBadge} />
      ))}
      <BadgeSheet badge={badge} onClose={() => setBadge(null)} />
    </Screen>
  );
}
