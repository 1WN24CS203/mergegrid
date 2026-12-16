export type ExamTargetMode = 'oa-speed' | 'gate-entrance';

export type QuestionFormatTag = 'MCQ' | 'NAT' | 'MSQ';

export type AptitudeCompanyTag =
  | 'Amazon OA'
  | 'Goldman Sachs OA'
  | 'TCS NQT'
  | 'Infosys SP'
  | 'Cisco OA'
  | 'GATE GA'
  | 'ISRO PYQ'
  | 'CAT Speed';

export interface AptitudeComparisonSide {
  headline: string;
  estimatedSeconds: number;
  steps: string[];
  painOrWinNote: string;
}

export interface AptitudeTrapVsTrick {
  textbookTrap: AptitudeComparisonSide;
  oaHeuristic: AptitudeComparisonSide;
  whenToUse: string[];
  edgeCaseTraps: string[];
  gatePrecisionNote: string;
}

export interface AptitudeFlashDrillItem {
  id: string;
  prompt: string;
  hint?: string;
  /** Expected quick answer (exact trimmed or numeric match; multiple aliases separated or handled cleanly) */
  answer: string;
  acceptedAnswers?: string[];
  /** Optional quick choices for click or 1-4 / A-D hotkey mode; if omitted, keyboard numeric/text input is used */
  quickChoices?: string[];
  explanation: string;
}

export interface AptitudeWalkthroughStep {
  label: string;
  detail: string;
  eliminationCallout?: string;
}

export interface AptitudeWalkthroughExample {
  id: string;
  level: 'Easy OA' | 'Tricky OA' | 'GATE/CAT Level';
  companyTag: AptitudeCompanyTag;
  targetTimeSec: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  steps: AptitudeWalkthroughStep[];
  finalTakeaway: string;
}

export interface AptitudeTimedQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  /** GATE/Entrance format tag & optional exact numeric answer for NAT mode context */
  format: QuestionFormatTag;
  natAnswer?: string;
  companyTag: AptitudeCompanyTag;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  idealSeconds: number;
  eliminationHint: string;
  speedSolution: string;
  gateNote?: string;
}

export interface AptitudeLesson {
  id: string;
  moduleId: string;
  lessonNumber: number;
  title: string;
  subtitle: string;
  targetTimePerQuestionSec: number;
  highYieldTags: string[];
  isCoreDeepDive: boolean;
  trapVsTrick: AptitudeTrapVsTrick;
  flashDrillTitle: string;
  flashDrillInstruction: string;
  flashDrillMode: 'text-input' | 'quick-choice';
  flashDrills: AptitudeFlashDrillItem[];
  walkthroughs: [
    AptitudeWalkthroughExample,
    AptitudeWalkthroughExample,
    AptitudeWalkthroughExample,
  ];
  timedQuestions: AptitudeTimedQuestion[];
}

export interface AptitudeModule {
  id: string;
  moduleNumber: number;
  title: string;
  tagline: string;
  focusOutcome: string;
  accentColor: 'emerald' | 'amber' | 'sky' | 'violet' | 'rose';
  estimatedMinutes: number;
  lessons: AptitudeLesson[];
}

export interface CheatSheetSquareCubeRow {
  n: number;
  square: number;
  cube: number | null;
}

export interface CheatSheetFractionRow {
  fraction: string;
  percent: string;
  decimal: string;
  multiplesNote: string;
}

export interface CheatSheetDivisibilityRow {
  divisor: number;
  rule: string;
  speedExample: string;
}

export interface CheatSheetFormulaItem {
  id: string;
  category: 'Quant' | 'Number System' | 'Logical' | 'Spatial & DI' | 'Verbal';
  title: string;
  formula: string;
  oaShortcut: string;
}

export const SQUARES_UP_TO_30: CheatSheetSquareCubeRow[] = Array.from(
  { length: 30 },
  (_, idx) => {
    const n = idx + 1;
    return {
      n,
      square: n * n,
      cube: n <= 20 ? n * n * n : null,
    };
  },
);

export const PRIMES_UNDER_100: number[] = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
  73, 79, 83, 89, 97,
];

