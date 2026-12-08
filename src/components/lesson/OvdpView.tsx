import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import type { OvdpStep } from '@/data/lessons';
import { memo } from '@/data/lessons/memo';
import { colors, type as typeScale } from '@/theme/tokens';
import { ChoiceChips, Header, LessonFrame } from './LessonUI';

type Props = { step: OvdpStep; total: number; done: number; onNext: () => void; onClose: () => void };

const num = (n: number) => Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ');
const rate = (n: number) => String(n).replace('.', ',');
const TERMS = ['6 місяців', '1 рік', '2 роки'];
const YEARS = [0.5, 1, 2];
const TERM_IN = ['на 6 місяців', 'на рік', 'на 2 роки'];
/** «у ПриватБанку», «у monobank»: Ukrainian bank names ending in «банк»/«Банк» take the locative. */
const inBank = (name: string) => `у ${/банк$/i.test(name) ? `${name}у` : name}`;

/** Figma 3 · 4.7 «Що вигідніше для твоєї суми?», 4.7a bank list and 4.8 result. */
export function OvdpView({ step, total, done, onNext, onClose }: Props) {
  const allSum = memo.basket.reduce((a, b) => a + b, 0);
  const [bank, setBank] = useState(0);
  const [open, setOpen] = useState(false);
  const [sum, setSum] = useState(memo.basket[1] || 3000);
  const [term, setTerm] = useState(1);
  const [result, setResult] = useState(false);
  const b = step.banks[bank];

  if (result) {
    const years = YEARS[term];
    const gross = (sum * b.deposit * years) / 100;
    const tax = Math.round(gross * step.tax);
    const dep = Math.round(gross) - tax;
    const ovdp = Math.round((sum * b.ovdp * years) / 100);
    const diff = ovdp - dep;
    const title = diff >= 0 ? `З ОВДП заробиш на ${num(diff)} грн більше` : `З депозитом заробиш на ${num(-diff)} грн більше`;
    const rows = [
      { label: 'У депозит', sub: `${rate(b.deposit)}%, але ${num(tax)} грн забере податок`, value: dep, best: diff < 0 },
      { label: 'В ОВДП', sub: `${b.ovdp}% і без податку`, value: ovdp, best: diff >= 0 },
    ];
    return (
      <LessonFrame total={total} done={done + 1} onClose={onClose} footer={<Button label="Далі" onPress={onNext} />}>
        <Header chips={step.chips} title={title} />
        <View style={[styles.card, { gap: 12 }]}>
          <Text variant="text14" color={colors.textSecondary}>
            Кладемо {num(sum)} грн {TERM_IN[term]} {inBank(b.name)}:
          </Text>
          {rows.map((r) => (
            <View key={r.label} style={{ gap: 12 }}>
              <View style={styles.divider} />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text variant="text14Strong">{r.label}</Text>
                  <Text variant="text14" color={colors.textSecondary}>
                    {r.sub}
                  </Text>
                </View>
                <View style={[styles.pill, r.best && { backgroundColor: '#c6eb7a' }]}>
                  <Text variant="text14Strong">+{num(r.value)} грн</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
        <View style={styles.note}>
          <Text variant="text14">{step.note}</Text>
        </View>
        <Text variant="text14" color={colors.textSecondary} style={styles.pad}>
          {step.footnote}
        </Text>
      </LessonFrame>
    );
  }

  return (
    <LessonFrame total={total} done={done} onClose={onClose} footer={<Button label="Порівняти" disabled={!sum} onPress={() => setResult(true)} />}>
      <Header chips={step.chips} title={step.title} />
      <Text variant="text14" color={colors.textSecondary} style={[styles.pad, { marginTop: -4 }]}>
        {step.text}
      </Text>
      <View style={{ gap: 12, zIndex: 2 }}>
        <View style={{ gap: 6, zIndex: 3 }}>
          <Text variant="text14" color={colors.textSecondary} style={styles.pad}>
            Твій банк
          </Text>
          <Pressable
            onPress={() => setOpen(!open)}
            accessibilityRole="button"
            accessibilityLabel={`Твій банк: ${b.name}`}
            accessibilityState={{ expanded: open }}
            style={[styles.select, open && styles.selectOpen]}
          >
            <Text variant="text16Strong" style={{ flex: 1 }}>
              {b.name}
            </Text>
            <View style={open ? { transform: [{ rotate: '180deg' }] } : undefined}>
              <Icon name="chevronDown" size={24} />
            </View>
          </Pressable>
          {open ? (
            <View style={styles.dropdown} accessibilityRole="menu">
              {step.banks.map((x, i) => (
                <Pressable
                  key={x.name}
                  onPress={() => {
                    setBank(i);
                    setOpen(false);
                  }}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: i === bank }}
                  style={({ pressed }) => [styles.option, (i === bank || pressed) && { backgroundColor: colors.backgroundTertiary }]}
                >
                  <Text variant="text16Strong" style={{ flex: 1 }}>
                    {x.name}
                  </Text>
                  {i === bank ? <Icon name="check" size={24} /> : null}
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
        <View style={{ gap: 6 }}>
          <Text variant="text14" color={colors.textSecondary} style={styles.pad}>
            Сума
          </Text>
          <View style={[styles.input, styles.row]}>
            <TextInput
              value={`${num(sum)} грн`}
              onChangeText={(t) => setSum(Number(t.replace(/\D/g, '').slice(0, 7)) || 0)}
              keyboardType="number-pad"
              accessibilityLabel="Сума"
              selectTextOnFocus
              style={styles.inputText}
            />
            {allSum ? (
              <Text variant="text14" color={colors.textSecondary}>
                {Math.round((sum / allSum) * 100)}% з минулого уроку
              </Text>
            ) : null}
          </View>
        </View>
        <View style={[styles.card, { gap: 10 }]}>
          <View style={styles.row}>
            <Text variant="text16" style={{ flex: 1 }}>
              Депозит
            </Text>
            <Text variant="text16Strong">{rate(b.deposit)}% на рік</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text variant="text16" style={{ flex: 1 }}>
              ОВДП
            </Text>
            <Text variant="text16Strong">{b.ovdp}% на рік</Text>
          </View>
        </View>
        <Text variant="text14" color={colors.textSecondary} style={styles.pad}>
          {step.rateNote}
        </Text>
      </View>
      <View style={{ gap: 16 }}>
        <Text variant="text14" color={colors.textSecondary} style={styles.pad}>
          Строк
        </Text>
        <ChoiceChips items={TERMS} value={term} onChange={setTerm} />
      </View>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 16 },
  divider: { height: 1, backgroundColor: 'rgba(11,16,13,0.1)' },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  note: { backgroundColor: colors.surface, borderRadius: 12, padding: 12 },
  select: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 48, paddingHorizontal: 16, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.surface },
  selectOpen: { borderColor: colors.ink },
  dropdown: { position: 'absolute', top: 88, left: 0, right: 0, zIndex: 10, backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 6, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 16 },
  input: { height: 56, paddingHorizontal: 16, borderRadius: 16, backgroundColor: colors.surface },
  inputText: { flex: 1, minWidth: 0, ...typeScale.text16Strong, color: colors.textPrimary, padding: 0 },
});
