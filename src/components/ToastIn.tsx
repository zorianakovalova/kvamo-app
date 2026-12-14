import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Platform, type StyleProp, type ViewStyle } from 'react-native';

/** Soft shadow above a bottom panel, so it lifts off the screen behind it. */
export const toastShadow: ViewStyle =
  Platform.OS === 'web'
    ? ({ boxShadow: '0 -10px 36px rgba(20,35,26,0.16), 0 -2px 8px rgba(20,35,26,0.06)' } as ViewStyle)
    : {
        shadowColor: '#14231a',
        shadowOpacity: 0.18,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: -8 },
        elevation: 16,
      };

/** Pops a bottom panel in like a toast: it slides up from below the screen edge with a slight overshoot and fades in.
 * With reduced motion on, it only fades in. */
export function ToastIn({ style, children, ...rest }: { style?: StyleProp<ViewStyle>; children: ReactNode } & Omit<React.ComponentProps<typeof Animated.View>, 'style' | 'children'>) {
  const [progress] = useState(() => new Animated.Value(0));
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (!alive) return;
        if (reduce) progress.setValue(1);
        Animated.parallel([
          Animated.timing(opacity, { toValue: 1, duration: reduce ? 200 : 160, useNativeDriver: Platform.OS !== 'web' }),
          reduce ? Animated.delay(0) : Animated.spring(progress, { toValue: 1, damping: 14, stiffness: 180, mass: 0.9, useNativeDriver: Platform.OS !== 'web' }),
        ]).start();
      });
    return () => {
      alive = false;
    };
  }, [progress, opacity]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [140, 0], extrapolate: 'clamp' });
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });

  return (
    <Animated.View {...rest} style={[style, toastShadow, { opacity, transform: [{ translateY }, { scale }] }]}>
      {children}
    </Animated.View>
  );
}
