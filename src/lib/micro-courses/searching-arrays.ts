import { SEARCHING_ARRAYS_PROBLEMS_PART_1 } from './searching-arrays-part1';
import { SEARCHING_ARRAYS_PROBLEMS_PART_2 } from './searching-arrays-part2';
import type { CourseModule, MicroCourse } from './types';

export const SEARCHING_ARRAYS_MODULES: CourseModule[] = [
  {
    id: 'linear-jump-exponential',
    order: 1,
    title: 'Linear, Jump & Exponential Search',
    iterationFocus: 'Sequential search, multi-index scanning, floor/ceil scans, sqrt(n) jump blocks & 2^k doubling ranges',
    problemCount: 8,
  },
  {
    id: 'binary-search-bounds',
    order: 2,
    title: 'Binary Search & Lower/Upper Bounds',
    iterationFocus: 'Half-open bounds [0, n), insert positions, frequency delta counts, floor/ceil & interpolation probing',
    problemCount: 8,
  },
  {
    id: 'bitonic-peak-parity',
    order: 3,
    title: 'Duplicates, Fixed Points & Bitonic/Peak Search',
    iterationFocus: 'Even-pair parity halving, fixed-point subtraction, peak gradient slopes, bitonic split & ternary search',
    problemCount: 8,
  },
  {
    id: 'rotated-circular-search',
    order: 4,
    title: 'Rotated, Nearly-Sorted & Circular Search',
    iterationFocus: 'Pivot detection, equal-endpoint shrinking, 3-slot almost-sorted windows & modular pair searching',
    problemCount: 8,
  },
  {
    id: 'answer-space-binary-search-1',
    order: 5,
    title: 'Search Space & Capacity Binary Search I',
    iterationFocus: 'Monotonic feasibility predicates over shipping limits, subarray splits, trip rates & distance thresholds',
    problemCount: 8,
  },
  {
    id: 'answer-space-binary-search-2',
    order: 6,
    title: 'Optimization, Distance & Partition Search II',
    iterationFocus: 'Maximize-minimum spacing, sawblade cut bounds, quadratic repair time & citation suffix predicates',
    problemCount: 8,
  },
  {
    id: 'multi-array-order-search',
    order: 7,
    title: 'Multi-Array & Order-Statistic Searching',
    iterationFocus: 'Sliding-window k-closest bounds, k-th order cuts across two arrays, AP/shifted missing search & pair counting',
    problemCount: 8,
  },
  {
    id: 'matrix-2d-search',
    order: 8,
    title: '2D Matrix & Value-Space Searching',
    iterationFocus: 'Flattened 1D mapping, saddleback elimination, row binary search & value-space nested counting',
    problemCount: 8,
  },
];

export const SEARCHING_ARRAYS_PROBLEMS = [
  ...SEARCHING_ARRAYS_PROBLEMS_PART_1,
  ...SEARCHING_ARRAYS_PROBLEMS_PART_2,
];

export const SEARCHING_ARRAYS_COURSE: MicroCourse = {
  id: 'course-searching-arrays',
  slug: 'searching-arrays',
  title: 'Searching Algorithms in Arrays',
  subtitle: 'Zero theory concepts — 64 hands-on problems from linear & jump search to bitonic, rotated, answer-space & 2D matrix binary search.',
  totalProblems: SEARCHING_ARRAYS_PROBLEMS.length,
  modules: SEARCHING_ARRAYS_MODULES,
  problems: SEARCHING_ARRAYS_PROBLEMS,
};
