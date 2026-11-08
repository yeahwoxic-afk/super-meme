/**
 * The day the user is logging for. Shared by every tab, so a workout, steps,
 * water or a meal forgotten yesterday can be added to yesterday after midnight.
 * Never later than today; defaults to today on launch.
 */
import React, { createContext, useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { addDays, dayKey, humanDay } from '../../shared/date';
import { colors, radius, space } from './theme';

interface DayCtx {
  day: string;
  setDay: (day: string) => void;
  isToday: boolean;
}

const Ctx = createContext<DayCtx | null>(null);

export function DayProvider({ children }: { children: React.ReactNode }) {
  const [day, setDayRaw] = useState(dayKey());
  const value = useMemo<DayCtx>(() => {
    const today = dayKey();
    return {
      day,
      setDay: (d: string) => setDayRaw(d > today ? today : d),
      isToday: day === today,
    };
  }, [day]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDay(): DayCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useDay must be used inside DayProvider');
  return ctx;
}

const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

/** "8 ноября" — full date, shown next to "Вчера" so the day is unambiguous. */
export function fullDate(key: string): string {
  const [, m, d] = key.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/**
 * Day switcher: ‹ Вчера, 8 ноября › plus a "Сегодня" shortcut when on a past
 * day. `compact` is the small variant used inside cards and the scanner.
 */
export function DayBar({ compact, caption }: { compact?: boolean; caption?: string }) {
  const { day, setDay, isToday } = useDay();
  const label = humanDay(day);
  const sub = label === 'Сегодня' || label === 'Вчера' ? fullDate(day) : '';
  return (
    <View style={[styles.wrap, compact && styles.compact, !isToday && styles.past]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Предыдущий день"
        onPress={() => setDay(addDays(day, -1))}
        hitSlop={12}
      >
        <Text style={[styles.arrow, compact && styles.arrowSmall]}>‹</Text>
      </Pressable>
      <View style={styles.center}>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
        <Text style={[styles.day, compact && styles.daySmall]} accessibilityLiveRegion="polite">
          {label}
          {sub ? <Text style={styles.sub}>{`, ${sub}`}</Text> : null}
        </Text>
        {!isToday && (
          <Pressable accessibilityRole="button" onPress={() => setDay(dayKey())} hitSlop={8}>
            <Text style={styles.todayLink}>Вернуться к сегодня</Text>
          </Pressable>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Следующий день"
        disabled={isToday}
        onPress={() => setDay(addDays(day, 1))}
        hitSlop={12}
      >
        <Text style={[styles.arrow, compact && styles.arrowSmall, isToday && { opacity: 0.2 }]}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space(3),
    borderRadius: radius.md,
    paddingVertical: space(1),
  },
  compact: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space(1) },
  past: { backgroundColor: '#FFF4E5', borderWidth: 1, borderColor: '#F5D6A8' },
  center: { flex: 1, alignItems: 'center' },
  caption: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  arrow: { fontSize: 34, color: colors.primary, paddingHorizontal: space(3) },
  arrowSmall: { fontSize: 28 },
  day: { fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center' },
  daySmall: { fontSize: 17 },
  sub: { fontSize: 15, fontWeight: '600', color: colors.muted },
  todayLink: { fontSize: 13, color: colors.primary, fontWeight: '700', marginTop: 2 },
});
