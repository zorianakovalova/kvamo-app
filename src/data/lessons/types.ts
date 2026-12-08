/** Lesson content model: each lesson is a list of screens (steps) taken from the Figma "Модуль N · Заняття" pages. */

export type Feedback = { title: string; text: string };

export type Block =
  | { t: 'text'; text: string; /** SF 14/20 instead of 16/24. */ small?: boolean }
  /** Figma-exported visual (contract, receipt, chart) with its text as the accessibility label. */
  | { t: 'art'; art: Art; alt: string; /** Pixels the picture overhangs its Figma frame at the top. */ bleed?: number }
  /** Heading placed between blocks (when cards come before the title). */
  | { t: 'title'; text: string }
  | { t: 'note'; text: string }
  | { t: 'helper'; text: string }
  | { t: 'table'; title?: string; rows: [string, string][]; total?: boolean }
  | { t: 'stats'; items: [string, string][]; /** Indexes of grey (secondary) numbers. */ dim?: number[] }
  | { t: 'callout'; text: string; tone?: 'key' | 'example' }
  | { t: 'message'; text: string }
  /** White card with plain text (Figma 3.4 «Note»). */
  | { t: 'card'; text: string }
  | { t: 'list'; items: [string, string][]; /** Object pictures instead of numbers (Figma 2 · 1.2). */ pics?: Art[]; /** Picture widths in pt (default 64). */ picW?: number[] }
  | { t: 'steps'; title?: string; items: [string, string][] }
  | { t: 'split'; items: { label: string; value: string; share: number }[] }
  /** Proportion chips over a split card for one income (Figma 4.5). */
  | { t: 'presets'; income: number; items: { shares: [number, number, number]; caption: string }[] }
  /** Check-marked list without numbers. */
  | { t: 'checks'; items: string[] }
  /** Selectable options with a second line (result of a practice). */
  | { t: 'choose'; items: [string, string][] }
  /** Two-column comparison: column titles, then rows of label and two values. */
  | { t: 'compare'; cols: [string, string]; rows: [string, string, string][] }
  /** Read-only chip row with one chip highlighted. */
  | { t: 'chips'; items: string[]; value: number }
  /** «Твої відповіді»: a red flag per «Так», a faded one per «Ні» (Figma 3 · 6.8). */
  | { t: 'flags'; label: string; values: boolean[] };

