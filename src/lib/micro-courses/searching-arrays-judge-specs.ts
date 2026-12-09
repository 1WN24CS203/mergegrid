import type { ProblemJudgeSpec } from '../judge-specs';
import { SEARCHING_ARRAYS_JUDGE_SPECS_PART_1 } from './searching-arrays-judge-specs-part1';
import { SEARCHING_ARRAYS_JUDGE_SPECS_PART_2 } from './searching-arrays-judge-specs-part2';

export const SEARCHING_ARRAYS_JUDGE_SPECS: Record<string, ProblemJudgeSpec> = {
  ...SEARCHING_ARRAYS_JUDGE_SPECS_PART_1,
  ...SEARCHING_ARRAYS_JUDGE_SPECS_PART_2,
};
