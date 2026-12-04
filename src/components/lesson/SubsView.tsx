import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { BottomSheet } from '@/components/library/LibraryUI';
import { Text } from '@/components/Text';
import type { SubsStep } from '@/data/lessons';
import { colors, radius, space, type as typeScale } from '@/theme/tokens';
import { fmt, Header, LessonFrame, Message, OBJ } from './LessonUI';

type Props = { step: SubsStep; total: number; done: number; onNext: (mistake?: boolean) => void; onClose: () => void };
type Sub = { label: string; amount: number; icon: SubsStep['items'][number]['icon'] | 'initial' };

const CLOUD = require('../../../assets/img/obj/cloud-edf1ee.png');
const EDGE = require('../../../assets/img/lesson/receipt-edge.png');
const TILE_BORDER = 'rgba(20,35,26,0.06)';

/**
 * Figma 6.7 «Познач підписки, за які платиш, але не користуєшся».
 * Marked tiles add up on a receipt with the yearly sum; «Інше» opens a sheet to add your own (6.7b).
 */
export function SubsView({ step, total, done, onNext, onClose }: Props) {
  const [own, setOwn] = useState<Sub | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);

  const tiles: (Sub | null)[] = [...step.items];
  tiles.splice(step.other, 0, own);
  const chosen = picked.map((i) => tiles[i]).filter((t): t is Sub => !!t);
  const sum = chosen.reduce((n, t) => n + t.amount, 0);
  const toggle = (i: number) => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i].sort((a, b) => a - b));

  return (
    <LessonFrame
      total={total}
      done={done}
      onClose={onClose}
      footer={
        <>
          {chosen.length ? (
            <Text variant="text16Medium" style={{ textAlign: 'center' }}>
              {`Це ${fmt(sum * 12)} за рік.\nСкасуй те, чим не користуєшся.`}
            </Text>
          ) : null}
          <Button label={chosen.length ? 'Продовжити' : 'Пропустити'} onPress={() => onNext()} />
        </>
      }
    >
      <Header chips={step.chips} />
      <Header title={step.title} />
      <View style={styles.grid}>
        {tiles.map((t, i) =>
          t ? (
            <Tile key={i} sub={t} on={picked.includes(i)} onPress={() => toggle(i)} />
          ) : (
            <Tile key={i} sub={{ label: 'Інше', amount: 0, icon: 'initial' }} add on={false} onPress={() => setSheet(true)} />
          ),
        )}
      </View>
      {chosen.length ? (
        <View>
          <View style={styles.paper}>
            <View style={{ gap: space.sm }}>
              {chosen.map((t) => (
                <View key={t.label} style={styles.row}>
                  <Text variant="text16Strong" style={{ flex: 1 }}>
                    {t.label}
                  </Text>
                  <Text variant="text16Strong">{fmt(t.amount)}</Text>
                </View>
              ))}
            </View>
            <View style={styles.dashWrap}>
              <View style={styles.dash} />
            </View>
            <View style={[styles.row, { alignItems: 'center' }]}>
              <Text variant="text14Strong" style={{ flex: 1 }}>
                Разом
              </Text>
              <Text variant="number24">{fmt(sum)}</Text>
            </View>
          </View>
          <Image source={EDGE} style={{ width: '100%', aspectRatio: 361 / 8 }} contentFit="fill" />
        </View>
      ) : (
        <Message text={step.note} />
      )}
      <AddSheet
        visible={sheet}
        onClose={() => setSheet(false)}
        onAdd={(sub) => {
          setOwn(sub);
          setSheet(false);
          if (!picked.includes(step.other)) setPicked([...picked, step.other].sort((a, b) => a - b));
        }}
      />
    </LessonFrame>
  );
}

