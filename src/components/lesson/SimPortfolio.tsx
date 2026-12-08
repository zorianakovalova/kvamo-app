import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import type { SimState } from '@/data/lessons';
import { colors, fonts, radius, space } from '@/theme/tokens';
import { DaysRow } from './SimJar';

/** Pieces of the Module 3 practice «Перші 1 000 грн» (Figma 3 · S.1–S.8). */

const WALLET = require('../../../assets/img/sim/s3-wallet.png');

const GREY = '#c8d0cb';
const OVDP = '#a9d25a';
const FUND = '#c6eb7a';
/** Briefcase body holds 2 000 грн when full. */
const FULL = 2000;

const num = (n: number) => Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ');

type Part = { label: string; value: number; color: string };

/** Bottom-up layers of the briefcase and the legend under the sum. */
function parts(s: SimState): Part[] {
  if (!s.ovdp && !s.fund) return [{ label: 'ще не вкладено', value: s.cash, color: GREY }];
  const list: Part[] = [{ label: 'ОВДП', value: s.ovdp, color: OVDP }];
  if (s.fund || !s.cash) list.push({ label: 'Фонд', value: s.fund, color: FUND });
  if (s.cash) list.push({ label: 'Готівка', value: s.cash, color: GREY });
  return list;
}

const total = (s: SimState) => s.ovdp + s.fund + s.cash;

/** Briefcase drawn from rectangles: handle, body filled bottom-up, clasp. */
function Briefcase({ s, width, body }: { s: SimState; width: number; body: number }) {
  return (
    <View style={{ width, height: body + 12 }}>
      <View style={[styles.handle, { left: (width - 26) / 2 }]} />
      <View style={[styles.body, { width, height: body }]}>
        {parts(s).map((p) => (
          <View key={p.label} style={{ height: (p.value / FULL) * body, backgroundColor: p.color }} />
        ))}
      </View>
      <View style={[styles.clasp, { left: (width - 14) / 2 }]} />
    </View>
  );
}

/** S.1: start sum and the year as tiles, then the five decision months. */
export function PortfolioIntro({ tiles, decisions, months }: { tiles: { pic: number; value: string; label: string }[]; decisions: string; months: string[] }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={styles.pair}>
        {tiles.map((t) => (
          <View key={t.label} style={[styles.white, styles.tile]} accessible accessibilityLabel={`${t.value}, ${t.label}`}>
            <Image source={t.pic} style={{ width: 40, height: 40 }} contentFit="contain" />
            <Text style={styles.money}>{t.value}</Text>
            <Text variant="text14" color={colors.textSecondary}>
              {t.label}
            </Text>
          </View>
        ))}
      </View>
      <DaysRow title={decisions} labels={months} a11y={`${decisions}: ${months.join(', ')} місяць`} strong />
    </View>
  );
}

/** S.2–S.7: briefcase, «Портфель», change against own money, the sum and its parts. */
export function PortfolioCard({ s }: { s: SimState }) {
  const sum = total(s);
  const delta = Math.round(sum - s.invested);
  const pill = delta > 0 ? { bg: FUND, fg: colors.ink } : delta < 0 ? { bg: '#fcebe6', fg: '#f2662f' } : { bg: '#f6f8f6', fg: colors.ink };
  const change = `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${num(Math.abs(delta))} грн`;
  const list = parts(s);
  return (
    <View style={[styles.white, styles.card]} accessible accessibilityLabel={`Портфель ${num(sum)} грн, зміна ${change}. ${list.map((p) => (p.color === GREY && list.length === 1 ? p.label : `${p.label} ${num(p.value)}`)).join(', ')}`}>
      <Briefcase s={s} width={64} body={48} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={styles.top}>
          <Text variant="text14" color={colors.textSecondary}>
            Портфель
          </Text>
          <View style={[styles.pill, { backgroundColor: pill.bg }]}>
            <Text variant="text14" color={pill.fg} style={{ fontWeight: '600' }}>
              {change}
            </Text>
          </View>
        </View>
        <Text style={styles.sum}>{num(sum)} грн</Text>
        <View style={styles.legend}>
          {list.map((p) => (
            <View key={p.label} style={styles.item}>
              <View style={[styles.dot, { backgroundColor: p.color }]} />
              <Text variant="text14" color={colors.textSecondary}>
                {list.length === 1 && p.color === GREY ? p.label : `${p.label} ${num(p.value)}`}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/** S.8: the portfolio now and own money put in, under the stars. */
export function PortfolioResult({ s }: { s: SimState }) {
  return (
    <View style={styles.pair}>
      <View style={[styles.white, styles.result]} accessible accessibilityLabel={`${num(total(s))} грн, портфель зараз`}>
        <Briefcase s={s} width={51} body={38} />
        <Text style={styles.money}>{num(total(s))} грн</Text>
        <Text variant="text14" color={colors.textSecondary}>
          портфель зараз
        </Text>
      </View>
      <View style={[styles.white, styles.result]} accessible accessibilityLabel={`${num(s.invested)} грн, вкладено своїх`}>
        <Image source={WALLET} style={{ width: 48, height: 48 }} contentFit="contain" />
        <Text style={styles.money}>{num(s.invested)} грн</Text>
        <Text variant="text14" color={colors.textSecondary}>
          вкладено своїх
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: space.sm },
  white: { backgroundColor: colors.surface, borderRadius: radius.lg },
  tile: { flex: 1, padding: 16, gap: 8 },
  money: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32, color: colors.ink },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, paddingHorizontal: 16, minHeight: 100 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 24 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  sum: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32, color: colors.ink },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  handle: { position: 'absolute', top: 0, width: 26, height: 14, borderWidth: 3, borderColor: GREY, borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  body: { position: 'absolute', left: 0, top: 12, borderRadius: 12, borderWidth: 3, borderColor: GREY, backgroundColor: '#f6f8f6', overflow: 'hidden', flexDirection: 'column-reverse' },
  clasp: { position: 'absolute', top: 16, width: 14, height: 8, borderRadius: 3, backgroundColor: GREY },
  result: { flex: 1, padding: 12, gap: 6, alignItems: 'center' },
});
