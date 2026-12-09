import type { CourseProblem } from './types';

export const SEARCHING_ARRAYS_PROBLEMS_PART_1: CourseProblem[] = [
  // =========================================================================
  // TRACK 1: Linear, Jump & Exponential Search (1 - 8)
  // =========================================================================
  {
    id: 'srch-01',
    order: 1,
    slug: 'mc-srch-linear-first',
    title: 'Linear Search: First Occurrence',
    difficulty: 'Easy',
    moduleId: 'linear-jump-exponential',
    iterationTag: 'Sequential Left-to-Right Scan',
    description:
      'Given an unsorted integer array nums and an integer target, scan from index 0 and return the smallest index i where nums[i] == target, or -1 if absent.',
    examples: [
      { input: 'nums = [4,9,2,7,9,5], target = 9', output: '1' },
      { input: 'nums = [10,20,30,40], target = 25', output: '-1' },
      { input: 'nums = [7], target = 7', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i], target <= 10^6'],
  },
  {
    id: 'srch-02',
    order: 2,
    slug: 'mc-srch-all-indices',
    title: 'Find All Matching Indices',
    difficulty: 'Easy',
    moduleId: 'linear-jump-exponential',
    iterationTag: 'Full-Pass Index Collector',
    description:
      'Given an integer array nums and an integer target, return an ascending array of every 0-based index where nums[i] == target.',
    examples: [
      { input: 'nums = [2,5,2,8,2], target = 2', output: '[0,2,4]' },
      { input: 'nums = [1,3,5,7], target = 4', output: '[]' },
      { input: 'nums = [9,9,9], target = 9', output: '[0,1,2]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^5 <= nums[i], target <= 10^5'],
  },
  {
    id: 'srch-03',
    order: 3,
    slug: 'mc-srch-count-unsorted',
    title: 'Count Target Occurrences in Unsorted Array',
    difficulty: 'Easy',
    moduleId: 'linear-jump-exponential',
    iterationTag: 'Match Frequency Scan',
    description:
      'Given an unsorted integer array nums and target, return the total count of elements equal to target in O(n) time.',
    examples: [
      { input: 'nums = [5,1,5,3,5,9], target = 5', output: '3' },
      { input: 'nums = [1,2,3,4], target = 7', output: '0' },
      { input: 'nums = [0,0,0,0], target = 0', output: '4' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^6 <= nums[i], target <= 10^6'],
  },
  {
    id: 'srch-04',
    order: 4,
    slug: 'mc-srch-min-max-indices',
    title: 'Indices of Global Minimum & Maximum',
    difficulty: 'Easy',
    moduleId: 'linear-jump-exponential',
    iterationTag: 'Simultaneous Extrema Index Search',
    description:
      'Given a non-empty integer array nums, return [minIdx, maxIdx] containing the first 0-based index of the minimum element and the first 0-based index of the maximum element.',
    examples: [
      { input: 'nums = [4,1,9,2,9]', output: '[1,2]' },
      { input: 'nums = [5]', output: '[0,0]' },
      { input: 'nums = [10,3,10,3,7]', output: '[1,0]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i] <= 10^6'],
  },
  {
    id: 'srch-05',
    order: 5,
    slug: 'mc-srch-floor-ceil-unsorted',
    title: 'Floor and Ceiling in Unsorted Array',
    difficulty: 'Easy',
    moduleId: 'linear-jump-exponential',
    iterationTag: 'Closest Bracket Linear Search',
    description:
      'Given an array of non-negative integers nums and target, return [floorVal, ceilVal] where floorVal is the largest element <= target and ceilVal is the smallest element >= target (-1 if either does not exist).',
    examples: [
      { input: 'nums = [5,6,8,9,6,5,5,6], target = 7', output: '[6,8]' },
      { input: 'nums = [5,6,8,9], target = 10', output: '[9,-1]' },
      { input: 'nums = [5,6,8,9], target = 3', output: '[-1,5]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '0 <= nums[i], target <= 10^6'],
  },
  {
    id: 'srch-06',
    order: 6,
    slug: 'mc-srch-earliest-two-targets',
    title: 'Earliest Match Among Two Targets',
    difficulty: 'Easy',
    moduleId: 'linear-jump-exponential',
    iterationTag: 'Dual-Condition Early Exit Search',
    description:
      'Given nums and integers t1 and t2, return the smallest index i such that nums[i] == t1 or nums[i] == t2, or -1 if neither appears.',
    examples: [
      { input: 'nums = [7,3,9,4,2], t1 = 4, t2 = 9', output: '2' },
      { input: 'nums = [1,2,3,4], t1 = 8, t2 = 9', output: '-1' },
      { input: 'nums = [5,8,5,10], t1 = 5, t2 = 10', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i], t1, t2 <= 10^6'],
  },
  {
    id: 'srch-07',
    order: 7,
    slug: 'mc-srch-jump-search',
    title: 'Jump Search on Sorted Array',
    difficulty: 'Medium',
    moduleId: 'linear-jump-exponential',
    iterationTag: 'Sqrt(n) Block Jumping + Block Scan',
    description:
      'Given an ascending sorted array nums and integer target, implement Jump Search by stepping in blocks of size floor(sqrt(n)) and linearly scanning the matching block. Return index or -1.',
    examples: [
      { input: 'nums = [0,1,1,2,3,5,8,13,21,34,55], target = 34', output: '9' },
      { input: 'nums = [2,4,6,8,10], target = 7', output: '-1' },
      { input: 'nums = [5], target = 5', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums is sorted in non-decreasing order'],
  },
  {
    id: 'srch-08',
    order: 8,
    slug: 'mc-srch-exponential-search',
    title: 'Exponential Search (Doubling Range)',
    difficulty: 'Medium',
    moduleId: 'linear-jump-exponential',
    iterationTag: 'Power-of-2 Bound Doubling + Binary Search',
    description:
      'Given a sorted array nums and target, locate the search window by doubling index i (1, 2, 4, 8...) while nums[i] <= target, then binary search inside [i/2 .. min(i, n-1)]. Return index or -1.',
    examples: [
      { input: 'nums = [2,3,4,10,40,60,80], target = 10', output: '3' },
      { input: 'nums = [1,5,9,13,17], target = 11', output: '-1' },
      { input: 'nums = [3], target = 3', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums is sorted in ascending order'],
  },

  // =========================================================================
  // TRACK 2: Binary Search & Lower/Upper Bounds (9 - 16)
  // =========================================================================
  {
    id: 'srch-09',
    order: 9,
    slug: 'mc-srch-lower-bound',
    title: 'Lower Bound Index (First >= Target)',
    difficulty: 'Easy',
    moduleId: 'binary-search-bounds',
    iterationTag: 'Half-Open [0, n) Lower Bound',
    description:
      'Given a sorted array nums and integer target, return the smallest index i such that nums[i] >= target. If all elements are strictly smaller than target, return nums.length.',
    examples: [
      { input: 'nums = [1,2,2,2,5,8], target = 2', output: '1' },
      { input: 'nums = [1,3,5,7], target = 4', output: '2' },
      { input: 'nums = [1,3,5,7], target = 10', output: '4' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums is sorted in non-decreasing order'],
  },
  {
    id: 'srch-10',
    order: 10,
    slug: 'mc-srch-upper-bound',
    title: 'Upper Bound Index (First > Target)',
    difficulty: 'Easy',
    moduleId: 'binary-search-bounds',
    iterationTag: 'Half-Open [0, n) Upper Bound',
    description:
      'Given a sorted array nums and integer target, return the smallest index i such that nums[i] > target, or nums.length if no such element exists.',
    examples: [
      { input: 'nums = [1,2,2,2,5,8], target = 2', output: '4' },
      { input: 'nums = [1,3,5,7], target = 4', output: '2' },
      { input: 'nums = [1,3,5,7], target = 7', output: '4' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums is sorted in non-decreasing order'],
  },
  {
    id: 'srch-11',
    order: 11,
    slug: 'mc-srch-search-insert',
    title: 'Search Insert Position',
    difficulty: 'Easy',
    moduleId: 'binary-search-bounds',
    iterationTag: 'Distinct Sorted Insertion Search',
    description:
      'Given a sorted array of distinct integers nums and target, return the index if target is found, or the index where it would be inserted in sorted order in O(log n) time.',
    examples: [
      { input: 'nums = [1,3,5,6], target = 5', output: '2' },
      { input: 'nums = [1,3,5,6], target = 2', output: '1' },
      { input: 'nums = [1,3,5,6], target = 7', output: '4' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'All integers in nums are distinct and sorted'],
  },
  {
    id: 'srch-12',
    order: 12,
    slug: 'mc-srch-count-sorted',
    title: 'Count Occurrences in Sorted Array',
    difficulty: 'Easy',
    moduleId: 'binary-search-bounds',
    iterationTag: 'UpperBound - LowerBound Difference',
    description:
      'Given a sorted array nums and integer target, compute how many times target occurs in nums in O(log n) time.',
    examples: [
      { input: 'nums = [1,1,2,2,2,2,3], target = 2', output: '4' },
      { input: 'nums = [1,1,2,2,2,2,3], target = 4', output: '0' },
      { input: 'nums = [5,5,5], target = 5', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums is sorted in non-decreasing order'],
  },
  {
    id: 'srch-13',
    order: 13,
    slug: 'mc-srch-floor-sorted',
    title: 'Floor Value in Sorted Array',
    difficulty: 'Easy',
    moduleId: 'binary-search-bounds',
    iterationTag: 'Candidate-Tracking Rightward Binary Search',
    description:
      'Given a sorted array of non-negative integers nums and target, return the largest element in nums less than or equal to target, or -1 if every element exceeds target.',
    examples: [
      { input: 'nums = [1,2,8,10,11,12,19], target = 5', output: '2' },
      { input: 'nums = [1,2,8,10,11,12,19], target = 0', output: '-1' },
      { input: 'nums = [1,2,8,10], target = 8', output: '8' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= nums[i], target <= 10^9'],
  },
  {
    id: 'srch-14',
    order: 14,
    slug: 'mc-srch-ceil-sorted',
    title: 'Ceiling Value in Sorted Array',
    difficulty: 'Easy',
    moduleId: 'binary-search-bounds',
    iterationTag: 'Candidate-Tracking Leftward Binary Search',
    description:
      'Given a sorted array of non-negative integers nums and target, return the smallest element in nums greater than or equal to target, or -1 if every element is smaller than target.',
    examples: [
      { input: 'nums = [1,2,8,10,10,12,19], target = 5', output: '8' },
      { input: 'nums = [1,2,8,10,10,12,19], target = 20', output: '-1' },
      { input: 'nums = [1,2,8,10], target = 8', output: '8' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= nums[i], target <= 10^9'],
  },
  {
    id: 'srch-15',
    order: 15,
    slug: 'mc-srch-smallest-missing-sorted',
    title: 'Smallest Missing Non-Negative Integer',
    difficulty: 'Medium',
    moduleId: 'binary-search-bounds',
    iterationTag: 'Value vs Index Parity Binary Search (nums[i] == i)',
    description:
      'Given a strictly increasing sorted array nums of non-negative integers, find the smallest missing non-negative integer (>= 0) in O(log n) time.',
    examples: [
      { input: 'nums = [0,1,2,6,9]', output: '3' },
      { input: 'nums = [4,5,10,11]', output: '0' },
      { input: 'nums = [0,1,2,3,4]', output: '5' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= nums[0] < nums[1] < ...'],
  },
  {
    id: 'srch-16',
    order: 16,
    slug: 'mc-srch-interpolation-search',
    title: 'Interpolation Search in Sorted Array',
    difficulty: 'Medium',
    moduleId: 'binary-search-bounds',
    iterationTag: 'Value-Proportional Probe Index',
    description:
      'Given a sorted array of distinct integers nums and target, search for target using proportional probe estimation (or fall back safely when equal endpoints) and return its index or -1.',
    examples: [
      { input: 'nums = [10,20,30,40,50,60,70,80], target = 60', output: '5' },
      { input: 'nums = [10,20,30,40,50], target = 35', output: '-1' },
      { input: 'nums = [15], target = 15', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'All values are strictly increasing'],
  },

  // =========================================================================
  // TRACK 3: Duplicates, Fixed Points & Bitonic / Peak Search (17 - 24)
  // =========================================================================
  {
    id: 'srch-17',
    order: 17,
    slug: 'mc-srch-single-non-dup',
    title: 'Single Element in a Sorted Array',
    difficulty: 'Medium',
    moduleId: 'bitonic-peak-parity',
    iterationTag: 'Even-Index Pair Alignment Binary Search',
    description:
      'Given a sorted array nums where every element appears exactly twice except one element appearing once, find that single element in O(log n) time and O(1) space.',
    examples: [
      { input: 'nums = [1,1,2,3,3,4,4,8,8]', output: '2' },
      { input: 'nums = [3,3,7,7,10,11,11]', output: '10' },
      { input: 'nums = [5]', output: '5' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums.length is odd'],
  },
  {
    id: 'srch-18',
    order: 18,
    slug: 'mc-srch-quarter-majority',
    title: 'Element Appearing More Than 25% in Sorted Array',
    difficulty: 'Easy',
    moduleId: 'bitonic-peak-parity',
    iterationTag: 'Quartile Candidate Probe + Bound Count',
    description:
      'Given a non-decreasing array nums where exactly one integer occurs strictly more than 25% (n/4) of the time, find and return that integer.',
    examples: [
      { input: 'nums = [1,2,2,6,6,6,6,7,10]', output: '6' },
      { input: 'nums = [1,1]', output: '1' },
      { input: 'nums = [5]', output: '5' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'Exactly one element satisfies count > n / 4'],
  },
  {
    id: 'srch-19',
    order: 19,
    slug: 'mc-srch-fixed-point',
    title: 'Smallest Fixed Point (nums[i] == i)',
    difficulty: 'Easy',
    moduleId: 'bitonic-peak-parity',
    iterationTag: 'Monotonic Difference Binary Search (nums[m] - m)',
    description:
      'Given a strictly increasing array of distinct integers nums, return the smallest index i that satisfies nums[i] == i, or -1 if no fixed point exists.',
    examples: [
      { input: 'nums = [-10,-5,0,3,7]', output: '3' },
      { input: 'nums = [0,2,5,8,17]', output: '0' },
      { input: 'nums = [-10,-5,3,4,7,9]', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'nums is strictly increasing'],
  },
  {
    id: 'srch-20',
    order: 20,
    slug: 'mc-srch-unique-peak',
    title: 'Find Peak Element Index',
    difficulty: 'Medium',
    moduleId: 'bitonic-peak-parity',
    iterationTag: 'Slope-Ascent Binary Search',
    description:
      'Given an array nums containing a unique strict peak element (greater than its neighbors, with boundaries treated as -infinity), return the index of the peak in O(log n) time.',
    examples: [
      { input: 'nums = [1,2,3,1]', output: '2' },
      { input: 'nums = [1,3,20,4,1]', output: '2' },
      { input: 'nums = [10,5,2]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'Each test case has a unique local peak'],
  },
  {
    id: 'srch-21',
    order: 21,
    slug: 'mc-srch-bitonic-target',
    title: 'Search in Bitonic Array',
    difficulty: 'Medium',
    moduleId: 'bitonic-peak-parity',
    iterationTag: 'Peak Split + Bidirectional Binary Search',
    description:
      'A bitonic array strictly increases up to a peak and then strictly decreases. Given bitonic array nums and integer target, return target’s index or -1 in O(log n) time.',
    examples: [
      { input: 'nums = [1,3,8,12,4,2], target = 4', output: '4' },
      { input: 'nums = [1,3,8,12,4,2], target = 12', output: '3' },
      { input: 'nums = [1,3,8,12,4,2], target = 5', output: '-1' },
    ],
    constraints: ['3 <= nums.length <= 10^5', 'All elements are distinct'],
  },
  {
    id: 'srch-22',
    order: 22,
    slug: 'mc-srch-first-one-binary',
    title: 'First 1 in Sorted Binary Array',
    difficulty: 'Easy',
    moduleId: 'bitonic-peak-parity',
    iterationTag: 'Transition Boundary Binary Search',
    description:
      'Given a sorted binary array nums of 0s followed by 1s, return the index of the first 1, or -1 if no 1 exists.',
    examples: [
      { input: 'nums = [0,0,0,1,1,1]', output: '3' },
      { input: 'nums = [1,1,1,1]', output: '0' },
      { input: 'nums = [0,0,0]', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums[i] is 0 or 1 and non-decreasing'],
  },
  {
    id: 'srch-23',
    order: 23,
    slug: 'mc-srch-sorted-majority-check',
    title: 'Check Majority Element in Sorted Array',
    difficulty: 'Easy',
    moduleId: 'bitonic-peak-parity',
    iterationTag: 'First-Occurrence + n/2 Offset Verification',
    description:
      'Given an array nums sorted in non-decreasing order and an integer target, return true if target appears strictly more than n / 2 times in nums.',
    examples: [
      { input: 'nums = [2,4,5,5,5,5,5,6,6], target = 5', output: 'true' },
      { input: 'nums = [10,100,101,101], target = 101', output: 'false' },
      { input: 'nums = [1,1,2], target = 1', output: 'true' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'nums is sorted non-decreasing'],
  },
  {
    id: 'srch-24',
    order: 24,
    slug: 'mc-srch-ternary-unimodal-max',
    title: 'Ternary Search Maximum in Unimodal Array',
    difficulty: 'Medium',
    moduleId: 'bitonic-peak-parity',
    iterationTag: '1/3 vs 2/3 Trisection Binary Search',
    description:
      'Given a unimodal integer array nums (strictly increasing to a maximum value, then strictly decreasing), find and return the maximum element using ternary or slope search.',
    examples: [
      { input: 'nums = [1,4,8,12,9,5,2]', output: '12' },
      { input: 'nums = [-10,-3,-1,-4,-9]', output: '-1' },
      { input: 'nums = [100]', output: '100' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums is unimodal'],
  },

  // =========================================================================
  // TRACK 4: Rotated, Nearly-Sorted & Circular Array Search (25 - 32)
  // =========================================================================
  {
    id: 'srch-25',
    order: 25,
    slug: 'mc-srch-rotation-count',
    title: 'Rotation Count of Sorted Array',
    difficulty: 'Easy',
    moduleId: 'rotated-circular-search',
    iterationTag: 'Pivot Minimum Index Search',
    description:
      'An ascending array of distinct integers was right-rotated k times (0 <= k < n). Find k (the 0-based index of the minimum element) in O(log n) time.',
    examples: [
      { input: 'nums = [15,18,2,3,6,12]', output: '2' },
      { input: 'nums = [7,9,11,12,5]', output: '4' },
      { input: 'nums = [1,2,3,4,5]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'All elements are distinct'],
  },
  {
    id: 'srch-26',
    order: 26,
    slug: 'mc-srch-rotated-with-dups',
    title: 'Search in Rotated Sorted Array II (Duplicates)',
    difficulty: 'Medium',
    moduleId: 'rotated-circular-search',
    iterationTag: 'Equal-Endpoint Shrink + Sorted-Half Check',
    description:
      'Given a non-decreasing array nums (duplicates allowed) rotated at an unknown pivot, return true if target is present in nums, otherwise false.',
    examples: [
      { input: 'nums = [2,5,6,0,0,1,2], target = 0', output: 'true' },
      { input: 'nums = [2,5,6,0,0,1,2], target = 3', output: 'false' },
      { input: 'nums = [1,0,1,1,1], target = 0', output: 'true' },
    ],
    constraints: ['1 <= nums.length <= 5000', '-10^4 <= nums[i], target <= 10^4'],
  },
  {
    id: 'srch-27',
    order: 27,
    slug: 'mc-srch-min-rotated-dups',
    title: 'Find Minimum in Rotated Sorted Array II',
    difficulty: 'Hard',
    moduleId: 'rotated-circular-search',
    iterationTag: 'Ambiguous Pivot Reduction (high--)',
    description:
      'Suppose a non-decreasing array that may contain duplicates is rotated at some pivot. Return the minimum element of this array.',
    examples: [
      { input: 'nums = [1,3,5]', output: '1' },
      { input: 'nums = [2,2,2,0,1]', output: '0' },
      { input: 'nums = [3,3,1,3]', output: '1' },
    ],
    constraints: ['1 <= nums.length <= 5000', '-5000 <= nums[i] <= 5000'],
  },
  {
    id: 'srch-28',
    order: 28,
    slug: 'mc-srch-max-rotated',
    title: 'Maximum Element in Rotated Sorted Array',
    difficulty: 'Medium',
    moduleId: 'rotated-circular-search',
    iterationTag: 'Pre-Pivot Wraparound Binary Search',
    description:
      'Given a distinct ascending array rotated an unknown number of times, find and return its maximum element in O(log n) time.',
    examples: [
      { input: 'nums = [4,5,6,7,0,1,2]', output: '7' },
      { input: 'nums = [3,4,5,1,2]', output: '5' },
      { input: 'nums = [1,2,3,4]', output: '4' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'All values are distinct'],
  },
  {
    id: 'srch-29',
    order: 29,
    slug: 'mc-srch-nearly-sorted',
    title: 'Search in Almost Sorted Array',
    difficulty: 'Medium',
    moduleId: 'rotated-circular-search',
    iterationTag: '3-Cell Mid Window Binary Search (m-1, m, m+1)',
    description:
      'Given an array nums where an element that belongs at index i in sorted order may lie at index i - 1, i, or i + 1, return target’s index or -1 in O(log n) time.',
    examples: [
      { input: 'nums = [10,3,40,20,50,80,70], target = 40', output: '2' },
      { input: 'nums = [10,3,40,20,50,80,70], target = 90', output: '-1' },
      { input: 'nums = [3,2,10,4,40], target = 4', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'Every element is at most 1 slot from sorted position'],
  },
  {
    id: 'srch-30',
    order: 30,
    slug: 'mc-srch-closest-value',
    title: 'Closest Value in Sorted Array',
    difficulty: 'Easy',
    moduleId: 'rotated-circular-search',
    iterationTag: 'Insertion Neighbor Distance Comparison',
    description:
      'Given a sorted integer array nums and target, return the element in nums whose absolute difference with target is minimum. In case of a tie, return the smaller value.',
    examples: [
      { input: 'nums = [1,2,4,5,6,6,8,9], target = 11', output: '9' },
      { input: 'nums = [2,5,6,7,8,8,9], target = 4', output: '5' },
      { input: 'nums = [1,3,5,7], target = 4', output: '3', explanation: '|3 - 4| == |5 - 4| == 1; smaller value 3 wins.' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums is sorted in non-decreasing order'],
  },
  {
    id: 'srch-31',
    order: 31,
    slug: 'mc-srch-pair-sum-rotated',
    title: 'Pair Sum in Rotated Sorted Array',
    difficulty: 'Medium',
    moduleId: 'rotated-circular-search',
    iterationTag: 'Pivot Search + Modular Two-Pointer Meet',
    description:
      'Given a distinct sorted array rotated at an unknown pivot and an integer target, return true if there exist two distinct indices i != j such that nums[i] + nums[j] == target.',
    examples: [
      { input: 'nums = [11,15,6,8,9,10], target = 16', output: 'true' },
      { input: 'nums = [11,15,26,38,9,10], target = 35', output: 'true' },
      { input: 'nums = [11,15,26,38,9,10], target = 45', output: 'false' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'All values are distinct'],
  },
  {
    id: 'srch-32',
    order: 32,
    slug: 'mc-srch-kth-missing-positive',
    title: 'Kth Missing Positive Number',
    difficulty: 'Medium',
    moduleId: 'rotated-circular-search',
    iterationTag: 'Missing-Count Formula Binary Search (arr[m] - (m+1))',
    description:
      'Given a strictly increasing array arr of positive integers and an integer k, return the kth positive integer missing from this array in O(log n) time.',
    examples: [
      { input: 'arr = [2,3,4,7,11], k = 5', output: '9', explanation: 'Missing positives: 1,5,6,8,9...' },
      { input: 'arr = [1,2,3,4], k = 2', output: '6' },
      { input: 'arr = [5,6,7], k = 3', output: '3' },
    ],
    constraints: ['1 <= arr.length <= 1000', '1 <= arr[i] <= 1000', '1 <= k <= 1000'],
  },
];
