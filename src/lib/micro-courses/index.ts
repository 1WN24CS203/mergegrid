import { ARRAYS_JUDGE_SPECS } from './arrays-judge-specs';
import { ARRAYS_MASTERY_COURSE } from './arrays-mastery';
import {
  CHALLENGE_1_LINEAR_COURSE,
  CHALLENGE_2_STACK_QUEUE_COURSE,
  CHALLENGE_3_LINEAR_GAUNTLET_COURSE,
  CHALLENGE_4_FINAL_BOSS_COURSE,
} from './challenges-catalog';
import { BMSCE_CP_JUDGE_SPECS } from './bmsce-cp-judge-specs';
import { BMSCE_CP_COURSES } from './bmsce-cp-mastery';
import { CHALLENGES_JUDGE_SPECS } from './challenges-judge-specs';
import { COMPETITIVE_CODING_JUDGE_SPECS } from './competitive-coding-judge-specs';
import { CP_CONTEST_COURSES } from './competitive-coding-mastery';
import { GATE_2027_JUDGE_SPECS } from './gate-cse-2027-judge-specs';
import {
  GATE_CSE_2027_COURSE,
  GATE_CSE_2027_EXAM_ISO,
  GATE_CSE_2027_START_ISO,
} from './gate-cse-2027-mastery';
import {
  GATE_ALGORITHMS_COURSE,
  GATE_APTITUDE_MATH_COURSE,
  GATE_CDS_COURSE,
  GATE_DL_COA_COURSE,
} from './gate-subjects-1';
import { GATE_SUBJECTS_1_SPECS } from './gate-subjects-1-specs';
import {
  GATE_CN_COURSE,
  GATE_COMPILER_COURSE,
  GATE_DBMS_COURSE,
  GATE_DISCRETE_MATH_COURSE,
  GATE_OS_COURSE,
  GATE_TOC_COURSE,
} from './gate-subjects-2';
import { GATE_SUBJECTS_2_SPECS } from './gate-subjects-2-specs';
import { GRAPHS_JUDGE_SPECS } from './graphs-judge-specs';
import { GRAPHS_MASTERY_COURSE } from './graphs-mastery';
import { HASHMAP_JUDGE_SPECS } from './hashmap-judge-specs';
import { HASHMAP_MASTERY_COURSE } from './hashmap-mastery';
import { HEAP_TRIE_JUDGE_SPECS } from './heap-trie-judge-specs';
import { HEAP_TRIE_COURSE } from './heap-trie-mastery';
import { JAVA_COLLECTIONS_JUDGE_SPECS } from './java-collections-judge-specs';
import { JAVA_COLLECTIONS_COURSE } from './java-collections-mastery';
import { LINKED_LIST_JUDGE_SPECS } from './linked-list-judge-specs';
import { LINKED_LIST_MASTERY_COURSE } from './linked-list-mastery';
import { QUEUE_JUDGE_SPECS } from './queue-judge-specs';
import { QUEUE_MASTERY_COURSE } from './queue-mastery';
import { SEARCHING_ARRAYS_COURSE } from './searching-arrays';
import { SEARCHING_ARRAYS_JUDGE_SPECS } from './searching-arrays-judge-specs';
import { STACK_JUDGE_SPECS } from './stack-judge-specs';
import { STACK_MASTERY_COURSE } from './stack-mastery';
import { STRINGS_JUDGE_SPECS } from './strings-judge-specs';
import { STRINGS_MASTERY_COURSE } from './strings-mastery';
import { TREES_JUDGE_SPECS } from './trees-judge-specs';
import { TREES_MASTERY_COURSE } from './trees-mastery';
import type { MicroCourse } from './types';

export * from './types';
export * from './arrays-mastery';
export * from './arrays-judge-specs';
export * from './searching-arrays';
export * from './searching-arrays-judge-specs';
export * from './strings-mastery';
export * from './strings-judge-specs';
export * from './hashmap-mastery';
export * from './hashmap-judge-specs';
export * from './java-collections-mastery';
export * from './java-collections-judge-specs';
export * from './stack-mastery';
export * from './stack-judge-specs';
export * from './queue-mastery';
export * from './queue-judge-specs';
export * from './linked-list-mastery';
export * from './linked-list-judge-specs';
export * from './trees-mastery';
export * from './trees-judge-specs';
export * from './heap-trie-mastery';
export * from './heap-trie-judge-specs';
export * from './graphs-mastery';
export * from './graphs-judge-specs';
export * from './bmsce-cp-mastery';
export * from './bmsce-cp-judge-specs';
export * from './challenges-catalog';
export * from './challenges-judge-specs';
export * from './competitive-coding-mastery';
export * from './competitive-coding-judge-specs';
export * from './gate-cse-2027-mastery';
export * from './gate-cse-2027-judge-specs';
export * from './gate-subjects-1';
export * from './gate-subjects-1-specs';
export * from './gate-subjects-2';
export * from './gate-subjects-2-specs';
export * from './gate-cbt-exams';
export * from './gate-mcq';

