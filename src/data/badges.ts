import { MODULES, type Module } from './modules';

/** Figma "Бейджі досягнень": 22 badges in 5 categories. */
export type BadgeCategory = 'lessons' | 'streak' | 'perfect' | 'modules' | 'special';
export const BADGE_CATEGORIES: { id: BadgeCategory; title: string }[] = [
  { id: 'lessons', title: 'Заняття' },
  { id: 'streak', title: 'Серія днів' },
  { id: 'perfect', title: 'Без помилок' },
  { id: 'modules', title: 'Модулі' },
  { id: 'special', title: 'Особливі' },
];

/** What a badge counts: the stat it reads and how many are needed. */
export type BadgeGoal =
  | { stat: 'lessons' | 'streak' | 'perfect' | 'articles'; need: number }
  | { stat: 'module'; module?: Module; topic: string }
  | { stat: 'perfectTest' | 'perfectAll' | 'practice' | 'comeback' | 'early' };

export type Badge = {
  id: string;
  title: string;
  category: BadgeCategory;
  /** Condition from the Figma badge card. */
  condition: string;
  /** Sheet text: what to do to get it. */
  how: string;
  goal: BadgeGoal;
  art: number;
  /** Grey "not earned yet" art from the Figma section "Бейджі · не отримані". */
  off: number;
  /** Learning module for module badges (undefined while the module is being prepared). */
  module?: Module;
};

const img = {
  lessons1: [require('../../assets/img/badge/lessons1.png'), require('../../assets/img/badge/lessons1-off.png')],
  lessons5: [require('../../assets/img/badge/lessons5.png'), require('../../assets/img/badge/lessons5-off.png')],
  lessons10: [require('../../assets/img/badge/lessons10.png'), require('../../assets/img/badge/lessons10-off.png')],
  lessons20: [require('../../assets/img/badge/lessons20.png'), require('../../assets/img/badge/lessons20-off.png')],
  streak3: [require('../../assets/img/badge/streak3.png'), require('../../assets/img/badge/streak3-off.png')],
  streak7: [require('../../assets/img/badge/streak7.png'), require('../../assets/img/badge/streak7-off.png')],
  streak14: [require('../../assets/img/badge/streak14.png'), require('../../assets/img/badge/streak14-off.png')],
  streak30: [require('../../assets/img/badge/streak30.png'), require('../../assets/img/badge/streak30-off.png')],
  perfect1: [require('../../assets/img/badge/perfect1.png'), require('../../assets/img/badge/perfect1-off.png')],
  perfect5: [require('../../assets/img/badge/perfect5.png'), require('../../assets/img/badge/perfect5-off.png')],
  perfectTest: [require('../../assets/img/badge/perfect-test.png'), require('../../assets/img/badge/perfect-test-off.png')],
  perfectAll: [require('../../assets/img/badge/perfect-all.png'), require('../../assets/img/badge/perfect-all-off.png')],
  budget: [require('../../assets/img/badge/budget.png'), require('../../assets/img/badge/budget-off.png')],
  savings: [require('../../assets/img/badge/savings.png'), require('../../assets/img/badge/savings-off.png')],
  investor: [require('../../assets/img/badge/investor.png'), require('../../assets/img/badge/investor-off.png')],
  taxes: [require('../../assets/img/badge/taxes.png'), require('../../assets/img/badge/taxes-off.png')],
  credit: [require('../../assets/img/badge/credit.png'), require('../../assets/img/badge/credit-off.png')],
  fraud: [require('../../assets/img/badge/fraud.png'), require('../../assets/img/badge/fraud-off.png')],
  practice: [require('../../assets/img/badge/practice.png'), require('../../assets/img/badge/practice-off.png')],
  reader: [require('../../assets/img/badge/reader.png'), require('../../assets/img/badge/reader-off.png')],
  comeback: [require('../../assets/img/badge/comeback.png'), require('../../assets/img/badge/comeback-off.png')],
  early: [require('../../assets/img/badge/early.png'), require('../../assets/img/badge/early-off.png')],
} as const;

type Def = Omit<Badge, 'art' | 'off'> & { img: keyof typeof img };
const b = (d: Def): Badge => {
  const { img: key, ...rest } = d;
  return { ...rest, art: img[key][0], off: img[key][1] };
};

const moduleBadge = (id: string, title: string, key: keyof typeof img, m: Module | undefined, topic: string) =>
  b({
    id,
    title,
    category: 'modules',
    img: key,
    module: m,
    condition: `Скласти тест модуля «${topic}» від 70%`,
    how: m
      ? `Пройди всі ${m.lessons.length} занять модуля «${m.title}» і склади тест від 70%. Бейдж зʼявиться в профілі одразу після тесту.`
      : `Модуль «${topic}» ще готується. Бейдж можна буде отримати, щойно він вийде.`,
    goal: { stat: 'module', module: m, topic },
  });

