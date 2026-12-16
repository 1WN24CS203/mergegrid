import { MODULE_1_MENTAL_ENGINE } from './aptitude/module1Data';
import { MODULE_2_QUANT_PATTERNS } from './aptitude/module2Data';
import { MODULES_3_TO_5 } from './aptitude/modules3To5Data';
import {
  CORE_SPEED_FORMULAS,
  DIVISIBILITY_RULES,
  FRACTION_PERCENT_TABLE,
  PRIMES_UNDER_100,
  SQUARES_UP_TO_30,
  type AptitudeLesson,
  type AptitudeModule,
} from './aptitude/types';

export * from './aptitude/types';

export const APTITUDE_MODULES: AptitudeModule[] = [
  MODULE_1_MENTAL_ENGINE,
  MODULE_2_QUANT_PATTERNS,
  ...MODULES_3_TO_5,
];

export const APTITUDE_CHEAT_SHEETS = {
  squaresAndCubes: SQUARES_UP_TO_30,
  primesUnder100: PRIMES_UNDER_100,
  fractions: FRACTION_PERCENT_TABLE,
  divisibility: DIVISIBILITY_RULES,
  formulas: CORE_SPEED_FORMULAS,
} as const;

export function getAllAptitudeLessons(): AptitudeLesson[] {
  return APTITUDE_MODULES.flatMap((mod) => mod.lessons);
}

export function getAptitudeLessonById(lessonId: string): {
  module: AptitudeModule;
  lesson: AptitudeLesson;
} | null {
  for (const mod of APTITUDE_MODULES) {
    const lesson = mod.lessons.find((l) => l.id === lessonId);
    if (lesson) {
      return { module: mod, lesson };
    }
  }
  return null;
}

export function getTotalAptitudeQuestionCount(): number {
  return APTITUDE_MODULES.reduce(
    (sum, mod) =>
      sum +
      mod.lessons.reduce((lSum, lesson) => lSum + lesson.timedQuestions.length, 0),
    0,
  );
}

export const APTITUDE_COURSE_META = {
  id: 'oa-aptitude-speed',
  title: 'OA & Competitive Aptitude Speed-Mastery',
  subtitle:
    'Train sub-30s mental heuristics, option-elimination reflexes, and strict pace telemetry for Amazon, Goldman Sachs, TCS NQT, Cisco, GATE GA & CAT',
  moduleCount: APTITUDE_MODULES.length,
  lessonCount: getAllAptitudeLessons().length,
  questionCount: getTotalAptitudeQuestionCount(),
} as const;

