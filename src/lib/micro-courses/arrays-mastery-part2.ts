import type { CourseProblem } from './types';

export const ARRAYS_PROBLEMS_PART_2: CourseProblem[] = [
  // =========================================================================
  // MODULE 5: Fixed & Variable Sliding Windows (33 - 40)
  // =========================================================================
  {
    id: 'arr-33',
    order: 33,
    slug: 'mc-arr-max-sum-k',
    title: 'Maximum Sum Subarray of Size K',
    difficulty: 'Easy',
    moduleId: 'sliding-window',
    iterationTag: 'Fixed-Size Sliding Window',
    description:
      'Given an integer array nums and a positive integer k, return the maximum sum among all contiguous subarrays of exact length k.',
    examples: [
      { input: 'nums = [2,1,5,1,3,2], k = 3', output: '9', explanation: 'Subarray [5,1,3] has sum 9.' },
      { input: 'nums = [2,3,4,1,5], k = 2', output: '7' },
      { input: 'nums = [-4,-1,-2,-3], k = 2', output: '-3' },
    ],
    constraints: ['1 <= k <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
  },
  {
    id: 'arr-34',
    order: 34,
    slug: 'mc-arr-avg-threshold-k',
    title: 'Subarrays of Size K with Average >= Threshold',
    difficulty: 'Medium',
    moduleId: 'sliding-window',
    iterationTag: 'Fixed Window Sum Threshold',
    description:
      'Given an integer array arr and integers k and threshold, return the number of contiguous subarrays of size k whose average is greater than or equal to threshold.',
    examples: [
      { input: 'arr = [2,2,2,2,5,5,5,8], k = 3, threshold = 4', output: '3' },
      { input: 'arr = [11,13,17,23,29,31,7,5,2,3], k = 3, threshold = 5', output: '6' },
      { input: 'arr = [1,1,1], k = 2, threshold = 5', output: '0' },
    ],
    constraints: ['1 <= k <= arr.length <= 10^5', '0 <= threshold <= 10^4'],
  },
  {
    id: 'arr-35',
    order: 35,
    slug: 'mc-arr-max-consecutive-ones',
    title: 'Max Consecutive Ones',
    difficulty: 'Easy',
    moduleId: 'sliding-window',
    iterationTag: 'Streak Reset Window Scan',
    description:
      'Given a binary array nums containing only 0s and 1s, return the maximum number of consecutive 1s in the array.',
    examples: [
      { input: 'nums = [1,1,0,1,1,1]', output: '3' },
      { input: 'nums = [1,0,1,1,0,1]', output: '2' },
      { input: 'nums = [0,0,0]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums[i] is 0 or 1'],
  },
  {
    id: 'arr-36',
    order: 36,
    slug: 'mc-arr-max-ones-k-flips',
    title: 'Max Consecutive Ones With K Flips',
    difficulty: 'Medium',
    moduleId: 'sliding-window',
    iterationTag: 'Variable Expand/Shrink Budget Window',
    description:
      'Given a binary array nums and an integer k, return the maximum number of consecutive 1s if you can flip at most k 0s to 1s.',
    examples: [
      { input: 'nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2', output: '6' },
      { input: 'nums = [0,0,1,1,0,0,1,1,1,0,1,1,0,0,0,1,1,1,1], k = 3', output: '10' },
      { input: 'nums = [0,0,0], k = 0', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= k <= nums.length'],
  },
  {
    id: 'arr-37',
    order: 37,
    slug: 'mc-arr-min-size-subarray-sum',
    title: 'Minimum Size Subarray Sum',
    difficulty: 'Medium',
    moduleId: 'sliding-window',
    iterationTag: 'Shrinking Minimal Window',
    description:
      'Given an array of positive integers nums and a positive integer target, return the minimal length of a contiguous subarray whose sum is >= target, or 0 if no such subarray exists.',
    examples: [
      { input: 'target = 7, nums = [2,3,1,2,4,3]', output: '2', explanation: 'Subarray [4,3] has minimal length 2.' },
      { input: 'target = 4, nums = [1,4,4]', output: '1' },
      { input: 'target = 11, nums = [1,1,1,1,1,1,1,1]', output: '0' },
    ],
    constraints: ['1 <= target <= 10^9', '1 <= nums.length <= 10^5', '1 <= nums[i] <= 10^4'],
  },
  {
    id: 'arr-38',
    order: 38,
    slug: 'mc-arr-longest-k-distinct',
    title: 'Longest Subarray With At Most K Distinct',
    difficulty: 'Medium',
    moduleId: 'sliding-window',
    iterationTag: 'Frequency-Map Variable Window',
    description:
      'Given an integer array nums and an integer k, return the length of the longest contiguous subarray containing at most k distinct integer values.',
    examples: [
      { input: 'nums = [1,2,1,2,3], k = 2', output: '4', explanation: 'Subarray [1,2,1,2] has 2 distinct elements.' },
      { input: 'nums = [1,2,3,4,5], k = 1', output: '1' },
      { input: 'nums = [3,3,3,1,2,1,1,2,3,3,4], k = 2', output: '5' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= k <= nums.length'],
  },
  {
    id: 'arr-39',
    order: 39,
    slug: 'mc-arr-subarray-product-lt-k',
    title: 'Subarray Product Less Than K',
    difficulty: 'Medium',
    moduleId: 'sliding-window',
    iterationTag: 'Multiplicative Window Counting (right - left + 1)',
    description:
      'Given an array of positive integers nums and an integer k, return the number of contiguous subarrays where the product of all elements is strictly less than k.',
    examples: [
      { input: 'nums = [10,5,2,6], k = 100', output: '8' },
      { input: 'nums = [1,2,3], k = 0', output: '0' },
      { input: 'nums = [1,1,1], k = 2', output: '6' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4', '1 <= nums[i] <= 1000', '0 <= k <= 10^6'],
  },
  {
    id: 'arr-40',
    order: 40,
    slug: 'mc-arr-min-swaps-group-ones',
    title: 'Minimum Swaps to Group All 1s Together (Circular)',
    difficulty: 'Hard',
    moduleId: 'sliding-window',
    iterationTag: 'Circular Fixed-Window Modulo Scan',
    description:
      'Given a circular binary array nums, return the minimum number of swaps required to group all 1s present in the array together at any position.',
    examples: [
      { input: 'nums = [0,1,0,1,1,0,0]', output: '1' },
      { input: 'nums = [0,1,1,1,0,0,1,1,0]', output: '2' },
      { input: 'nums = [1,1,0,0,1]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums[i] is 0 or 1'],
  },

  // =========================================================================
  // MODULE 6: Prefix Sums, Kadane's & Difference Arrays (41 - 48)
  // =========================================================================
  {
    id: 'arr-41',
    order: 41,
    slug: 'mc-arr-running-sum',
    title: 'Running Prefix Sum Array',
    difficulty: 'Easy',
    moduleId: 'prefix-kadane-diff',
    iterationTag: 'Prefix Sum Accumulation',
    description:
      'Given an array nums, return runningSum where runningSum[i] = sum(nums[0]...nums[i]).',
    examples: [
      { input: 'nums = [1,2,3,4]', output: '[1,3,6,10]' },
      { input: 'nums = [1,1,1,1,1]', output: '[1,2,3,4,5]' },
      { input: 'nums = [3,1,2,10,1]', output: '[3,4,6,16,17]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^6 <= nums[i] <= 10^6'],
  },
  {
    id: 'arr-42',
    order: 42,
    slug: 'mc-arr-pivot-index',
    title: 'Find Equilibrium Pivot Index',
    difficulty: 'Easy',
    moduleId: 'prefix-kadane-diff',
    iterationTag: 'Prefix vs Suffix Balance Scan',
    description:
      'Return the leftmost pivot index where the sum of all numbers strictly to its left equals the sum of all numbers strictly to its right, or -1 if no such index exists.',
    examples: [
      { input: 'nums = [1,7,3,6,5,6]', output: '3', explanation: 'Left sum = 1+7+3 = 11, Right sum = 5+6 = 11.' },
      { input: 'nums = [1,2,3]', output: '-1' },
      { input: 'nums = [2,1,-1]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-1000 <= nums[i] <= 1000'],
  },
  {
    id: 'arr-43',
    order: 43,
    slug: 'mc-arr-max-subarray',
    title: 'Maximum Subarray Sum (Kadane)',
    difficulty: 'Medium',
    moduleId: 'prefix-kadane-diff',
    iterationTag: "Kadane's Local vs Global Max Scan",
    description:
      'Given an integer array nums, find the contiguous non-empty subarray with the largest sum and return its sum.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'Subarray [4,-1,2,1] sums to 6.' },
      { input: 'nums = [1]', output: '1' },
      { input: 'nums = [5,4,-1,7,8]', output: '23' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
  },
  {
    id: 'arr-44',
    order: 44,
    slug: 'mc-arr-max-circular-subarray',
    title: 'Maximum Sum Circular Subarray',
    difficulty: 'Hard',
    moduleId: 'prefix-kadane-diff',
    iterationTag: 'Dual Kadane (Max Subarray vs Total - Min)',
    description:
      'Given a circular integer array nums of length n, return the maximum possible sum of a non-empty contiguous subarray (which may wrap around from the end back to index 0).',
    examples: [
      { input: 'nums = [1,-2,3,-2]', output: '3' },
      { input: 'nums = [5,-3,5]', output: '10', explanation: 'Wrapping subarray [5,5] has sum 10.' },
      { input: 'nums = [-3,-2,-3]', output: '-2' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4', '-3 * 10^4 <= nums[i] <= 3 * 10^4'],
  },
  {
    id: 'arr-45',
    order: 45,
    slug: 'mc-arr-product-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    moduleId: 'prefix-kadane-diff',
    iterationTag: 'Bidirectional Prefix & Suffix Product Pass',
    description:
      'Given an integer array nums, return an array answer such that answer[i] equals the product of all elements of nums except nums[i], without using division.',
    examples: [
      { input: 'nums = [1,2,3,4]', output: '[24,12,8,6]' },
      { input: 'nums = [-1,1,0,-3,3]', output: '[0,0,9,0,0]' },
      { input: 'nums = [2,3,5]', output: '[15,10,6]' },
    ],
    constraints: ['2 <= nums.length <= 10^5', '-30 <= nums[i] <= 30'],
  },
  {
    id: 'arr-46',
    order: 46,
    slug: 'mc-arr-subarray-div-k',
    title: 'Subarray Sums Divisible by K',
    difficulty: 'Medium',
    moduleId: 'prefix-kadane-diff',
    iterationTag: 'Prefix Modulo Remainder Hashing',
    description:
      'Given an integer array nums and a positive integer k, return the number of non-empty contiguous subarrays whose sum is divisible by k (handle negative prefix remainders carefully).',
    examples: [
      { input: 'nums = [4,5,0,-2,-3,1], k = 5', output: '7' },
      { input: 'nums = [5], k = 9', output: '0' },
      { input: 'nums = [5,5,5], k = 5', output: '6' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4', '-10^4 <= nums[i] <= 10^4', '2 <= k <= 10^4'],
  },
  {
    id: 'arr-47',
    order: 47,
    slug: 'mc-arr-range-addition',
    title: 'Range Addition via Difference Array',
    difficulty: 'Medium',
    moduleId: 'prefix-kadane-diff',
    iterationTag: 'Difference Array + Prefix Sweep',
    description:
      'Start with a zero-filled array of size length. Apply every [startIdx, endIdx, inc] operation in updates by adding inc to all indices in [startIdx..endIdx], then return the final array.',
    examples: [
      { input: 'length = 5, updates = [[1,3,2],[2,4,3],[0,2,-2]]', output: '[-2,0,3,5,3]' },
      { input: 'length = 4, updates = [[0,3,5]]', output: '[5,5,5,5]' },
      { input: 'length = 3, updates = [[0,0,1],[2,2,-1]]', output: '[1,0,-1]' },
    ],
    constraints: ['1 <= length <= 10^5', '0 <= updates.length <= 10^4'],
  },
  {
    id: 'arr-48',
    order: 48,
    slug: 'mc-arr-max-product-subarray',
    title: 'Maximum Product Subarray',
    difficulty: 'Medium',
    moduleId: 'prefix-kadane-diff',
    iterationTag: 'Dual Max/Min Sign-Flip Scan',
    description:
      'Given an integer array nums, find the contiguous non-empty subarray with the largest product and return that product.',
    examples: [
      { input: 'nums = [2,3,-2,4]', output: '6' },
      { input: 'nums = [-2,0,-1]', output: '0' },
      { input: 'nums = [-2,3,-4]', output: '24' },
    ],
    constraints: ['1 <= nums.length <= 2 * 10^4', '-10 <= nums[i] <= 10'],
  },

  // =========================================================================
  // MODULE 7: Binary Search & Monotonic Array Iterations (49 - 56)
  // =========================================================================
  {
    id: 'arr-49',
    order: 49,
    slug: 'mc-arr-binary-search',
    title: 'Classic Binary Search',
    difficulty: 'Easy',
    moduleId: 'monotonic-binary-search',
    iterationTag: 'Halving Search Space [low..high]',
    description:
      'Given an array nums sorted in strictly ascending order and an integer target, return target’s 0-based index if found, otherwise return -1 in O(log n) time.',
    examples: [
      { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4' },
      { input: 'nums = [-1,0,3,5,9,12], target = 2', output: '-1' },
      { input: 'nums = [5], target = 5', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'All integers in nums are unique and sorted'],
  },
  {
    id: 'arr-50',
    order: 50,
    slug: 'mc-arr-first-last-position',
    title: 'First and Last Position in Sorted Array',
    difficulty: 'Medium',
    moduleId: 'monotonic-binary-search',
    iterationTag: 'Lower & Upper Bound Binary Search',
    description:
      'Given an integer array nums sorted in non-decreasing order, find the starting and ending index [first, last] of target, or [-1, -1] if target is absent.',
    examples: [
      { input: 'nums = [5,7,7,8,8,10], target = 8', output: '[3,4]' },
      { input: 'nums = [5,7,7,8,8,10], target = 6', output: '[-1,-1]' },
      { input: 'nums = [2,2,2,2], target = 2', output: '[0,3]' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'nums is sorted in non-decreasing order'],
  },
  {
    id: 'arr-51',
    order: 51,
    slug: 'mc-arr-peak-mountain',
    title: 'Peak Index in a Mountain Array',
    difficulty: 'Medium',
    moduleId: 'monotonic-binary-search',
    iterationTag: 'Gradient-Slope Binary Search',
    description:
      'An array arr is a mountain if values strictly increase to a peak index i and then strictly decrease. Return the peak index i in O(log n) time.',
    examples: [
      { input: 'arr = [0,1,0]', output: '1' },
      { input: 'arr = [0,2,1,0]', output: '1' },
      { input: 'arr = [0,10,5,2]', output: '1' },
    ],
    constraints: ['3 <= arr.length <= 10^5', 'arr is guaranteed to be a mountain array'],
  },
  {
    id: 'arr-52',
    order: 52,
    slug: 'mc-arr-search-rotated',
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Medium',
    moduleId: 'monotonic-binary-search',
    iterationTag: 'Sorted-Half Detection Binary Search',
    description:
      'An ascending sorted array of distinct integers was rotated at an unknown pivot. Given nums and target, return the index of target or -1 if absent in O(log n) time.',
    examples: [
      { input: 'nums = [4,5,6,7,0,1,2], target = 0', output: '4' },
      { input: 'nums = [4,5,6,7,0,1,2], target = 3', output: '-1' },
      { input: 'nums = [1], target = 0', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 5000', 'All values of nums are unique'],
  },
  {
    id: 'arr-53',
    order: 53,
    slug: 'mc-arr-min-rotated',
    title: 'Minimum in Rotated Sorted Array',
    difficulty: 'Medium',
    moduleId: 'monotonic-binary-search',
    iterationTag: 'Pivot Boundary Binary Search',
    description:
      'Suppose a sorted array of unique elements is rotated between 1 and n times. Return the minimum element of this array in O(log n) time.',
    examples: [
      { input: 'nums = [3,4,5,1,2]', output: '1' },
      { input: 'nums = [4,5,6,7,0,1,2]', output: '0' },
      { input: 'nums = [11,13,15,17]', output: '11' },
    ],
    constraints: ['1 <= nums.length <= 5000', 'All integers in nums are unique'],
  },
  {
    id: 'arr-54',
    order: 54,
    slug: 'mc-arr-min-eating-speed',
    title: 'Minimum Eating Speed (Binary Search on Answer)',
    difficulty: 'Medium',
    moduleId: 'monotonic-binary-search',
    iterationTag: 'Feasibility Predicate Binary Search',
    description:
      'Given piles where piles[i] is the number of items in pile i, and h hours total: in one hour you eat at most k items from a single pile. Return the minimum integer speed k so all piles are finished within h hours.',
    examples: [
      { input: 'piles = [3,6,7,11], h = 8', output: '4' },
      { input: 'piles = [30,11,23,4,20], h = 5', output: '30' },
      { input: 'piles = [30,11,23,4,20], h = 6', output: '23' },
    ],
    constraints: ['1 <= piles.length <= 10^4', 'piles.length <= h <= 10^9'],
  },
  {
    id: 'arr-55',
    order: 55,
    slug: 'mc-arr-max-distance-pair',
    title: 'Maximum Width Ramp (Monotonic Stack)',
    difficulty: 'Hard',
    moduleId: 'monotonic-binary-search',
    iterationTag: 'Decreasing Stack + Reverse Sweep',
    description:
      'A ramp in an integer array nums is a pair (i, j) for which i < j and nums[i] <= nums[j]. Return the maximum width j - i over all ramps in nums, or 0 if no ramp exists.',
    examples: [
      { input: 'nums = [6,0,8,2,1,5]', output: '4', explanation: '(i = 1, j = 5) gives nums[1]=0 <= nums[5]=5, width 4.' },
      { input: 'nums = [9,8,1,0,1,9,4,0,4,1]', output: '7' },
      { input: 'nums = [5,4,3,2,1]', output: '0' },
    ],
    constraints: ['2 <= nums.length <= 5 * 10^4', '0 <= nums[i] <= 5 * 10^4'],
  },
  {
    id: 'arr-56',
    order: 56,
    slug: 'mc-arr-median-two-sorted',
    title: 'Median of Two Sorted Arrays',
    difficulty: 'Hard',
    moduleId: 'monotonic-binary-search',
    iterationTag: 'Partition Cut Binary Search',
    description:
      'Given two sorted integer arrays nums1 and nums2 of sizes m and n (at least one non-empty), return the median of the combined sorted array in O(log(min(m, n))) time.',
    examples: [
      { input: 'nums1 = [1,3], nums2 = [2]', output: '2' },
      { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.5' },
      { input: 'nums1 = [0,0], nums2 = [0,0]', output: '0' },
    ],
    constraints: ['0 <= m, n <= 1000', '1 <= m + n <= 2000'],
  },

  // =========================================================================
  // MODULE 8: 2D Matrix Traversals, Intervals & Divide-Conquer Arrays (57 - 64)
  // =========================================================================
  {
    id: 'arr-57',
    order: 57,
    slug: 'mc-arr-matrix-diagonal-sum',
    title: 'Matrix Primary & Secondary Diagonal Sum',
    difficulty: 'Easy',
    moduleId: 'nested-matrix-intervals',
    iterationTag: 'Coupled Diagonal Indexing (i, n-1-i)',
    description:
      'Given an n x n square integer matrix mat, return the sum of the main diagonal and anti-diagonal elements without double-counting the center cell if n is odd.',
    examples: [
      { input: 'mat = [[1,2,3],[4,5,6],[7,8,9]]', output: '25' },
      { input: 'mat = [[1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,1]]', output: '8' },
      { input: 'mat = [[5]]', output: '5' },
    ],
    constraints: ['1 <= mat.length == mat[i].length <= 100'],
  },
  {
    id: 'arr-58',
    order: 58,
    slug: 'mc-arr-spiral-matrix',
    title: 'Spiral Order 2D Traversal',
    difficulty: 'Medium',
    moduleId: 'nested-matrix-intervals',
    iterationTag: '4-Boundary Shrinking Loop',
    description:
      'Given an m x n 2D integer matrix, return all elements of the matrix flattened in clockwise spiral order using top, bottom, left, and right boundary iterations.',
    examples: [
      { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[1,2,3,6,9,8,7,4,5]' },
      { input: 'matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]', output: '[1,2,3,4,8,12,11,10,9,5,6,7]' },
      { input: 'matrix = [[7]]', output: '[7]' },
    ],
    constraints: ['1 <= m, n <= 100'],
  },
  {
    id: 'arr-59',
    order: 59,
    slug: 'mc-arr-rotate-matrix-90',
    title: 'Rotate Square Matrix 90 Degrees Clockwise',
    difficulty: 'Medium',
    moduleId: 'nested-matrix-intervals',
    iterationTag: 'Transpose + Row-Reverse 2D Scan',
    description:
      'Given an n x n 2D matrix, rotate it by 90 degrees clockwise in-place (transpose upper triangle, then reverse each row) and return the rotated matrix.',
    examples: [
      { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[[7,4,1],[8,5,2],[9,6,3]]' },
      { input: 'matrix = [[1,2],[3,4]]', output: '[[3,1],[4,2]]' },
      { input: 'matrix = [[99]]', output: '[[99]]' },
    ],
    constraints: ['1 <= n <= 50'],
  },
  {
    id: 'arr-60',
    order: 60,
    slug: 'mc-arr-search-2d-matrix',
    title: 'Search Row-Col Sorted Matrix (Staircase Walk)',
    difficulty: 'Medium',
    moduleId: 'nested-matrix-intervals',
    iterationTag: 'Top-Right Staircase Walk (r++, c--)',
    description:
      'Given an m x n matrix where each row is sorted ascending left-to-right and each column is sorted ascending top-to-bottom, return true if target exists in O(m + n) iterations.',
    examples: [
      { input: 'matrix = [[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]], target = 5', output: 'true' },
      { input: 'matrix = [[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]], target = 20', output: 'false' },
      { input: 'matrix = [[-5]], target = -5', output: 'true' },
    ],
    constraints: ['1 <= m, n <= 300', 'Rows and columns are sorted ascending'],
  },
  {
    id: 'arr-61',
    order: 61,
    slug: 'mc-arr-set-matrix-zeroes',
    title: 'Set Matrix Zeroes',
    difficulty: 'Medium',
    moduleId: 'nested-matrix-intervals',
    iterationTag: 'Marker-Pass + Zero-Out Matrix Scan',
    description:
      'Given an m x n integer matrix, if an element is 0, set its entire row and column to 0 and return the modified matrix.',
    examples: [
      { input: 'matrix = [[1,1,1],[1,0,1],[1,1,1]]', output: '[[1,0,1],[0,0,0],[1,0,1]]' },
      { input: 'matrix = [[0,1,2,0],[3,4,5,2],[1,3,1,5]]', output: '[[0,0,0,0],[0,4,5,0],[0,3,1,0]]' },
      { input: 'matrix = [[1,2],[3,4]]', output: '[[1,2],[3,4]]' },
    ],
    constraints: ['1 <= m, n <= 200'],
  },
  {
    id: 'arr-62',
    order: 62,
    slug: 'mc-arr-merge-intervals',
    title: 'Merge Overlapping 2D Intervals',
    difficulty: 'Medium',
    moduleId: 'nested-matrix-intervals',
    iterationTag: 'Sorted Interval Sweep',
    description:
      'Given an array of intervals where intervals[i] = [start_i, end_i], sort by start time and merge all overlapping or touching intervals, returning the merged 2D array in ascending order.',
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' },
      { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]' },
      { input: 'intervals = [[6,8],[1,9],[2,4],[4,7]]', output: '[[1,9]]' },
    ],
    constraints: ['1 <= intervals.length <= 10^4', 'intervals[i].length == 2'],
  },
  {
    id: 'arr-63',
    order: 63,
    slug: 'mc-arr-count-inversions',
    title: 'Count Array Inversions',
    difficulty: 'Hard',
    moduleId: 'nested-matrix-intervals',
    iterationTag: 'Merge-Sort Cross-Halves Iteration',
    description:
      'An inversion is a pair (i, j) such that i < j and nums[i] > nums[j]. Count the total number of inversions in nums using divide-and-conquer merge counting.',
    examples: [
      { input: 'nums = [2,4,1,3,5]', output: '3', explanation: 'Inversions: (2,1), (4,1), (4,3).' },
      { input: 'nums = [5,4,3,2,1]', output: '10' },
      { input: 'nums = [1,2,3,4,5]', output: '0' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4', '-10^5 <= nums[i] <= 10^5'],
  },
  {
    id: 'arr-64',
    order: 64,
    slug: 'mc-arr-largest-rectangle-histogram',
    title: 'Largest Rectangle in Histogram',
    difficulty: 'Hard',
    moduleId: 'nested-matrix-intervals',
    iterationTag: 'Monotonic Increasing Stack Boundary Scan',
    description:
      'Given an array heights representing histogram bar heights where each bar has width 1, return the area of the largest rectangle that fits inside the histogram.',
    examples: [
      { input: 'heights = [2,1,5,6,2,3]', output: '10' },
      { input: 'heights = [2,4]', output: '4' },
      { input: 'heights = [5,5,5,5]', output: '20' },
    ],
    constraints: ['1 <= heights.length <= 10^5', '0 <= heights[i] <= 10^4'],
  },
];