export const BADGES: Badge[] = [
  b({ id: 'lessons1', title: 'Перший крок', category: 'lessons', img: 'lessons1', condition: 'Пройти перше заняття', how: 'Пройди перше заняття на Шляху.', goal: { stat: 'lessons', need: 1 } }),
  b({ id: 'lessons5', title: 'Набираю хід', category: 'lessons', img: 'lessons5', condition: 'Пройти 5 занять', how: 'Пройди 5 занять на Шляху.', goal: { stat: 'lessons', need: 5 } }),
  b({ id: 'lessons10', title: 'Упевнений шлях', category: 'lessons', img: 'lessons10', condition: 'Пройти 10 занять', how: 'Пройди 10 занять на Шляху.', goal: { stat: 'lessons', need: 10 } }),
  b({ id: 'lessons20', title: 'Вершина', category: 'lessons', img: 'lessons20', condition: 'Пройти 20 занять', how: 'Пройди 20 занять на Шляху.', goal: { stat: 'lessons', need: 20 } }),
  b({ id: 'streak3', title: 'Іскра', category: 'streak', img: 'streak3', condition: '3 дні поспіль із заняттям', how: 'Займайся 3 дні поспіль, хоча б одне заняття на день.', goal: { stat: 'streak', need: 3 } }),
  b({ id: 'streak7', title: 'Тиждень у вогні', category: 'streak', img: 'streak7', condition: '7 днів поспіль', how: 'Займайся 7 днів поспіль, хоча б одне заняття на день.', goal: { stat: 'streak', need: 7 } }),
  b({ id: 'streak14', title: 'Незгасна', category: 'streak', img: 'streak14', condition: '14 днів поспіль', how: 'Займайся 14 днів поспіль, хоча б одне заняття на день.', goal: { stat: 'streak', need: 14 } }),
  b({ id: 'streak30', title: 'Місяць без перерви', category: 'streak', img: 'streak30', condition: '30 днів поспіль', how: 'Займайся 30 днів поспіль, хоча б одне заняття на день.', goal: { stat: 'streak', need: 30 } }),
  b({ id: 'perfect1', title: 'Влучно', category: 'perfect', img: 'perfect1', condition: 'Заняття без жодної помилки з першої спроби', how: 'Пройди заняття без жодної помилки з першої спроби.', goal: { stat: 'perfect', need: 1 } }),
  b({ id: 'perfect5', title: 'Без промаху', category: 'perfect', img: 'perfect5', condition: '5 занять без помилок з першої спроби', how: 'Пройди 5 занять без помилок з першої спроби.', goal: { stat: 'perfect', need: 5 } }),
  b({ id: 'perfectTest', title: 'Відмінник', category: 'perfect', img: 'perfectTest', condition: 'Підсумковий тест модуля на 100% з першої спроби', how: 'Склади підсумковий тест будь-якого модуля на 100% з першої спроби.', goal: { stat: 'perfectTest' } }),
  b({ id: 'perfectAll', title: 'Бездоганно', category: 'perfect', img: 'perfectAll', condition: 'Усі доступні підсумкові тести на 100% з першої спроби', how: 'Склади всі доступні підсумкові тести на 100% з першої спроби.', goal: { stat: 'perfectAll' } }),
  moduleBadge('budget', 'Бюджет', 'budget', MODULES[0], MODULES[0].title),
  moduleBadge('savings', 'Заощадження', 'savings', MODULES[1], MODULES[1].title),
  moduleBadge('investor', 'Інвестор-початківець', 'investor', MODULES[2], MODULES[2].title),
  moduleBadge('taxes', 'Податки без страху', 'taxes', undefined, 'Податки'),
  moduleBadge('credit', 'Кредит під контролем', 'credit', undefined, 'Кредити'),
  moduleBadge('fraud', 'Шахраям — ні', 'fraud', undefined, 'Захист від шахраїв'),
  b({ id: 'practice', title: 'Практик', category: 'special', img: 'practice', condition: 'Пройти першу симуляцію', how: 'Пройди будь-яку симуляцію: на Шляху чи в Бібліотеці.', goal: { stat: 'practice' } }),
  b({ id: 'reader', title: 'Читач', category: 'special', img: 'reader', condition: 'Прочитати 5 статей у Бібліотеці', how: 'Прочитай 5 статей у Бібліотеці.', goal: { stat: 'articles', need: 5 } }),
  b({ id: 'comeback', title: 'З поверненням', category: 'special', img: 'comeback', condition: 'Повернутися до навчання після перерви від 7 днів', how: 'Повернися до навчання після перерви від 7 днів. Бейдж нагадає, що почати знову ніколи не пізно.', goal: { stat: 'comeback' } }),
  b({ id: 'early', title: 'Рання жабка', category: 'special', img: 'early', condition: 'Пройти заняття до 8:00 ранку', how: 'Пройди заняття до 8:00 ранку.', goal: { stat: 'early' } }),
];

export const badgeById = (id: string) => BADGES.find((x) => x.id === id);
