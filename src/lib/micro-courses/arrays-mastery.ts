import { ARRAYS_PROBLEMS_PART_1 } from './arrays-mastery-part1';
import { ARRAYS_PROBLEMS_PART_2 } from './arrays-mastery-part2';
import type { CourseModule, MicroCourse } from './types';

export const ARRAYS_MODULES: CourseModule[] = [
  {
    id: 'linear-scans',
    order: 1,
    title: 'Forward & Reverse Linear Scans',
    iterationFocus: 'Single-pass forward (0 -> n-1), adjacent pairs (i, i-1), dual-state tracking & reverse scan (n-1 -> 0)',
    problemCount: 8,
  },
  {
    id: 'index-shift-mutation',
    order: 2,
    title: 'Index Shifts, Rotations & Rearrangement',
    iterationFocus: 'Mirror swaps, circular modular index shifts, suffix-to-prefix sweeps & in-place compaction loops',
    problemCount: 8,
  },
  {
    id: 'frequency-cyclic-index',
    order: 3,
    title: 'XOR, Voting & Cyclic Index Traversal',
    iterationFocus: 'XOR cancellation, Boyer-Moore cancellation, negative sign marking & cyclic element placement (nums[i] -> i-1)',
    problemCount: 8,
  },
  {
    id: 'two-pointers',
    order: 4,
    title: 'Two Pointers (Same & Opposite Ends)',
    iterationFocus: 'Slow/fast read-write pointers, left/right inward squeeze & three-way Dutch National Flag partition',
    problemCount: 8,
  },
  {
    id: 'sliding-window',
    order: 5,
    title: 'Fixed, Variable & Circular Sliding Windows',
    iterationFocus: 'Fixed-width k window shifts, expand/shrink variable windows & modular circular wraparound windows',
    problemCount: 8,
  },
  {
    id: 'prefix-kadane-diff',
    order: 6,
    title: "Prefix Sums, Kadane's & Difference Arrays",
    iterationFocus: 'Cumulative prefix/suffix scans, local-vs-global subarray carry, remainder counting & O(1) range difference sweeps',
    problemCount: 8,
  },
  {
    id: 'monotonic-binary-search',
    order: 7,
    title: 'Binary Search & Monotonic Array Sweeps',
    iterationFocus: 'Halving intervals [low..high], rotated pivot bounds, search-space predicates & decreasing-stack sweeps',
    problemCount: 8,
  },
  {
    id: 'nested-matrix-intervals',
    order: 8,
    title: '2D Matrix Walks, Intervals & Divide-Conquer',
    iterationFocus: 'Coupled diagonals, 4-boundary spiral loops, staircase matrix search, sorted sweeps, merge inversions & monotonic histograms',
    problemCount: 8,
  },
];

export const ARRAYS_MASTERY_PROBLEMS = [
  ...ARRAYS_PROBLEMS_PART_1,
  ...ARRAYS_PROBLEMS_PART_2,
];

export const ARRAYS_MASTERY_COURSE: MicroCourse = {
  id: 'course-arrays-mastery',
  slug: 'arrays-mastery',
  title: 'Arrays Mastery: Root to Advanced',
  subtitle: 'Purely arrays — 64 hands-on programming problems teaching every array iteration pattern with zero theory filler.',
  totalProblems: ARRAYS_MASTERY_PROBLEMS.length,
  modules: ARRAYS_MODULES,
  problems: ARRAYS_MASTERY_PROBLEMS,
};
