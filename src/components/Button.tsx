import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { colors, radius } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'link' | 'danger';
  icon?: IconName;
  loading?: boolean;
};

/** Action button from Figma: 56 px, full radius. Primary is ink, secondary is white. */
export function Button({ label, variant = 'primary', icon, loading, disabled, style, ...rest }: Props) {
  const primary = variant === 'primary' || variant === 'danger';
  const off = disabled && !loading;
  const textColor = primary ? (off ? colors.textSecondary : colors.textInverse) : off ? colors.textTertiary : colors.textPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      {...rest}
      style={(state) => [
        styles.base,
        styles[variant],
        primary && off && styles.primaryOff,
        variant === 'link' && off && { borderColor: colors.border },
        state.pressed && { opacity: 0.85 },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : icon ? (
        <View>
          <Icon name={icon} size={24} color={textColor} />
        </View>
      ) : null}
      <Text variant="headline" color={textColor} numberOfLines={variant === 'link' ? 2 : 1} style={{ flexShrink: 1, textAlign: 'center' }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.pill },
  primary: { backgroundColor: colors.ink, height: 56, paddingHorizontal: 16 },
  danger: { backgroundColor: colors.error, height: 56, paddingHorizontal: 16 },
  primaryOff: { backgroundColor: colors.border },
  secondary: { backgroundColor: colors.surface, height: 56, paddingHorizontal: 16 },
  outline: { backgroundColor: colors.surface, height: 56, paddingHorizontal: 16, borderWidth: 1.5, borderColor: colors.border },
  // Text-only action: transparent with a thin outline so it still reads as a button (asked by the author, not in Figma).
  link: { minHeight: 56, alignSelf: 'stretch', paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1.5, borderColor: 'rgba(11,16,13,0.18)' },
});