/** Illustration key from assets/img/lesson. */
export type Art =
  | 'story-m1'
  | 'pretest-salary'
  | 'hero-payslip'
  | 'v-contract'
  | 'v-salary-split'
  | 'v-esv-tag'
  | 'needs-wants'
  | 'v-receipt-needs'
  | 'v-receipt-wants'
  | 'v-two-levels'
  | 'v-salary-arrived'
  | 'v-rule-503020'
  | 'v-pay-day'
  | 'v-cake-split'
  | 'v-receipt-tuesday'
  | 'v-receipt-week'
  | 'v-record-steps'
  | 'v-two-ways'
  | 'v-purchase'
  | 'v-receipt-day'
  | 'v-day-split'
  | 'v-traps'
  | 'v-receipt-subs'
  | 'v-cashback-numbers'
  | 'v-jacket'
  | 'v-receipt-jacket'
  | 'v-rule-24h'
  | 'cashback'
  | 'sit-m1-l1'
  | 'sit-m1-l2'
  | 'sit-m1-l3'
  | 'sit-m1-l4'
  | 'sit-m1-l5'
  | 'sit-m1-l6'
  | 'sim1-intro'
  | 'sim1-budget'
  | 'sim1-mon'
  | 'sim1-tue'
  | 'sim1-wed'
  | 'sim1-thu'
  | 'sim1-fri'
  | 'test1-intro'
  | 't1-contract'
  | 'pre-m2-cushion'
  | 'v-m2-hook3'
  | 'v-m2-what'
  | 'v-m2-howmuch'
  | 'v-m2-where'
  | 'v-m2-howfast'
  | 'v-m2-bags'
  | 'v-m2-basket'
  | 'v-m2-shrink'
  | 'v-m2-beat'
  | 'v-m2-nextyear'
  | 'v-m2-two'
  | 'v-m2-deposit'
  | 'v-m2-compound'
  | 'v-m2-check4'
  | 'v-m2-coins'
  | 'v-m2-q2y'
  | 'v-m2-lock'
  | 'v-m2-dream'
  | 'v-m2-goal3'
  | 'v-m2-split'
  | 'v-m2-tricks'
  | 'v-m2-order'
  | 't2-badge'
  | 't2-cushion'
  | 't2-home'
  | 't2-rate'
  | 't2-goal'
  | 't2-sms'
  | 'v-m2-recall'
  | 'v-m2-was'
  | 'v-m2-try'
  | 'v-m2-first'
  | 'v-m2-push'
  | 'v-m2-months'
  | 'v-m2-jar'
  | 'v-m2-steps'
  | 'v-m2-year'
  | 'v-m2-month'
  | 'v-m2-percents'
  | 'v-m2-bonus'
  | 'skill-m2-1'
  | 'skill-m2-2'
  | 'skill-m2-3'
  | 'skill-m2-4'
  | 't1-card'
  | 't1-calendar'
  | 't1-cashback'
  | 't1-badge'
  | 'story-m2'
  | 'cushion'
  | 'sit-m2-l1'
  | 'sit-m2-l2'
  | 'sit-m2-l3'
  | 'sit-m2-l4'
  | 'sit-m2-l5'
  | 'sit-m2-l6'
  | 'sim2-intro'
  | 'test2-intro'
  | 'story-m3'
  | 'sit-m3-l1'
  | 'v-m3-two'
  | 'v-m3-scale'
  | 'v-m3-fan'
  | 'v-m3-years'
  | 'v-m3-term'
  | 'v-m3-paths'
  | 'v-m3-eggs'
  | 'v-m3-ways'
  | 'v-m3-fund'
  | 'v-m3-goals'
  | 'v-m3-one-four'
  | 'v-m3-loan'
  | 'v-m3-ovdp-steps'
  | 'v-m3-notes'
  | 'v-m3-buy'
  | 'v-m3-payouts'
  | 'v-m3-own'
  | 'v-m3-share'
  | 'v-m3-stock-fund'
  | 'v-m3-jumps'
  | 'v-m3-marta-fund'
  | 'v-m3-todo'
  | 'v-m3-tg'
  | 'v-m3-notifs'
  | 'v-m3-check'
  | 'v-m3-olya'
  | 'v-m3-club'
  | 'v-m3-rates'
  | 'v-m3-flag1'
  | 'v-m3-flag2'
  | 'skill-m3-1'
  | 'skill-m3-2'
  | 'skill-m3-3'
  | 'skill-m3-4'
  | 'sit-m3-l2'
  | 'sit-m3-l3'
  | 'ovdp-simple'
  | 'sit-m3-l4'
  | 'sit-m3-l5'
  | 'sit-m3-l6'
  | 'sim3-intro'
  | 'sim3-tg'
  | 'test3-intro'
  | 't3-badge'
  | 't3-rate'
  | 't3-tg'
  | 'stocks';

type Base = {
  /** Chips above the title, left aligned. */
  chips?: string[];
  /** Counter chip on the right ("1 з 2"). */
  count?: string;
  art?: Art;
};

export type ContentStep = Base & {
  kind: 'content';
  title?: string;
  /** Unbounded title instead of SF Bold. */
  display?: boolean;
  blocks: Block[];
  cta?: string;
  /** Second footer action (link). Both actions go to the next screen. */
  link?: string;
};

