import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { plural } from '@/data/modules';
import { colors } from '@/theme/tokens';
import { Icon } from './Icon';
import { Text } from './Text';

export function StreakPill({ days }: { days: number }) {
  return (
    <Pressable
      onPress={() => router.push('/profile/streak')}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={`Вогник: ${days} ${plural(days, 'день', 'дні', 'днів')} поспіль. Відкрити деталі`}
      style={({ pressed }) => [styles.pill, pressed && { opacity: 0.8 }]}
    >
      <Icon name="flame" size={20} color={days > 0 ? colors.streakIcon : colors.textTertiary} />
      <Text variant="text14Strong">
        {days} {plural(days, 'день', 'дні', 'днів')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 38,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.borderGlass,
  },
});
