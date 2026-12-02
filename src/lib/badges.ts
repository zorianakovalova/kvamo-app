import { useMemo } from 'react';

import { BADGES, type Badge } from '@/data/badges';
import { ALL_LESSONS, MODULES, plural } from '@/data/modules';
import { useLibraryState } from '@/store/saved';
import { useSimResults } from '@/store/sims';
import { useProgress } from '@/store/progress';

export type BadgeState = { earned: boolean; have: number; need: number; left?: string };

const DAY = 86_400_000;
const toTime = (d: string) => {
  const [y, m, dd] = d.split('-').map(Number);
  return Date.UTC(y, m - 1, dd);
};

/** Longest run of consecutive days and whether a 7+ day break was ever followed by a lesson. */
function dayStats(days: string[]) {
  const t = [...new Set(days)].map(toTime).sort((a, b) => a - b);
  let best = t.length ? 1 : 0;
  let run = 1;
  let comeback = false;
  for (let i = 1; i < t.length; i++) {
    const gap = Math.round((t[i] - t[i - 1]) / DAY);
    run = gap === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    if (gap > 7) comeback = true;
  }
  return { best, comeback };
}

/** Earned state and progress for every badge, computed from progress, library and simulation stores. */
export function useBadges() {
  const { stars, first, early, days } = useProgress();
  const { viewed } = useLibraryState();
  const sims = useSimResults();
  return useMemo(() => {
    const done = (id: string) => !!stars[id];
    const firstOf = (id: string) => first[id] ?? stars[id];
    const lessons = ALL_LESSONS.filter((l) => done(l.id)).length;
    const perfect = ALL_LESSONS.filter((l) => l.kind !== 'test' && firstOf(l.id) === 3).length;
    const tests = MODULES.map((m) => m.lessons.find((l) => l.kind === 'test')!).filter(Boolean);
    const perfectTests = tests.filter((l) => firstOf(l.id) === 3).length;
    const practice = ALL_LESSONS.some((l) => (l.kind === 'practice' || l.kind === 'simulation') && done(l.id)) || Object.keys(sims).length > 0;
    const articles = viewed.filter((id) => id.startsWith('art-')).length;
    const { best, comeback } = dayStats(days);

    const left = (n: number, forms: [string, string, string]) => `Ще ${n} ${plural(n, ...forms)} до бейджа`;
    const state = (badge: Badge): BadgeState => {
      const g = badge.goal;
      switch (g.stat) {
        case 'lessons':
          return { earned: lessons >= g.need, have: Math.min(lessons, g.need), need: g.need, left: left(g.need - lessons, ['заняття', 'заняття', 'занять']) };
        case 'streak':
          return { earned: best >= g.need, have: Math.min(best, g.need), need: g.need, left: left(g.need - best, ['день', 'дні', 'днів']) };
        case 'perfect':
          return { earned: perfect >= g.need, have: Math.min(perfect, g.need), need: g.need, left: left(g.need - perfect, ['заняття', 'заняття', 'занять']) };
        case 'articles':
          return { earned: articles >= g.need, have: Math.min(articles, g.need), need: g.need, left: left(g.need - articles, ['стаття', 'статті', 'статей']) };
        case 'module': {
          if (!g.module) return { earned: false, have: 0, need: 0 };
          const total = g.module.lessons.length;
          const have = g.module.lessons.filter((l) => done(l.id)).length;
          return { earned: have === total, have, need: total, left: left(total - have, ['заняття', 'заняття', 'занять']) };
        }
        case 'perfectTest':
          return { earned: perfectTests > 0, have: Math.min(perfectTests, 1), need: 1 };
        case 'perfectAll':
          return { earned: perfectTests === tests.length, have: perfectTests, need: tests.length, left: left(tests.length - perfectTests, ['тест', 'тести', 'тестів']) };
        case 'practice':
          return { earned: practice, have: practice ? 1 : 0, need: 1 };
        case 'comeback':
          return { earned: comeback, have: comeback ? 1 : 0, need: 1 };
        case 'early':
          return { earned: early, have: early ? 1 : 0, need: 1 };
      }
    };
    const map = Object.fromEntries(BADGES.map((x) => [x.id, state(x)])) as Record<string, BadgeState>;
    return { states: map, earned: BADGES.filter((x) => map[x.id].earned).length, total: BADGES.length };
  }, [stars, first, early, days, viewed, sims]);
}
