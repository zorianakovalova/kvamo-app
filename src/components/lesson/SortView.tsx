import { Image } from 'expo-image';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import type { SortStep } from '@/data/lessons';
import { colors, radius, space } from '@/theme/tokens';
import { FeedbackPanel, fmt, Header, LESSON, LessonFrame, OBJ } from './LessonUI';

type Basket = 'need' | 'want';
type Rect = { x: number; y: number; w: number; h: number };
type Measurable = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };
type Props = { step: SortStep; total: number; done: number; onNext: (mistake?: boolean) => void; onClose: () => void };

const BORDER = 'rgba(20,35,26,0.06)';
const HOVER_BORDER = 'rgba(11,16,13,0.32)';
const CHIP_BG = '#f6f8f6';
const WANT_BG = '#fdf3ef';

/**
 * Figma 3.6 «Розклади витрати Олі»: the top card of the deck is dragged into the needs or the wants basket.
 * A placed card can be dragged to the other basket or out of it, back to the deck.
 * Tapping a basket places the top card and tapping a placed card returns it, for screen readers and keyboards.
 */
export function SortView({ step, total, done, onNext, onClose }: Props) {
  const [where, setWhere] = useState<(Basket | null)[]>(() => step.items.map(() => null));
  const [checked, setChecked] = useState(false);
  const [drag, setDrag] = useState<{ item: number; over: Basket | null } | null>(null);

  const deck = step.items.map((_, i) => i).filter((i) => where[i] === null);
  const top = deck[0];
  const right = where.every((w, i) => w === (step.items[i].need ? 'need' : 'want'));

  const zones = useRef<Record<Basket, Measurable | null>>({ need: null, want: null });
  const rects = useRef<Partial<Record<Basket, Rect>>>({});
  const measure = () =>
    (['need', 'want'] as Basket[]).forEach((b) =>
      zones.current[b]?.measureInWindow((x: number, y: number, w: number, h: number) => {
        rects.current[b] = { x, y, w, h };
      }),
    );
  const hit = (x: number, y: number): Basket | null => {
    for (const b of ['need', 'want'] as Basket[]) {
      const r = rects.current[b];
      if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return b;
    }
    return null;
  };

  const put = (item: number, to: Basket | null) => {
    setWhere((w) => w.map((v, i) => (i === item ? to : v)));
  };

  const feedback = checked ? (
    right ? (
      <FeedbackPanel tone="right" title={step.right.title} text={step.right.text}>
        <Button label="Далі" onPress={() => onNext()} />
      </FeedbackPanel>
    ) : (
      <FeedbackPanel tone="wrong" title={step.wrong.title} text={step.wrong.text}>
        <Button
          label="Спробувати ще раз"
          onPress={() => {
            setWhere(where.map((w, i) => (w === (step.items[i].need ? 'need' : 'want') ? w : null)));
            setChecked(false);
          }}
        />
      </FeedbackPanel>
    )
  ) : null;

  const placed = (b: Basket) => step.items.map((it, i) => ({ ...it, i })).filter((it) => where[it.i] === b);
  const dragProps = { measure, hit, onMove: (item: number, over: Basket | null) => setDrag({ item, over }), onDrop: (item: number, to: Basket | null, from: Basket | null) => {
    setDrag(null);
    if (to !== from) put(item, to);
  } };

  return (
    <LessonFrame
      total={total}
      done={done}
      onClose={onClose}
      scroll={!drag}
      footer={<Button label="Перевірити" disabled={top !== undefined} onPress={() => setChecked(true)} />}
      feedback={feedback}
    >
      <Header chips={step.chips} />
      <View style={{ gap: space.sm }}>
        <Header title={step.title} />
        <Text variant="text14" color={colors.textSecondary} style={{ paddingHorizontal: 4 }}>
          {step.text}
        </Text>
      </View>
      {top !== undefined ? (
        <View style={[styles.deck, { zIndex: 10 }]}>
          {deck.length > 2 ? <View style={[styles.behind, { left: 24, right: 24, top: 12, opacity: 0.6 }]} /> : null}
          {deck.length > 1 ? <View style={[styles.behind, { left: 12, right: 12, top: 6, opacity: 0.85 }]} /> : null}
          <Draggable key={top} item={top} from={null} {...dragProps}>
            {(dragging) => (
              <View style={[styles.card, dragging && styles.cardDragging]}>
                <Image source={OBJ[step.items[top].icon][0]} style={styles.cardIcon} contentFit="cover" />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="text16Strong" numberOfLines={1}>
                    {step.items[top].label}
                  </Text>
                  <Text variant="text14" color={colors.textSecondary}>
                    {fmt(step.items[top].amount)}
                  </Text>
                </View>
                <Grip />
              </View>
            )}
          </Draggable>
        </View>
      ) : null}
      <View style={styles.zones}>
        {(['need', 'want'] as Basket[]).map((b) => {
          const items = placed(b);
          const over = drag?.over === b;
          const sum = items.reduce((n, it) => n + it.amount, 0);
          return (
            <View
              key={b}
              ref={(r) => {
                zones.current[b] = r as unknown as Measurable | null;
              }}
              onLayout={measure}
              style={[
                styles.zone,
                drag?.item !== undefined && where[drag.item] === b && { zIndex: 10 },
                items.length === 0 && styles.zoneEmpty,
                over && styles.zoneOver,
              ]}
            >
              {top !== undefined && !checked ? (
                <Pressable
                  onPress={() => put(top, b)}
                  accessibilityRole="button"
                  accessibilityLabel={`${b === 'need' ? 'Потреби' : 'Бажання'}, ${fmt(sum)}. Покласти сюди: ${step.items[top].label}`}
                  style={StyleSheet.absoluteFill}
                />
              ) : null}
              <View style={{ alignItems: 'center' }}>
                <Text variant="text16Strong">{b === 'need' ? 'Потреби' : 'Бажання'}</Text>
                <Text variant="text14" color={colors.textSecondary}>
                  {fmt(sum)}
                </Text>
              </View>
              {items.length === 0 ? (
                <View style={styles.dropHint}>
                  <Text variant="text14" color={colors.ink} style={{ opacity: over ? 0.6 : 0.32, textAlign: 'center' }}>
                    {over ? 'Відпусти, щоб додати' : 'Перетягни сюди'}
                  </Text>
                </View>
              ) : (
                items.map((it) => (
                  <Draggable key={it.i} item={it.i} from={b} disabled={checked} {...dragProps}>
                    {(dragging) => (
                      <Pressable
                        onPress={() => !checked && put(it.i, null)}
                        disabled={checked}
                        accessibilityRole="button"
                        accessibilityLabel={`${it.label}, ${fmt(it.amount)}. Повернути в колоду`}
                        style={[
                          styles.chip,
                          checked && right && { backgroundColor: b === 'need' ? LESSON.rightBg : WANT_BG },
                          dragging && styles.chipDragging,
                        ]}
                      >
                        <Text variant="text14Medium" numberOfLines={1}>
                          {it.label}
                        </Text>
                        <Text variant="text14" color={colors.textSecondary}>
                          {fmt(it.amount)}
                        </Text>
                      </Pressable>
                    )}
                  </Draggable>
                ))
              )}
            </View>
          );
        })}
      </View>
      {!checked ? (
        <Text variant="text14" color={colors.textSecondary} style={{ textAlign: 'center' }}>
          {deck.length < step.items.length ? 'Картку з кошика можна перетягнути назад' : 'Тримай картку і тягни в кошик'}
        </Text>
      ) : null}
    </LessonFrame>
  );
}