export const FRACTION_PERCENT_TABLE: CheatSheetFractionRow[] = [
  { fraction: '1/2', percent: '50%', decimal: '0.500', multiplesNote: '3/2 = 150%' },
  { fraction: '1/3', percent: '33.33%', decimal: '0.333', multiplesNote: '2/3 = 66.67%' },
  { fraction: '1/4', percent: '25%', decimal: '0.250', multiplesNote: '3/4 = 75%' },
  { fraction: '1/5', percent: '20%', decimal: '0.200', multiplesNote: '2/5 = 40%, 3/5 = 60%, 4/5 = 80%' },
  { fraction: '1/6', percent: '16.67%', decimal: '0.167', multiplesNote: '5/6 = 83.33%' },
  { fraction: '1/7', percent: '14.28%', decimal: '0.143', multiplesNote: '2/7=28.56%, 3/7=42.85%, 4/7=57.14%' },
  { fraction: '1/8', percent: '12.5%', decimal: '0.125', multiplesNote: '3/8 = 37.5%, 5/8 = 62.5%, 7/8 = 87.5%' },
  { fraction: '1/9', percent: '11.11%', decimal: '0.111', multiplesNote: '4/9 = 44.44%, 7/9 = 77.77%' },
  { fraction: '1/10', percent: '10%', decimal: '0.100', multiplesNote: 'Base anchor for 5% (half) & 1% (tenth)' },
  { fraction: '1/11', percent: '9.09%', decimal: '0.091', multiplesNote: '2/11=18.18%, 3/11=27.27%, 9/11=81.81%' },
  { fraction: '1/12', percent: '8.33%', decimal: '0.083', multiplesNote: '5/12 = 41.67%, 7/12 = 58.33%, 11/12 = 91.67%' },
  { fraction: '1/13', percent: '7.69%', decimal: '0.077', multiplesNote: '2/13 = 15.38%, 3/13 = 23.07%' },
  { fraction: '1/14', percent: '7.14%', decimal: '0.071', multiplesNote: 'Half of 1/7; 3/14 = 21.42%' },
  { fraction: '1/15', percent: '6.67%', decimal: '0.067', multiplesNote: '2/15 = 13.33%, 4/15 = 26.67%, 7/15 = 46.67%' },
  { fraction: '1/16', percent: '6.25%', decimal: '0.063', multiplesNote: '3/16 = 18.75%, 5/16 = 31.25%, 9/16 = 56.25%' },
  { fraction: '1/17', percent: '5.88%', decimal: '0.059', multiplesNote: '2/17 ≈ 11.76%' },
  { fraction: '1/18', percent: '5.55%', decimal: '0.056', multiplesNote: 'Half of 1/9; 5/18 = 27.78%' },
  { fraction: '1/19', percent: '5.26%', decimal: '0.053', multiplesNote: '≈ 5.26%; 2/19 ≈ 10.52%' },
  { fraction: '1/20', percent: '5%', decimal: '0.050', multiplesNote: '1/20 = 5% (quick 1/10 halved)' },
  { fraction: '1/21', percent: '4.76%', decimal: '0.048', multiplesNote: '1/3 of 14.28% ≈ 4.76%' },
  { fraction: '1/22', percent: '4.54%', decimal: '0.045', multiplesNote: 'Half of 1/11 = 4.54%' },
  { fraction: '1/23', percent: '4.35%', decimal: '0.043', multiplesNote: '≈ 4.35%' },
  { fraction: '1/24', percent: '4.16%', decimal: '0.042', multiplesNote: 'Half of 1/12 = 4.167%' },
  { fraction: '1/25', percent: '4%', decimal: '0.040', multiplesNote: 'Multiply numerator by 4%' },
];

export const DIVISIBILITY_RULES: CheatSheetDivisibilityRow[] = [
  { divisor: 2, rule: 'Last digit is even (0, 2, 4, 6, 8)', speedExample: '7482 -> 2 (even)' },
  { divisor: 3, rule: 'Digital sum (cast out 3/6/9) is divisible by 3', speedExample: '5841 -> 5+8+4+1=18 -> Yes' },
  { divisor: 4, rule: 'Last 2 digits form a multiple of 4', speedExample: '93724 -> 24 / 4 = 6 -> Yes' },
  { divisor: 5, rule: 'Last digit is 0 or 5', speedExample: '1935 -> ends in 5 -> Yes' },
  { divisor: 6, rule: 'Divisible by BOTH 2 and 3', speedExample: 'Even + digital sum divisible by 3' },
  { divisor: 7, rule: 'Double last digit and subtract from remaining trunk (or osculator -2)', speedExample: '343 -> 34 - 2(3) = 28 -> Yes' },
  { divisor: 8, rule: 'Last 3 digits divisible by 8 (if 100s digit is odd, last 2 + 4 div by 8)', speedExample: '7312 -> 312 / 8 = 39 -> Yes' },
  { divisor: 9, rule: 'Digital sum equals 9 (cast out 9s continuously)', speedExample: '4725 -> (4+5)+(7+2)=0 mod 9 -> Yes' },
  { divisor: 11, rule: '|(Sum of odd-pos digits) - (Sum of even-pos digits)| is 0 or multiple of 11', speedExample: '91828 -> (9+8+8)-(1+2)=22 -> Yes' },
  { divisor: 12, rule: 'Divisible by BOTH 3 and 4 (co-prime factors)', speedExample: 'Check last 2 digits by 4 FIRST (faster!)' },
  { divisor: 13, rule: 'Multiply last digit by 4 and ADD to remaining trunk', speedExample: '169 -> 16 + 4(9) = 52 -> Yes' },
];