export type QuestionStep = Base & {
  kind: 'question';
  q: string;
  sub?: string;
  options: string[];
  correct: number;
  /** Shown under the options before the check. */
  note?: string;
  /** Object pictures: options become a 2×2 tile grid (Figma 1.4). */
  icons?: Obj[];
  /** Picture between the question and the options (Figma 2 · 1.3). */
  visual?: Art;
  visualAlt?: string;
  right: Feedback;
  /** Module 1 (Figma «Перевір себе · помилка»): a wrong answer shows «Не зовсім» with this text and «Далі», no retry. */
  explainWrong?: string;
  /** Wrong-answer feedback with "Спробувати ще раз / Показати відповідь". Without it a wrong answer just shows the explanation. */
  wrong?: Feedback;
  /** Mistakes lower the lesson stars. */
  graded?: boolean;
  /** Entry check of the intro lesson: counted for the short-mode offer. */
  pretest?: boolean;
  /** Added to the right-answer text on the second attempt (Figma 3 · 2.10). */
  again?: string;
  /** Check button label (default «Перевірити»). */
  checkLabel?: string;
};

export type SituationStep = Base & {
  kind: 'situation';
  q: string;
  /** Picture between the question and the options (Figma 2 · 1.5). */
  visual?: Art;
  visualAlt?: string;
  /** retry: a risky pick offers «Обрати інакше» and keeps the good answer hidden (Figma 2 · 1.6). */
  options: { label: string; good: boolean; fb: Feedback; retry?: boolean }[];
};

/** Object picture from assets/img/obj (Figma «Illustration/Object»). */
export type Obj = 'house' | 'travel-pass' | 'streaming' | 'pills' | 'groceries' | 'bus' | 'coffee' | 'phone' | 'sneakers' | 'headphones';

/** Drag-and-drop practice (Figma 3.6): every card goes into the needs or the wants basket. */
export type SortStep = Base & {
  kind: 'sort';
  title: string;
  text: string;
  items: { label: string; amount: number; icon: Obj; need: boolean }[];
  right: Feedback;
  wrong: Feedback;
};

export type PlanStep = Base & { kind: 'plan'; title: string; income: number; presets: [number, number, number][]; note?: string; cta: string };

export type RecordStep = Base & {
  kind: 'record';
  title: string;
  /** Purchase card picture (Figma 5.6 «Purchase»). */
  art: Art;
  alt: string;
  categories: string[];
  cta: string;
};

/** Subscriptions practice (Figma 6.7): tiles to mark, one «Інше» tile opens a sheet to add your own. */
export type SubsStep = Base & {
  kind: 'subs';
  title: string;
  items: { label: string; amount: number; icon: Obj | 'cloud' }[];
  /** Position of the «Інше» tile in the grid. */
  other: number;
  note: string;
};

/** A monthly habit in «Знайди 5%» (Figma 2 · 2.7, 2.8). */
export type Habit = { label: string; price: number; times: number; pic: 'coffee' | 'delivery' | 'snacks' | 'taxi' | 'subscription' };

/** Pick the habits you pay for every month (Figma 2 · 2.7). */
export type HabitsStep = Base & { kind: 'habits'; title: string; items: Habit[]; totalLabel: string };

/** Choose for each picked habit: keep, less or drop; the jar fills (Figma 2 · 2.8). */
export type ReduceStep = Base & { kind: 'reduce'; title: string; text: string; items: Habit[] };

/** «Твоя подушка» (Figma 2 · 3.7, 3.8): income, a receipt of must-have costs, stable or not; then the cushion result. */
/** Personal inflation practice (Figma 2 · 4.7–4.8): prices a year ago and now, then what that does to the cushion. */
export type PricesStep = Base & {
  kind: 'prices';
  title: string;
  text: string;
  items: { label: string; pic: 'coffee' | 'groceries' | 'phone' | 'bag' | 'streaming'; from: number; to: number }[];
  resultTitle: string;
};

/** Deposit calculator (Figma 2 · 5.7–5.8): start sum from the cushion lesson, monthly top-up, rate, term. */
export type DepositStep = Base & { kind: 'deposit'; title: string; text: string; add: number; rate: number };

/** Savings goal practice (Figma 2 · 6.7–6.8): what, how much, by when, then the plan check. */
export type GoalStep = Base & { kind: 'goal'; title: string; name: string; sum: number };

export type CushionStep = Base & { kind: 'cushion'; title: string; text: string; fields: { label: string; value: number }[]; resultTitle: string };