/** Wraps a card with a pan gesture; the card follows the finger and is dropped on the basket under it. */
function Draggable({
  item,
  from,
  disabled,
  measure,
  hit,
  onMove,
  onDrop,
  children,
}: {
  item: number;
  from: Basket | null;
  disabled?: boolean;
  measure: () => void;
  hit: (x: number, y: number) => Basket | null;
  onMove: (item: number, over: Basket | null) => void;
  onDrop: (item: number, to: Basket | null, from: Basket | null) => void;
  children: (dragging: boolean) => ReactNode;
}) {
  const [pos] = useState(() => new Animated.ValueXY());
  const [dragging, setDragging] = useState(false);
  const last = useRef<Basket | null>(null);
  const cb = useRef({ hit, onMove, onDrop, measure, from, disabled });
  useLayoutEffect(() => {
    cb.current = { hit, onMove, onDrop, measure, from, disabled };
  });

  // The handlers read the latest props from refs only when a gesture runs, never during render.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponderCapture: (_, g) => !cb.current.disabled && Math.abs(g.dx) + Math.abs(g.dy) > 4,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        cb.current.measure();
        last.current = null;
        setDragging(true);
        cb.current.onMove(item, null);
      },
      onPanResponderMove: (_, g) => {
        pos.setValue({ x: g.dx, y: g.dy });
        const over = cb.current.hit(g.moveX, g.moveY);
        if (over !== last.current) {
          last.current = over;
          cb.current.onMove(item, over);
        }
      },
      onPanResponderRelease: (_, g) => {
        const to = cb.current.hit(g.moveX, g.moveY);
        setDragging(false);
        pos.setValue({ x: 0, y: 0 });
        // A card from the deck dropped outside the baskets stays in the deck; a placed one returns to it.
        cb.current.onDrop(item, to ?? null, cb.current.from);
      },
      onPanResponderTerminate: () => {
        setDragging(false);
        pos.setValue({ x: 0, y: 0 });
        cb.current.onDrop(item, cb.current.from, cb.current.from);
      },
    }),
  );

  return (
    <Animated.View
      {...pan.panHandlers}
      style={{
        zIndex: dragging ? 20 : 0,
        transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate: dragging ? '-4deg' : '0deg' }],
      }}
    >
      {children(dragging)}
    </Animated.View>
  );
}

/** Six-dot drag handle, 12×20 (Figma «Grip»). */
function Grip() {
  return (
    <View style={styles.grip} accessible={false}>
      {[0, 1].map((c) => (
        <View key={c} style={styles.gripCol}>
          {[0, 1, 2].map((r) => (
            <View key={r} style={styles.dot} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  deck: { height: 84 },
  behind: { position: 'absolute', height: 72, backgroundColor: colors.surface, borderRadius: radius.lg },
  card: {
    height: 72,
    userSelect: 'none',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
  },
  cardDragging: { width: 300, alignSelf: 'center', shadowColor: '#0b100d', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  cardIcon: { width: 48, height: 48, borderRadius: radius.md },
  grip: { width: 12, height: 20, flexDirection: 'row', justifyContent: 'space-between', opacity: 0.6 },
  gripCol: { height: 20, justifyContent: 'space-between' },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.ink },
  zones: { flexDirection: 'row', gap: space.sm },
  zone: { flex: 1, padding: space.md, gap: space.sm, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1.5, borderColor: 'transparent' },
  zoneEmpty: { minHeight: 196, borderStyle: 'dashed', borderColor: BORDER },
  zoneOver: { backgroundColor: CHIP_BG, borderWidth: 2, borderStyle: 'solid', borderColor: HOVER_BORDER },
  dropHint: { flex: 1, justifyContent: 'center' },
  chip: { userSelect: 'none', minHeight: 56, padding: space.sm, borderRadius: radius.sm, backgroundColor: CHIP_BG, justifyContent: 'center' },
  chipDragging: { shadowColor: '#0b100d', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
});
