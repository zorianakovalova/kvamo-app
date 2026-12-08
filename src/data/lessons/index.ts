import { M1, M1_SIM, M1_TEST } from './m1';
import { M2, M2_SIM, M2_TEST } from './m2';
import { M3, M3_SIM, M3_TEST } from './m3';
import type { Art, LessonContent, MonthSim, Simulation, Test } from './types';

export * from './types';

const LESSONS: Record<string, LessonContent> = { ...M1, ...M2, ...M3 };
const SIMS: Record<string, Simulation> = { m1l7: M1_SIM };
const TESTS: Record<string, Test> = { m1t: M1_TEST, m2t: M2_TEST, m3t: M3_TEST };
const MONTH_SIMS: Record<string, { sim: MonthSim; art: Art }> = {
  m2l7: { sim: M2_SIM, art: 'sim2-intro' },
  m3l7: { sim: M3_SIM, art: 'sim3-intro' },
};

export const lessonContent = (id: string): LessonContent | undefined => LESSONS[id];
export const simulation = (id: string): Simulation | undefined => SIMS[id];
export const testContent = (id: string): Test | undefined => TESTS[id];
export const monthSim = (id: string) => MONTH_SIMS[id];

/** Illustrations exported from Figma at 3x; ratio is width / height. */
export const ART: Record<Art, { src: number; ratio: number }> = {
  'story-m1': { src: require('../../../assets/img/lesson/story-m1.png'), ratio: 361 / 164 },
  'pretest-salary': { src: require('../../../assets/img/lesson/pretest-salary.png'), ratio: 361 / 96 },
  'v-contract': { src: require('../../../assets/img/lesson/v-contract.png'), ratio: 361 / 363 },
  'v-salary-split': { src: require('../../../assets/img/lesson/v-salary-split.png'), ratio: 361 / 321 },
  'v-esv-tag': { src: require('../../../assets/img/lesson/v-esv-tag.png'), ratio: 361 / 359 },
  'hero-payslip': { src: require('../../../assets/img/lesson/hero-payslip.png'), ratio: 361 / 150 },
  'needs-wants': { src: require('../../../assets/img/lesson/needs-wants.png'), ratio: 361 / 150 },
  'v-receipt-needs': { src: require('../../../assets/img/lesson/v-receipt-needs.png'), ratio: 361 / 376 },
  'v-receipt-wants': { src: require('../../../assets/img/lesson/v-receipt-wants.png'), ratio: 361 / 324 },
  'v-two-levels': { src: require('../../../assets/img/lesson/v-two-levels.png'), ratio: 361 / 372 },
  'v-salary-arrived': { src: require('../../../assets/img/lesson/v-salary-arrived.png'), ratio: 361 / 296 },
  'v-rule-503020': { src: require('../../../assets/img/lesson/v-rule-503020.png'), ratio: 361 / 442 },
  'v-pay-day': { src: require('../../../assets/img/lesson/v-pay-day.png'), ratio: 361 / 368 },
  'v-cake-split': { src: require('../../../assets/img/lesson/v-cake-split.png'), ratio: 361 / 352 },
  'v-receipt-tuesday': { src: require('../../../assets/img/lesson/v-receipt-tuesday.png'), ratio: 361 / 376 },
  'v-receipt-week': { src: require('../../../assets/img/lesson/v-receipt-week.png'), ratio: 361 / 324 },
  'v-record-steps': { src: require('../../../assets/img/lesson/v-record-steps.png'), ratio: 361 / 340 },
  'v-two-ways': { src: require('../../../assets/img/lesson/v-two-ways.png'), ratio: 361 / 416 },
  'v-purchase': { src: require('../../../assets/img/lesson/v-purchase.png'), ratio: 361 / 136 },
  'v-receipt-day': { src: require('../../../assets/img/lesson/v-receipt-day.png'), ratio: 361 / 340 },
  'v-day-split': { src: require('../../../assets/img/lesson/v-day-split.png'), ratio: 361 / 124 },
  'v-traps': { src: require('../../../assets/img/lesson/v-traps.png'), ratio: 361 / 408 },
  'v-receipt-subs': { src: require('../../../assets/img/lesson/v-receipt-subs.png'), ratio: 361 / 324 },
  'v-cashback-numbers': { src: require('../../../assets/img/lesson/v-cashback-numbers.png'), ratio: 361 / 199 },
  'v-jacket': { src: require('../../../assets/img/lesson/v-jacket.png'), ratio: 361 / 168 },
  'v-receipt-jacket': { src: require('../../../assets/img/lesson/v-receipt-jacket.png'), ratio: 361 / 212 },
  'v-rule-24h': { src: require('../../../assets/img/lesson/v-rule-24h.png'), ratio: 361 / 368 },
  cashback: { src: require('../../../assets/img/lesson/cashback.png'), ratio: 361 / 120 },
  'sit-m1-l1': { src: require('../../../assets/img/lesson/sit-m1-l1.png'), ratio: 361 / 96 },
  'sit-m1-l2': { src: require('../../../assets/img/lesson/sit-m1-l2.png'), ratio: 361 / 96 },
  'sit-m1-l3': { src: require('../../../assets/img/lesson/sit-m1-l3.png'), ratio: 361 / 96 },
  'sit-m1-l4': { src: require('../../../assets/img/lesson/sit-m1-l4.png'), ratio: 361 / 86 },
  'sit-m1-l5': { src: require('../../../assets/img/lesson/sit-m1-l5.png'), ratio: 361 / 96 },
  'sit-m1-l6': { src: require('../../../assets/img/lesson/sit-m1-l6.png'), ratio: 361 / 96 },
  'sim1-intro': { src: require('../../../assets/img/lesson/sim1-intro.png'), ratio: 361 / 132 },
  'sim1-budget': { src: require('../../../assets/img/lesson/sim1-budget.png'), ratio: 361 / 273 },
  'sim1-mon': { src: require('../../../assets/img/lesson/sim1-mon.png'), ratio: 361 / 149 },
  'sim1-tue': { src: require('../../../assets/img/lesson/sim1-tue.png'), ratio: 361 / 129 },
  'sim1-wed': { src: require('../../../assets/img/lesson/sim1-wed.png'), ratio: 361 / 149 },
  'sim1-thu': { src: require('../../../assets/img/lesson/sim1-thu.png'), ratio: 361 / 129 },
  'sim1-fri': { src: require('../../../assets/img/lesson/sim1-fri.png'), ratio: 361 / 131 },
  'test1-intro': { src: require('../../../assets/img/lesson/test1-intro.png'), ratio: 361 / 136 },
  'v-m2-recall': { src: require('../../../assets/img/lesson/v-m2-recall.png'), ratio: 1083 / 396 },
  'v-m2-was': { src: require('../../../assets/img/lesson/v-m2-was.png'), ratio: 1083 / 474 },
  'v-m2-try': { src: require('../../../assets/img/lesson/v-m2-try.png'), ratio: 1083 / 474 },
  'v-m2-first': { src: require('../../../assets/img/lesson/v-m2-first.png'), ratio: 1083 / 486 },
  'v-m2-push': { src: require('../../../assets/img/lesson/v-m2-push.png'), ratio: 1083 / 324 },
  'v-m2-months': { src: require('../../../assets/img/lesson/v-m2-months.png'), ratio: 1083 / 276 },
  'v-m2-jar': { src: require('../../../assets/img/lesson/v-m2-jar.png'), ratio: 1083 / 462 },
  'v-m2-steps': { src: require('../../../assets/img/lesson/v-m2-steps.png'), ratio: 1083 / 684 },
  'v-m2-year': { src: require('../../../assets/img/lesson/v-m2-year.png'), ratio: 1083 / 1050 },
  'v-m2-month': { src: require('../../../assets/img/lesson/v-m2-month.png'), ratio: 1083 / 396 },
  'v-m2-percents': { src: require('../../../assets/img/lesson/v-m2-percents.png'), ratio: 1083 / 432 },
  'pre-m2-cushion': { src: require('../../../assets/img/lesson/pre-m2-cushion.png'), ratio: 1083 / 426 },
  'v-m2-bonus': { src: require('../../../assets/img/lesson/v-m2-bonus.png'), ratio: 1083 / 400 },
  'skill-m2-1': { src: require('../../../assets/img/lesson/skill-m2-1.png'), ratio: 1 },
  'skill-m2-2': { src: require('../../../assets/img/lesson/skill-m2-2.png'), ratio: 1 },
  'skill-m2-3': { src: require('../../../assets/img/lesson/skill-m2-3.png'), ratio: 1 },
  'skill-m2-4': { src: require('../../../assets/img/lesson/skill-m2-4.png'), ratio: 1 },
  't1-contract': { src: require('../../../assets/img/lesson/t1-contract.png'), ratio: 1083 / 619 },
  't1-card': { src: require('../../../assets/img/lesson/t1-card.png'), ratio: 361 / 163 },
  't1-calendar': { src: require('../../../assets/img/lesson/t1-calendar.png'), ratio: 361 / 202 },
  't1-cashback': { src: require('../../../assets/img/lesson/t1-cashback.png'), ratio: 361 / 136 },
  't1-badge': { src: require('../../../assets/img/lesson/t1-badge.png'), ratio: 361 / 200 },
  'story-m2': { src: require('../../../assets/img/lesson/story-m2.png'), ratio: 361 / 164 },
  'cushion': { src: require('../../../assets/img/lesson/cushion.png'), ratio: 361 / 150 },
  'sit-m2-l1': { src: require('../../../assets/img/lesson/sit-m2-l1.png'), ratio: 361 / 96 },
  'sit-m2-l2': { src: require('../../../assets/img/lesson/sit-m2-l2.png'), ratio: 361 / 96 },
  'sit-m2-l3': { src: require('../../../assets/img/lesson/sit-m2-l3.png'), ratio: 361 / 96 },
  'sit-m2-l4': { src: require('../../../assets/img/lesson/sit-m2-l4.png'), ratio: 361 / 96 },
  'sit-m2-l5': { src: require('../../../assets/img/lesson/sit-m2-l5.png'), ratio: 361 / 96 },
  'sit-m2-l6': { src: require('../../../assets/img/lesson/sit-m2-l6.png'), ratio: 361 / 96 },
  'sim2-intro': { src: require('../../../assets/img/lesson/sim2-intro.png'), ratio: 361 / 140 },
  'test2-intro': { src: require('../../../assets/img/lesson/test2-intro.png'), ratio: 361 / 160 },
  'story-m3': { src: require('../../../assets/img/lesson/story-m3.png'), ratio: 361 / 164 },
  'sit-m3-l1': { src: require('../../../assets/img/lesson/sit-m3-l1.png'), ratio: 361 / 96 },
  'sit-m3-l2': { src: require('../../../assets/img/lesson/sit-m3-l2.png'), ratio: 361 / 96 },
  'sit-m3-l3': { src: require('../../../assets/img/lesson/sit-m3-l3.png'), ratio: 361 / 96 },
  'sit-m3-l4': { src: require('../../../assets/img/lesson/sit-m3-l4.png'), ratio: 361 / 96 },
  'sit-m3-l5': { src: require('../../../assets/img/lesson/sit-m3-l5.png'), ratio: 361 / 96 },
  'sit-m3-l6': { src: require('../../../assets/img/lesson/sit-m3-l6.png'), ratio: 361 / 96 },
  'ovdp-simple': { src: require('../../../assets/img/lesson/ovdp-simple.png'), ratio: 361 / 180 },
  'sim3-intro': { src: require('../../../assets/img/lesson/sim3-intro.png'), ratio: 361 / 180 },
  'test3-intro': { src: require('../../../assets/img/lesson/test3-intro.png'), ratio: 361 / 140 },
  'stocks': { src: require('../../../assets/img/lesson/stocks.png'), ratio: 361 / 180 },
};