/** Values the learner entered in a calculator practice. */
export type CalcState = { values: number[]; to: number[]; text: string; on: boolean[]; choice: number; flag: boolean; picks: number[] };

/** Practice with editable numbers and a computed result screen (Modules 2 and 3). */
export type CalcStep = Base & {
  kind: 'calc';
  title: string;
  text?: string;
  /** Caption inside the fields card. */
  fieldsTitle?: string;
  /** Editable amounts; `to` makes a "before → now" pair. */
  fields?: { label: string; value: number; to?: number; unit?: string }[];
  textField?: { label: string; value: string };
  toggles?: { label: string; sub: string; amount: number; on: boolean }[];
  totalLabel?: string;
  choice?: { label: string; items: string[]; value: number };
  /** Several chip questions; `inline` puts each as a row with small chips inside one card. */
  choices?: { label: string; items: string[]; value: number; hint?: string }[];
  inline?: boolean;
  /** Inline rows with SF 16 labels and full-size chips (Figma 3 · 6.7). */
  big?: boolean;
  /** Choices as a list of questions with dividers (Figma 3 · 2.7). */
  questions?: boolean;
  flag?: { label: string; value: boolean };
  /** Live stat under the fields. */
  live?: (s: CalcState) => [string, string];
  note?: string;
  cta: string;
  /** `save` adds a Library material to the saved list ("Зберегти чекліст"). */
  result: (s: CalcState) => { title?: string; text?: string; blocks: Block[]; cta?: string; save?: { label: string; id: string } };
};

/** «Розподіли 10 000 грн» (Figma 3 · 3.7–3.8): steppers per instrument, then what a market fall does to the basket. */
export type BasketStep = Base & {
  kind: 'basket';
  title: string;
  text: string;
  items: { label: string; value: number; fall: number }[];
  cta: string;
  resultTitle: string;
  resultText: string;
  /** Text under the result card, from the basket total and the one-stock share. */
  callout: (total: number) => string;
};

export type Step = StocksStep | OvdpStep | BasketStep | ContentStep | QuestionStep | SituationStep | SortStep | PlanStep | RecordStep | SubsStep | CalcStep | HabitsStep | ReduceStep | CushionStep | PricesStep | DepositStep | GoalStep;

export type Done = {
  title?: string;
  key: string;
  task?: string;
  /** Up-next card overrides (Figma texts differ slightly from the Path titles). */
  nextChip?: string;
  nextTitle?: string;
  nextCta?: string;
  /** Lesson 1 offers the short mode for the rest of the module. */
  short?: boolean;
  /** Text above the entry-check score (Modules 2 and 3). */
  pretest?: string;
  /** Outline "Детальніше в Бібліотеці". */
  library?: boolean;
  /** Small grey line under the callouts. */
  note?: string;
};

export type LessonContent = { steps: Step[]; done: Done };

export type SimDay = {
  day: string;
  /** Scene above the question (Figma «Сцена»). */
  scene: Art;
  sceneAlt: string;
  text: string;
  options: { label: string; cost?: number; from?: 'wants' | 'bank'; risk?: Feedback; amount?: string }[];
};

export type Simulation = {
  title: string;
  text: string;
  wants: number;
  bank: number;
  days: SimDay[];
};

export type TestQuestion = {
  q: string;
  options: string[];
  /** One index, or several for "Обери всі". */
  correct: number[];
  explain: string;
  wrongExplain?: string;
  /** Picture between the question and the answers (Figma T.2, T.7, T.8, T.10). */
  art?: Art;
  alt?: string;
  /** Answers as a grid of object tiles (Figma T.5, T.19). */
  icons?: Obj[];
  lesson: string;
  topic: string;
  short: string;
};

/** Numbers a month simulation keeps between steps. */
export type SimState = Record<string, number>;

/** Text that may depend on the simulation state. */
export type SimText = string | ((s: SimState) => string);