export const CORE_SPEED_FORMULAS: CheatSheetFormulaItem[] = [
  {
    id: 'f-succ',
    category: 'Quant',
    title: 'Successive % Change',
    formula: 'Net % = a + b + (ab / 100)',
    oaShortcut: '+10% then +10% = 21%. +x% then -x% = always -(x²/100)% loss.',
  },
  {
    id: 'f-prod-const',
    category: 'Quant',
    title: 'A × B = Constant Rule (Price/Consumption, S×T=D)',
    formula: 'If A increases by n/d, B decreases by n/(d+n)',
    oaShortcut: 'Price +25% (+1/4) => Consumption -1/5 (-20%). Zero algebra needed.',
  },
  {
    id: 'f-tsd-avg',
    category: 'Quant',
    title: 'Harmonic Mean Average Speed (Equal Distances)',
    formula: 'Avg Speed = (2·v1·v2) / (v1 + v2)',
    oaShortcut: 'Never arithmetic mean! Answer is always strictly less than (v1+v2)/2.',
  },
  {
    id: 'f-work-lcm',
    category: 'Quant',
    title: 'LCM Total Work Method',
    formula: 'Total Work = LCM(T_A, T_B, ...), Efficiency E = Work / Time',
    oaShortcut: 'Combined Time = Total Work / (E_A + E_B - E_leak). Avoids 1/A + 1/B fractions.',
  },
  {
    id: 'f-dishonest',
    category: 'Quant',
    title: 'Dishonest Dealer Ratio',
    formula: 'Profit Multiplier = (Selling Price/CP) × (Claimed Wt / Actual Wt)',
    oaShortcut: 'Uses 800g for 1kg at CP => Multiplier = 1000/800 = 5/4 => +25% profit.',
  },
  {
    id: 'f-trailing-zeros',
    category: 'Number System',
    title: 'Trailing Zeros in n!',
    formula: 'v_5(n!) = floor(n/5) + floor(n/25) + floor(n/125) + ...',
    oaShortcut: 'For 100!: 20 + 4 = 24 zeros. Just divide successively by 5.',
  },
  {
    id: 'f-unit-cyclicity',
    category: 'Number System',
    title: 'Unit Digit Cyclicity',
    formula: '0,1,5,6 -> cycle 1 | 4,9 -> odd/even | 2,3,7,8 -> cycle 4 (power mod 4)',
    oaShortcut: 'If exponent mod 4 == 0, substitute power = 4 (e.g. 2^4=6, 3^4=1, 7^4=1, 8^4=6).',
  },
  {
    id: 'f-cube-paint',
    category: 'Spatial & DI',
    title: 'Painted Cube Slicing (n cuts => (n+1) side parts -> let side = k)',
    formula: '3-face: 8 | 2-face: 12(k-2) | 1-face: 6(k-2)² | 0-face: (k-2)³',
    oaShortcut: 'Sum check always equals k³! 3-face corners are ALWAYS 8 for k >= 2.',
  },
  {
    id: 'f-pie-deg',
    category: 'Spatial & DI',
    title: 'Pie Chart Degree ↔ Percentage',
    formula: '360° = 100%  =>  3.6° = 1%  |  18° = 5%  |  36° = 10%',
    oaShortcut: 'To convert degrees to %, divide by 3.6 (or divide by 18 then multiply by 5).',
  },
  {
    id: 'f-syllogism',
    category: 'Logical',
    title: '100-50 Syllogism Rule',
    formula: 'All(100,50) | No(100,100) | Some(50,50) | Some Not(50,100)',
    oaShortcut: 'Middle term must have >=150 total across premises, and conclusion cannot spend 100 from 50 income.',
  },
];

