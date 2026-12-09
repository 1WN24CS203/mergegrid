import { ARRAYS_JUDGE_SPECS } from './arrays-judge-specs';
import { ARRAYS_MASTERY_COURSE } from './arrays-mastery';
import type { MicroCourse } from './types';

export * from './types';
export * from './arrays-mastery';
export * from './arrays-judge-specs';

export const MICRO_COURSES: MicroCourse[] = [ARRAYS_MASTERY_COURSE];

export function getMicroCourseBySlug(slug: string): MicroCourse | undefined {
  return MICRO_COURSES.find((c) => c.slug === slug);
}

export { ARRAYS_JUDGE_SPECS };