export type MonthOption = {
  label: SimText;
  amount: SimText;
  good: boolean;
  fb: Feedback;
  /** Module 2: change of the cushion and debts. */
  cushion?: number;
  debt?: number;
  covered?: boolean;
  drain?: boolean;
  habit?: boolean;
  /** Module 3: id of the decision, read by the simulation's apply(). */
  act?: string;
  /** Feedback text built from the state after this decision (Figma 2 · S.4: «У подушці лишилося …»). */
  fbText?: (after: SimState) => string;
  /** Risky option that has to be changed: no "Залишити так". */
  retry?: boolean;
  /** Mascot of this answer's feedback (Figma 3 · S.2–S.7), instead of the tone's default. */
  avatar?: number;
  /** Show the portfolio card as it will be after this risky choice (Figma 3 · S.4). */
  preview?: boolean;
};

/** Month-by-month practice (Module 2 "Непередбачені витрати", Module 3 "Перші 1 000 грн"). */
export type MonthSim = {
  title: string;
  /** Figma 2 · S: jar card with a debts tile, month chips and tile summary instead of tables. */
  jar?: { goal: number; step: number; saving: number };
  /** Figma 3 · S: portfolio card with a briefcase, intro tiles and a decisions row instead of tables. */
  portfolio?: { tiles: { pic: number; value: string; label: string }[]; decisions: string };
  /** Chips above the intro title. */
  chips?: string[];
  text: string;
  intro: [string, string][];
  note: string;
  /** Message bubble on the intro (Module 2) or a plain note (Module 3). */
  noteStyle?: 'message' | 'note';
  /** Caption under the intro title (Module 3). */
  sub?: string;
  next: string;
  resultCta: string;
  init: SimState;
  /** `art` replaces the summary card on that month (Figma 3 · S.5: the Telegram message). */
  steps: { label: string; text: SimText; options: MonthOption[]; art?: Art }[];
  /** New state after a decision on step `i`. */
  apply: (s: SimState, o: MonthOption, i: number) => SimState;
  /** Summary card above the question. */
  card: (s: SimState) => { label: string; value: string; aside?: string; progress?: number; foot: [string, string] | string };
  result: (s: SimState) => { title: string; stats: [string, string][]; rows: [string, string][]; callout: string };
};

/** Copy of the Module 2–3 test screens (they differ from Module 1). */
export type TestCopy = {
  introChips: string[];
  introTitle: string;
  introText: string;
  introNote?: string;
  failCallout: string;
  failNote: string;
  moduleTitle: string;
  nextCta: string;
  /** Badge screen extras (Module 3): link under the main button, example callout and a grey note. */
  badgeLink?: { label: string; href: '/profile/badges' };
  badgeCallout?: string;
  badgeNote?: string;
};

export type Test = {
  pass: number;
  minutes: number;
  attempts: TestQuestion[][];
  nextModule?: string;
  copy?: TestCopy;
  art?: Art;
  /** «Що перевіримо» chips on the intro (Figma T.1). */
  topics?: string[];
  /** Caption of the minutes fact («на тест» in Module 2). */
  minutesLabel?: string;
  /** Lead of the second attempt intro (Figma 2 · T.18). */
  retryText?: string;
  /** Badge with confetti on the badge screen (Figma T.16). */
  badgeArt?: Art;
  /** Next module name on the badge screen card. */
  nextTitle?: string;
};

/** «Що вигідніше для твоєї суми?» (Figma 3 · 4.7–4.8): bank picker with preset rates, sum, term; then deposit vs OVDP. */
export type OvdpStep = Base & {
  kind: 'ovdp';
  title: string;
  text: string;
  banks: { name: string; deposit: number; ovdp: number }[];
  /** Tax on deposit interest (0.23 = 23%). */
  tax: number;
  /** Under the preset rates: they are approximate. */
  rateNote: string;
  note: string;
  footnote: string;
};

/** «Перевір свою частку акцій» (Figma 3 · 5.7–5.8): the stocks from the basket, when the money is needed, then a bad year. */
export type StocksStep = Base & {
  kind: 'stocks';
  title: string;
  text: string;
  question: string;
  options: string[];
  value: number;
  /** Per option: result title, card text from the one-stock amount, grey note. */
  results: { title: string; card: (stock: number) => string; note: string }[];
};