function Tile({ sub, on, add, onPress }: { sub: Sub; on: boolean; add?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={add ? 'button' : 'checkbox'}
      accessibilityState={add ? undefined : { checked: on }}
      accessibilityLabel={add ? 'Інше: вписати свою підписку' : `${sub.label}, ${fmt(sub.amount)}`}
      style={({ pressed }) => [styles.tile, on && styles.tileOn, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.tileIcon}>
        {add ? (
          <Icon name="plus" size={24} strokeWidth={2} />
        ) : sub.icon === 'initial' ? (
          <Text style={styles.initial}>{sub.label.slice(0, 1).toUpperCase()}</Text>
        ) : (
          <Image source={sub.icon === 'cloud' ? CLOUD : OBJ[sub.icon][0]} style={{ width: 48, height: 48 }} contentFit="cover" />
        )}
      </View>
      <View>
        <Text variant="text16Strong" numberOfLines={1}>
          {sub.label}
        </Text>
        <Text variant="text16" color={colors.textSecondary}>
          {add ? 'впиши свою' : fmt(sub.amount)}
        </Text>
      </View>
      <View style={[styles.control, on && styles.controlOn]}>{on ? <Icon name="check" size={14} color="#f7f9f7" strokeWidth={2.5} /> : null}</View>
    </Pressable>
  );
}

/** Figma 6.7b «Додай підписку». */
function AddSheet({ visible, onClose, onAdd }: { visible: boolean; onClose: () => void; onAdd: (sub: Sub) => void }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const value = parseInt(amount.replace(/\D/g, ''), 10) || 0;
  const ok = name.trim().length > 0 && value > 0;
  return (
    <BottomSheet visible={visible} onClose={onClose} background={colors.backgroundTertiary}>
      <View style={{ gap: space.md, paddingHorizontal: 4, marginTop: space.sm }}>
        <Text variant="title1" accessibilityRole="header">
          Додай підписку
        </Text>
        <Text variant="text16">Впиши, за що платиш і скільки щомісяця.</Text>
      </View>
      <View style={{ gap: space.md, paddingTop: space.md, paddingHorizontal: 4 }}>
        <Field label="Назва" value={name} onChange={setName} placeholder="Наприклад, Фітнес" />
        <Field label="Сума на місяць, грн" value={amount} onChange={(t) => setAmount(t.replace(/\D/g, ''))} placeholder="0" numeric />
      </View>
      <View style={{ gap: space.sm, paddingTop: space.lg }}>
        <Button
          label="Додати"
          disabled={!ok}
          onPress={() => {
            onAdd({ label: name.trim(), amount: value, icon: 'initial' });
            setName('');
            setAmount('');
          }}
        />
        <Button label="Скасувати" variant="link" onPress={onClose} />
      </View>
    </BottomSheet>
  );
}

function Field({ label, value, onChange, placeholder, numeric }: { label: string; value: string; onChange: (t: string) => void; placeholder: string; numeric?: boolean }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: space.sm }}>
      <Text variant="text14Strong" style={{ paddingHorizontal: space.sm }}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        keyboardType={numeric ? 'number-pad' : 'default'}
        accessibilityLabel={label}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={[styles.input, focus && styles.inputFocus]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: {
    width: '47.5%',
    flexGrow: 1,
    minHeight: 134,
    padding: space.md,
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: TILE_BORDER,
  },
  tileOn: { borderWidth: 1.5, borderColor: colors.ink, padding: space.md - 0.5 },
  tileIcon: { width: 48, height: 48, borderRadius: 9, overflow: 'hidden', backgroundColor: '#edf1ee', alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 22, lineHeight: 27, fontWeight: '600', color: colors.ink },
  control: { position: 'absolute', top: space.md, right: space.md, width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: '#dfe5e1', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  controlOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  paper: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingTop: space.lg, paddingHorizontal: space.xl, paddingBottom: space.md, gap: space.md },
  row: { flexDirection: 'row', gap: space.md },
  dashWrap: { height: 1, overflow: 'hidden' },
  dash: { height: 2, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(11,16,13,0.3)' },
  input: { ...typeScale.text16, height: 56, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: colors.surface, color: colors.ink, borderWidth: 1, borderColor: 'transparent' },
  inputFocus: { borderColor: colors.ink },
});
