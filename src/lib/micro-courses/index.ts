import { ARRAYS_JUDGE_SPECS } from './arrays-judge-specs';
import { ARRAYS_MASTERY_COURSE } from './arrays-mastery';
import { SEARCHING_ARRAYS_JUDGE_SPECS } from './searching-arrays-judge-specs';
import { SEARCHING_ARRAYS_COURSE } from './searching-arrays';
import type { MicroCourse } from './types';

export * from './types';
export * from './arrays-mastery';
export * from './arrays-judge-specs';
export * from './searching-arrays';
export * from './searching-arrays-judge-specs';

export const MICRO_COURSES: MicroCourse[] = [
  ARRAYS_MASTERY_COURSE,
  SEARCHING_ARRAYS_COURSE,
];

export function getMicroCourseBySlug(slug: string): MicroCourse | undefined {
  return MICRO_COURSES.find((c) => c.slug === slug);
}

export { ARRAYS_JUDGE_SPECS, SEARCHING_ARRAYS_JUDGE_SPECS };
