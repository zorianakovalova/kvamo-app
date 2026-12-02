import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors } from '@/theme/tokens';
import { Text } from './Text';

const SIZE = 44;
/** Figma ellipses with inner radius: track 92.6 %, done arc 87.8 % of 22 pt. */
const TW = 22 * (1 - 0.926);
const TR = 22 - TW / 2;
const W = 22 * (1 - 0.878);
const R = 22 - W / 2;
const C = 2 * Math.PI * R;

/** 44 px module ring from Figma: grey track, ink arc for done lessons, "1/8" in SF 14/20 semibold. */
export function ProgressRing({ done, total }: { done: number; total: number }) {
  const len = total ? (C * done) / total : 0;
  return (
    <View style={styles.wrap} accessibilityLabel={`Пройдено ${done} з ${total}`}>
      <Svg width={SIZE} height={SIZE} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={TR} stroke="#dfe5e1" strokeWidth={TW} fill="none" />
        {done > 0 && (
          <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={colors.ink} strokeWidth={W} fill="none" strokeDasharray={`${len} ${C}`} />
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text variant="text14Strong">
          {done}/{total}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE },
  center: { alignItems: 'center', justifyContent: 'center' },
});
