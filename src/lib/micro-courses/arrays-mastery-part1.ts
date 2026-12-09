import type { CourseProblem } from './types';

export const ARRAYS_PROBLEMS_PART_1: CourseProblem[] = [
  // =========================================================================
  // MODULE 1: Forward & Reverse Linear Scans (1 - 8)
  // =========================================================================
  {
    id: 'arr-01',
    order: 1,
    slug: 'mc-arr-sum-elements',
    title: 'Sum of Array Elements',
    difficulty: 'Easy',
    moduleId: 'linear-scans',
    iterationTag: 'Forward Accumulator Scan',
    description:
      'Given an integer array nums, return the sum of all elements by iterating once from index 0 to nums.length - 1.',
    examples: [
      { input: 'nums = [1,2,3,4,5]', output: '15' },
      { input: 'nums = [-3,10,-2,5]', output: '10' },
      { input: 'nums = [42]', output: '42' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^5 <= nums[i] <= 10^5'],
  },
  {
    id: 'arr-02',
    order: 2,
    slug: 'mc-arr-max-element',
    title: 'Maximum Element in Array',
    difficulty: 'Easy',
    moduleId: 'linear-scans',
    iterationTag: 'Running Extrema Scan',
    description:
      'Given a non-empty integer array nums (which may contain all negative values), return the maximum element using a single forward traversal.',
    examples: [
      { input: 'nums = [3,1,9,4,2]', output: '9' },
      { input: 'nums = [-12,-3,-7,-25]', output: '-3' },
      { input: 'nums = [5]', output: '5' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9'],
  },
  {
    id: 'arr-03',
    order: 3,
    slug: 'mc-arr-count-positive',
    title: 'Count Strictly Positive Elements',
    difficulty: 'Easy',
    moduleId: 'linear-scans',
    iterationTag: 'Conditional Counter Scan',
    description:
      'Given an integer array nums, return how many elements are strictly greater than 0 (zero is not counted).',
    examples: [
      { input: 'nums = [-2,0,5,3,-1,8]', output: '3' },
      { input: 'nums = [0,-5,-10]', output: '0' },
      { input: 'nums = [1,2,3]', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i] <= 10^6'],
  },
  {
    id: 'arr-04',
    order: 4,
    slug: 'mc-arr-is-sorted',
    title: 'Check Non-Decreasing Order',
    difficulty: 'Easy',
    moduleId: 'linear-scans',
    iterationTag: 'Adjacent Pair Scan (i, i-1)',
    description:
      'Given an integer array nums, return true if nums[i] >= nums[i - 1] for every adjacent pair in the array, otherwise return false.',
    examples: [
      { input: 'nums = [1,2,2,5,9]', output: 'true' },
      { input: 'nums = [1,4,3,5]', output: 'false' },
      { input: 'nums = [10]', output: 'true' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i] <= 10^6'],
  },
  {
    id: 'arr-05',
    order: 5,
    slug: 'mc-arr-second-largest',
    title: 'Second Largest Distinct Element',
    difficulty: 'Easy',
    moduleId: 'linear-scans',
    iterationTag: 'Dual-State Forward Scan',
    description:
      'Given an integer array nums, find the second largest strictly distinct value in a single pass. If all elements are equal or fewer than two distinct values exist, return -1.',
    examples: [
      { input: 'nums = [12,35,1,10,34,1]', output: '34' },
      { input: 'nums = [10,10,10]', output: '-1' },
      { input: 'nums = [-5,-2,-8,-1]', output: '-2' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9'],
  },
  {
    id: 'arr-06',
    order: 6,
    slug: 'mc-arr-last-occurrence',
    title: 'Last Index of Target',
    difficulty: 'Easy',
    moduleId: 'linear-scans',
    iterationTag: 'Reverse Index Scan (n-1 -> 0)',
    description:
      'Given an integer array nums and an integer target, traverse from right to left to return the largest index i where nums[i] == target, or -1 if target is absent.',
    examples: [
      { input: 'nums = [4,2,7,2,9,2,1], target = 2', output: '5' },
      { input: 'nums = [1,3,5,7], target = 4', output: '-1' },
      { input: 'nums = [8], target = 8', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i], target <= 10^6'],
  },
  {
    id: 'arr-07',
    order: 7,
    slug: 'mc-arr-max-min-diff',
    title: 'Array Value Span (Max - Min)',
    difficulty: 'Easy',
    moduleId: 'linear-scans',
    iterationTag: 'Single-Pass Min/Max Tracking',
    description:
      'Given a non-empty integer array nums, compute max(nums) - min(nums) in a single linear scan without sorting.',
    examples: [
      { input: 'nums = [4,9,1,7,3]', output: '8' },
      { input: 'nums = [-10,-2,-5,-1]', output: '9' },
      { input: 'nums = [6]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^5 <= nums[i] <= 10^5'],
  },
  {
    id: 'arr-08',
    order: 8,
    slug: 'mc-arr-greater-than-prev-avg',
    title: 'Count Elements Greater Than Prefix Average',
    difficulty: 'Medium',
    moduleId: 'linear-scans',
    iterationTag: 'Running Sum Comparison Scan',
    description:
      'Given an integer array nums, count how many indices i >= 1 satisfy nums[i] > average(nums[0..i-1]). Avoid floating-point inaccuracy by checking nums[i] * i > prefixSum.',
    examples: [
      { input: 'nums = [100,200,150,300]', output: '2', explanation: 'Index 1 (200 > 100) and index 3 (300 > 150) qualify.' },
      { input: 'nums = [10,5,3,1]', output: '0' },
      { input: 'nums = [1,2,4,8]', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^5 <= nums[i] <= 10^5'],
  },

  // =========================================================================
  // MODULE 2: Index Shifts, Rotations & In-Place Rearrangement (9 - 16)
  // =========================================================================
  {
    id: 'arr-09',
    order: 9,
    slug: 'mc-arr-reverse-array',
    title: 'Reverse Array In-Place',
    difficulty: 'Easy',
    moduleId: 'index-shift-mutation',
    iterationTag: 'Symmetric Mirror Swap',
    description:
      'Given an integer array nums, return the array reversed by swapping index i with index n - 1 - i up to the midpoint.',
    examples: [
      { input: 'nums = [1,2,3,4,5]', output: '[5,4,3,2,1]' },
      { input: 'nums = [10,20]', output: '[20,10]' },
      { input: 'nums = [7]', output: '[7]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i] <= 10^6'],
  },
  {
    id: 'arr-10',
    order: 10,
    slug: 'mc-arr-rotate-left-one',
    title: 'Rotate Array Left by One',
    difficulty: 'Easy',
    moduleId: 'index-shift-mutation',
    iterationTag: 'Index Shift Left (i <- i+1)',
    description:
      'Given an integer array nums, shift every element one position to the left and place the original first element at the last index.',
    examples: [
      { input: 'nums = [1,2,3,4,5]', output: '[2,3,4,5,1]' },
      { input: 'nums = [9,8]', output: '[8,9]' },
      { input: 'nums = [4]', output: '[4]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i] <= 10^6'],
  },
  {
    id: 'arr-11',
    order: 11,
    slug: 'mc-arr-rotate-right-k',
    title: 'Rotate Array Right by K Steps',
    difficulty: 'Medium',
    moduleId: 'index-shift-mutation',
    iterationTag: 'Modular Shift & Block Reversal',
    description:
      'Given an integer array nums and non-negative integer k, rotate the array to the right by k steps in O(n) time.',
    examples: [
      { input: 'nums = [1,2,3,4,5,6,7], k = 3', output: '[5,6,7,1,2,3,4]' },
      { input: 'nums = [-1,-100,3,99], k = 2', output: '[3,99,-1,-100]' },
      { input: 'nums = [1,2], k = 5', output: '[2,1]' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= k <= 10^9'],
  },
  {
    id: 'arr-12',
    order: 12,
    slug: 'mc-arr-even-odd-diff',
    title: 'Even-Index Minus Odd-Index Sum',
    difficulty: 'Easy',
    moduleId: 'index-shift-mutation',
    iterationTag: 'Stride-2 & Parity Indexing',
    description:
      'Given an integer array nums, compute (sum of elements at even indices 0, 2, 4...) minus (sum of elements at odd indices 1, 3, 5...).',
    examples: [
      { input: 'nums = [10,3,5,2,1]', output: '11', explanation: '(10 + 5 + 1) - (3 + 2) = 16 - 5 = 11.' },
      { input: 'nums = [1,2,3,4]', output: '-2' },
      { input: 'nums = [7]', output: '7' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^5 <= nums[i] <= 10^5'],
  },
  {
    id: 'arr-13',
    order: 13,
    slug: 'mc-arr-replace-greatest-right',
    title: 'Replace with Greatest Element on Right',
    difficulty: 'Easy',
    moduleId: 'index-shift-mutation',
    iterationTag: 'Reverse Suffix Maximum Scan',
    description:
      'Given an array arr, replace every element with the greatest element among the elements to its right, and replace the last element with -1.',
    examples: [
      { input: 'arr = [17,18,5,4,6,1]', output: '[18,6,6,6,1,-1]' },
      { input: 'arr = [400]', output: '[-1]' },
      { input: 'arr = [5,4,3,2,1]', output: '[4,3,2,1,-1]' },
    ],
    constraints: ['1 <= arr.length <= 10^4', '1 <= arr[i] <= 10^5'],
  },
  {
    id: 'arr-14',
    order: 14,
    slug: 'mc-arr-array-leaders',
    title: 'Leaders in an Array',
    difficulty: 'Medium',
    moduleId: 'index-shift-mutation',
    iterationTag: 'Right-to-Left Running Peak Scan',
    description:
      'An element nums[i] is a leader if it is greater than or equal to every element to its right (the rightmost element is always a leader). Return all leaders in left-to-right order.',
    examples: [
      { input: 'nums = [16,17,4,3,5,2]', output: '[17,5,2]' },
      { input: 'nums = [10,4,2,4,1]', output: '[10,4,4,1]' },
      { input: 'nums = [5,10,20,40]', output: '[40]' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^6 <= nums[i] <= 10^6'],
  },
  {
    id: 'arr-15',
    order: 15,
    slug: 'mc-arr-build-permutation',
    title: 'Build Array from Permutation',
    difficulty: 'Easy',
    moduleId: 'index-shift-mutation',
    iterationTag: 'Indirect Index Mapping nums[nums[i]]',
    description:
      'Given a zero-based permutation array nums of length n containing 0..n-1, return an array ans of the same length where ans[i] = nums[nums[i]].',
    examples: [
      { input: 'nums = [0,2,1,5,3,4]', output: '[0,1,2,4,5,3]' },
      { input: 'nums = [5,0,1,2,3,4]', output: '[4,5,0,1,2,3]' },
      { input: 'nums = [0]', output: '[0]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'nums is a permutation of [0 .. nums.length - 1]'],
  },
  {
    id: 'arr-16',
    order: 16,
    slug: 'mc-arr-move-zeros-end',
    title: 'Move All Zeros to End',
    difficulty: 'Easy',
    moduleId: 'index-shift-mutation',
    iterationTag: 'Stable Write-Pointer Compaction',
    description:
      'Given an integer array nums, move all 0s to the end while maintaining the relative order of all non-zero elements, and return the resulting array.',
    examples: [
      { input: 'nums = [0,1,0,3,12]', output: '[1,3,12,0,0]' },
      { input: 'nums = [0]', output: '[0]' },
      { input: 'nums = [4,0,5,0,0,6]', output: '[4,5,6,0,0,0]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i] <= 10^6'],
  },

  // =========================================================================
  // MODULE 3: Frequency, Voting, Index-Marking & Cyclic Loops (17 - 24)
  // =========================================================================
  {
    id: 'arr-17',
    order: 17,
    slug: 'mc-arr-missing-number',
    title: 'Missing Number in [0..n]',
    difficulty: 'Easy',
    moduleId: 'frequency-cyclic-index',
    iterationTag: 'XOR / Gauss Summation Scan',
    description:
      'Given an array nums containing n distinct numbers taken from [0, 1, ..., n], return the single number in that range missing from nums.',
    examples: [
      { input: 'nums = [3,0,1]', output: '2' },
      { input: 'nums = [0,1]', output: '2' },
      { input: 'nums = [9,6,4,2,3,5,7,0,1]', output: '8' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '0 <= nums[i] <= nums.length', 'All elements are unique'],
  },
  {
    id: 'arr-18',
    order: 18,
    slug: 'mc-arr-single-unique',
    title: 'Single Unique Element',
    difficulty: 'Easy',
    moduleId: 'frequency-cyclic-index',
    iterationTag: 'XOR Cancellation Pass',
    description:
      'Given a non-empty integer array nums where every element appears twice except for one element appearing once, return that single element in linear time and constant space.',
    examples: [
      { input: 'nums = [2,2,1]', output: '1' },
      { input: 'nums = [4,1,2,1,2]', output: '4' },
      { input: 'nums = [7]', output: '7' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4', '-3 * 10^4 <= nums[i] <= 3 * 10^4'],
  },
  {
    id: 'arr-19',
    order: 19,
    slug: 'mc-arr-majority-element',
    title: 'Majority Element (> n/2)',
    difficulty: 'Easy',
    moduleId: 'frequency-cyclic-index',
    iterationTag: 'Boyer-Moore Voting Pass',
    description:
      'Given an array nums of size n, return the majority element — the element appearing strictly more than floor(n / 2) times (guaranteed to exist).',
    examples: [
      { input: 'nums = [3,2,3]', output: '3' },
      { input: 'nums = [2,2,1,1,1,2,2]', output: '2' },
      { input: 'nums = [5]', output: '5' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4', 'Majority element always exists'],
  },
  {
    id: 'arr-20',
    order: 20,
    slug: 'mc-arr-disappeared-numbers',
    title: 'Find All Disappeared Numbers in [1..n]',
    difficulty: 'Easy',
    moduleId: 'frequency-cyclic-index',
    iterationTag: 'In-Place Sign-Negation Indexing',
    description:
      'Given an array nums of n integers where 1 <= nums[i] <= n, return an array (in ascending order) of all integers in [1, n] that do not appear in nums.',
    examples: [
      { input: 'nums = [4,3,2,7,8,2,3,1]', output: '[5,6]' },
      { input: 'nums = [1,1]', output: '[2]' },
      { input: 'nums = [1,2,3]', output: '[]' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '1 <= nums[i] <= nums.length'],
  },
  {
    id: 'arr-21',
    order: 21,
    slug: 'mc-arr-find-duplicate',
    title: 'Find the Duplicate Number',
    difficulty: 'Medium',
    moduleId: 'frequency-cyclic-index',
    iterationTag: 'Floyd Cycle Pointer Traversal',
    description:
      'Given an array nums of n + 1 integers where each integer is in [1, n], return the one repeated number (which may appear two or more times) without modifying the array or using extra arrays if possible.',
    examples: [
      { input: 'nums = [1,3,4,2,2]', output: '2' },
      { input: 'nums = [3,1,3,4,2]', output: '3' },
      { input: 'nums = [3,3,3,3,3]', output: '3' },
    ],
    constraints: ['2 <= nums.length <= 10^5', '1 <= nums[i] <= nums.length - 1'],
  },
  {
    id: 'arr-22',
    order: 22,
    slug: 'mc-arr-all-duplicates',
    title: 'Find All Duplicates in an Array',
    difficulty: 'Medium',
    moduleId: 'frequency-cyclic-index',
    iterationTag: 'Index-As-Visited Sign Marker',
    description:
      'Given an integer array nums of length n where 1 <= nums[i] <= n and each integer appears once or twice, return an array of all integers that appear twice (order does not matter).',
    examples: [
      { input: 'nums = [4,3,2,7,8,2,3,1]', output: '[2,3]' },
      { input: 'nums = [1,1,2]', output: '[1]' },
      { input: 'nums = [1]', output: '[]' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '1 <= nums[i] <= nums.length'],
  },
  {
    id: 'arr-23',
    order: 23,
    slug: 'mc-arr-first-missing-positive',
    title: 'First Missing Positive Integer',
    difficulty: 'Hard',
    moduleId: 'frequency-cyclic-index',
    iterationTag: 'Cyclic Placement (nums[i] -> i-1)',
    description:
      'Given an unsorted integer array nums, return the smallest positive integer (>= 1) that is not present in nums, targeting O(n) time and O(1) auxiliary space via cyclic index placement.',
    examples: [
      { input: 'nums = [1,2,0]', output: '3' },
      { input: 'nums = [3,4,-1,1]', output: '2' },
      { input: 'nums = [7,8,9,11,12]', output: '1' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-2^31 <= nums[i] <= 2^31 - 1'],
  },
  {
    id: 'arr-24',
    order: 24,
    slug: 'mc-arr-min-swaps-sort',
    title: 'Minimum Swaps to Sort Distinct Array',
    difficulty: 'Hard',
    moduleId: 'frequency-cyclic-index',
    iterationTag: 'Permutation Cycle Decomposition',
    description:
      'Given an array nums of n distinct integers, return the minimum number of arbitrary two-element swaps required to sort nums in strictly ascending order.',
    examples: [
      { input: 'nums = [4,3,2,1]', output: '2' },
      { input: 'nums = [1,5,4,3,2]', output: '2' },
      { input: 'nums = [2,8,5,4]', output: '1' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'All elements of nums are distinct'],
  },

  // =========================================================================
  // MODULE 4: Two Pointers (Same-Direction & Opposite-End) (25 - 32)
  // =========================================================================
  {
    id: 'arr-25',
    order: 25,
    slug: 'mc-arr-remove-duplicates-sorted',
    title: 'Deduplicate Sorted Array',
    difficulty: 'Easy',
    moduleId: 'two-pointers',
    iterationTag: 'Two Pointers: Slow / Fast Reader',
    description:
      'Given a non-decreasing integer array nums, use a slow write pointer and fast read pointer to remove duplicates and return the compact sorted array of unique elements.',
    examples: [
      { input: 'nums = [1,1,2]', output: '[1,2]' },
      { input: 'nums = [0,0,1,1,1,2,2,3,3,4]', output: '[0,1,2,3,4]' },
      { input: 'nums = [5]', output: '[5]' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4', 'nums is sorted in non-decreasing order'],
  },
  {
    id: 'arr-26',
    order: 26,
    slug: 'mc-arr-sorted-squares',
    title: 'Squares of a Sorted Array',
    difficulty: 'Easy',
    moduleId: 'two-pointers',
    iterationTag: 'Two Pointers: Outward-to-Inward Merge',
    description:
      'Given an integer array nums sorted in non-decreasing order (including negatives), return an array of the squares of each number sorted in non-decreasing order in O(n) time.',
    examples: [
      { input: 'nums = [-4,-1,0,3,10]', output: '[0,1,9,16,100]' },
      { input: 'nums = [-7,-3,2,3,11]', output: '[4,9,9,49,121]' },
      { input: 'nums = [1,2,3]', output: '[1,4,9]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^4 <= nums[i] <= 10^4'],
  },
  {
    id: 'arr-27',
    order: 27,
    slug: 'mc-arr-pair-sum-sorted',
    title: 'Two Sum in Sorted Array',
    difficulty: 'Easy',
    moduleId: 'two-pointers',
    iterationTag: 'Two Pointers: Left & Right Converge',
    description:
      'Given a sorted integer array nums and an integer target, return the 0-based indices [left, right] (left < right) such that nums[left] + nums[right] == target, or [-1, -1] if no such pair exists.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' },
      { input: 'nums = [1,3,4,6,8], target = 10', output: '[2,3]' },
      { input: 'nums = [-3,0,2,6], target = 2', output: '[1,2]' },
    ],
    constraints: ['2 <= nums.length <= 10^5', 'nums is sorted in non-decreasing order'],
  },
  {
    id: 'arr-28',
    order: 28,
    slug: 'mc-arr-sort-zero-one-two',
    title: 'Sort Colors (0, 1, 2)',
    difficulty: 'Medium',
    moduleId: 'two-pointers',
    iterationTag: 'Three-Way Dutch National Flag',
    description:
      'Given an array nums containing only 0s, 1s, and 2s, sort them in-place in a single pass using three pointers (low, mid, high) and return the sorted array.',
    examples: [
      { input: 'nums = [2,0,2,1,1,0]', output: '[0,0,1,1,2,2]' },
      { input: 'nums = [2,0,1]', output: '[0,1,2]' },
      { input: 'nums = [0,0,0]', output: '[0,0,0]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'nums[i] is in {0, 1, 2}'],
  },
  {
    id: 'arr-29',
    order: 29,
    slug: 'mc-arr-container-most-water',
    title: 'Container With Most Water',
    difficulty: 'Medium',
    moduleId: 'two-pointers',
    iterationTag: 'Two Pointers: Greedy Height Advance',
    description:
      'Given an integer array height of length n, find two indices i < j that form a container holding the maximum water: min(height[i], height[j]) * (j - i).',
    examples: [
      { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49' },
      { input: 'height = [1,1]', output: '1' },
      { input: 'height = [4,3,2,1,4]', output: '16' },
    ],
    constraints: ['2 <= height.length <= 10^5', '0 <= height[i] <= 10^4'],
  },
  {
    id: 'arr-30',
    order: 30,
    slug: 'mc-arr-partition-even-odd',
    title: 'Stable Partition: Evens Before Odds',
    difficulty: 'Easy',
    moduleId: 'two-pointers',
    iterationTag: 'Partition Filtering / Dual Pass',
    description:
      'Given an integer array nums, rearrange its elements so that all even integers appear before all odd integers while preserving the relative order within evens and within odds.',
    examples: [
      { input: 'nums = [3,1,2,4]', output: '[2,4,3,1]' },
      { input: 'nums = [0,1,2,3,4]', output: '[0,2,4,1,3]' },
      { input: 'nums = [7,9,11]', output: '[7,9,11]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^5 <= nums[i] <= 10^5'],
  },
  {
    id: 'arr-31',
    order: 31,
    slug: 'mc-arr-three-sum',
    title: '3Sum Unique Zero Triplets',
    difficulty: 'Medium',
    moduleId: 'two-pointers',
    iterationTag: 'Fixed Anchor + Two-Pointer Sweep',
    description:
      'Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] with distinct indices such that nums[i] + nums[j] + nums[k] == 0 (order of triplets does not matter).',
    examples: [
      { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]' },
      { input: 'nums = [0,1,1]', output: '[]' },
      { input: 'nums = [0,0,0]', output: '[[0,0,0]]' },
    ],
    constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
  },
  {
    id: 'arr-32',
    order: 32,
    slug: 'mc-arr-trap-rain-water',
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    moduleId: 'two-pointers',
    iterationTag: 'Two Pointers with Left/Right Max Bounds',
    description:
      'Given n non-negative integers height representing an elevation map where each bar has width 1, compute how much water it can trap after raining using O(1) extra space.',
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
      { input: 'height = [3,0,2,0,4]', output: '7' },
    ],
    constraints: ['1 <= height.length <= 2 * 10^4', '0 <= height[i] <= 10^5'],
  },
];