function withDsaDataStructuresMeta(course: MicroCourse): MicroCourse {
  return {
    ...course,
    programId: 'dsa-root-to-high',
    subCourseId: 'data-structures',
    subCourseTitle: 'Data Structures',
  };
}

export const DSA_DATA_STRUCTURES_COURSES: MicroCourse[] = [
  ARRAYS_MASTERY_COURSE,
  SEARCHING_ARRAYS_COURSE,
  STRINGS_MASTERY_COURSE,
  CHALLENGE_1_LINEAR_COURSE,
  HASHMAP_MASTERY_COURSE,
  JAVA_COLLECTIONS_COURSE,
  STACK_MASTERY_COURSE,
  QUEUE_MASTERY_COURSE,
  CHALLENGE_2_STACK_QUEUE_COURSE,
  LINKED_LIST_MASTERY_COURSE,
  CHALLENGE_3_LINEAR_GAUNTLET_COURSE,
  TREES_MASTERY_COURSE,
  HEAP_TRIE_COURSE,
  GRAPHS_MASTERY_COURSE,
  CHALLENGE_4_FINAL_BOSS_COURSE,
].map(withDsaDataStructuresMeta);

export const GATE_2027_COURSES: MicroCourse[] = [
  GATE_APTITUDE_MATH_COURSE,
  GATE_DL_COA_COURSE,
  GATE_CDS_COURSE,
  GATE_ALGORITHMS_COURSE,
  GATE_DISCRETE_MATH_COURSE,
  GATE_TOC_COURSE,
  GATE_COMPILER_COURSE,
  GATE_OS_COURSE,
  GATE_DBMS_COURSE,
  GATE_CN_COURSE,
];

/**
 * Full Competitive Coding curriculum arranged chronologically:
 * 1) BMSCE 23BS4AECPP Part A (Sessions 1–5: C Core, Structs & Linked Lists)
 * 2) BMSCE 23BS4AECPP Part B (Sessions 6–12: C++ OOP, STL & Linear DS)
 * 3) BMSCE 23CS5AECCO Contest Track (Number Theory, Greedy/BS, DP, Graphs/DSU)
 */
export const COMPETITIVE_CODING_COURSES: MicroCourse[] = [
  ...BMSCE_CP_COURSES,
  ...CP_CONTEST_COURSES,
];

export const MICRO_COURSES: MicroCourse[] = [
  ...DSA_DATA_STRUCTURES_COURSES,
  ...COMPETITIVE_CODING_COURSES,
  ...GATE_2027_COURSES,
];

export function getMicroCourseBySlug(slug: string): MicroCourse | undefined {
  return MICRO_COURSES.find((c) => c.slug === slug);
}

export {
  ARRAYS_JUDGE_SPECS,
  SEARCHING_ARRAYS_JUDGE_SPECS,
  STRINGS_JUDGE_SPECS,
  HASHMAP_JUDGE_SPECS,
  JAVA_COLLECTIONS_JUDGE_SPECS,
  STACK_JUDGE_SPECS,
  QUEUE_JUDGE_SPECS,
  LINKED_LIST_JUDGE_SPECS,
  TREES_JUDGE_SPECS,
  HEAP_TRIE_JUDGE_SPECS,
  GRAPHS_JUDGE_SPECS,
  CHALLENGES_JUDGE_SPECS,
  BMSCE_CP_JUDGE_SPECS,
  COMPETITIVE_CODING_JUDGE_SPECS,
  GATE_2027_JUDGE_SPECS,
  GATE_SUBJECTS_1_SPECS,
  GATE_SUBJECTS_2_SPECS,
  GATE_CSE_2027_COURSE,
  GATE_CSE_2027_EXAM_ISO,
  GATE_CSE_2027_START_ISO,
};
