import type { CourseProblem } from './types';

export const SEARCHING_ARRAYS_PROBLEMS_PART_2: CourseProblem[] = [
  // =========================================================================
  // TRACK 5: Search Space & Capacity/Allocation Binary Search I (33 - 40)
  // =========================================================================
  {
    id: 'srch-33',
    order: 33,
    slug: 'mc-srch-ship-packages',
    title: 'Capacity To Ship Packages Within D Days',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-1',
    iterationTag: 'Answer-Space Search [maxWeight .. sumWeights]',
    description:
      'Given conveyor weights[i] in order and days limit, return the minimum ship weight capacity needed to ship all packages in order within days days.',
    examples: [
      { input: 'weights = [1,2,3,4,5,6,7,8,9,10], days = 5', output: '15' },
      { input: 'weights = [3,2,2,4,1,4], days = 3', output: '6' },
      { input: 'weights = [1,2,3,1,1], days = 4', output: '3' },
    ],
    constraints: ['1 <= days <= weights.length <= 5 * 10^4', '1 <= weights[i] <= 500'],
  },
  {
    id: 'srch-34',
    order: 34,
    slug: 'mc-srch-split-array-sum',
    title: 'Split Array Largest Sum',
    difficulty: 'Hard',
    moduleId: 'answer-space-binary-search-1',
    iterationTag: 'Minimax Subarray Sum Binary Search',
    description:
      'Split non-negative array nums into k non-empty contiguous subarrays so that the largest subarray sum is minimized. Return that minimized largest sum.',
    examples: [
      { input: 'nums = [7,2,5,10,8], k = 2', output: '18' },
      { input: 'nums = [1,2,3,4,5], k = 2', output: '9' },
      { input: 'nums = [1,4,4], k = 3', output: '4' },
    ],
    constraints: ['1 <= nums.length <= 1000', '1 <= k <= min(50, nums.length)'],
  },
  {
    id: 'srch-35',
    order: 35,
    slug: 'mc-srch-min-time-trips',
    title: 'Minimum Time to Complete Trips',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-1',
    iterationTag: 'Monotonic Rate-Sum Time Search',
    description:
      'Each bus takes time[i] minutes per trip independently. Return the minimum total time required for all buses together to complete at least totalTrips trips.',
    examples: [
      { input: 'time = [1,2,3], totalTrips = 5', output: '3' },
      { input: 'time = [2], totalTrips = 1', output: '2' },
      { input: 'time = [5,10,10], totalTrips = 9', output: '25' },
    ],
    constraints: ['1 <= time.length <= 10^4', '1 <= time[i], totalTrips <= 10^4'],
  },
  {
    id: 'srch-36',
    order: 36,
    slug: 'mc-srch-smallest-divisor',
    title: 'Smallest Divisor Given a Threshold',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-1',
    iterationTag: 'Ceiling-Division Monotonic Threshold Search',
    description:
      'Find the smallest positive integer divisor such that the sum of ceil(nums[i] / divisor) over all elements is less than or equal to threshold.',
    examples: [
      { input: 'nums = [1,2,5,9], threshold = 6', output: '5' },
      { input: 'nums = [44,22,33,11,1], threshold = 5', output: '44' },
      { input: 'nums = [2,3,5,7,11], threshold = 11', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4', 'nums.length <= threshold <= 10^6'],
  },
  {
    id: 'srch-37',
    order: 37,
    slug: 'mc-srch-minimized-max-store',
    title: 'Minimized Maximum Products Per Store',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-1',
    iterationTag: 'Bucket Allocation Ceiling Search',
    description:
      'Given product quantities[i] and total stores count (each store receives at most one product type), distribute all products to minimize the maximum number of items assigned to any store.',
    examples: [
      { input: 'quantities = [11,6], stores = 6', output: '3' },
      { input: 'quantities = [15,10,10], stores = 7', output: '5' },
      { input: 'quantities = [100000], stores = 1', output: '100000' },
    ],
    constraints: ['1 <= quantities.length <= stores <= 10^5'],
  },
  {
    id: 'srch-38',
    order: 38,
    slug: 'mc-srch-max-candies-k',
    title: 'Maximum Candies Allocated to K Children',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-1',
    iterationTag: 'Upper-Bound Answer Maximization',
    description:
      'Given candy piles candies[i] that can be split into sub-piles (never merged) and k children receiving equal-sized sub-piles, return the maximum candies per child (or 0 if impossible).',
    examples: [
      { input: 'candies = [5,8,6], k = 3', output: '5' },
      { input: 'candies = [2,5], k = 11', output: '0' },
      { input: 'candies = [9,10,12], k = 3', output: '9' },
    ],
    constraints: ['1 <= candies.length <= 10^5', '1 <= candies[i], k <= 10^7'],
  },
  {
    id: 'srch-39',
    order: 39,
    slug: 'mc-srch-min-days-bouquets',
    title: 'Minimum Days to Make M Bouquets',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-1',
    iterationTag: 'Day-Window Consecutive-Streak Check',
    description:
      'Given bloomDay[i], return the minimum day on which you can form m bouquets each requiring k adjacent bloomed flowers, or -1 if impossible.',
    examples: [
      { input: 'bloomDay = [1,10,3,10,2], m = 3, k = 1', output: '3' },
      { input: 'bloomDay = [1,10,3,10,2], m = 3, k = 2', output: '-1' },
      { input: 'bloomDay = [7,7,7,7,12,7,7], m = 2, k = 3', output: '12' },
    ],
    constraints: ['1 <= bloomDay.length <= 10^5', '1 <= m, k <= 10^4'],
  },
  {
    id: 'srch-40',
    order: 40,
    slug: 'mc-srch-kth-smallest-dist-pair',
    title: 'Find K-th Smallest Pair Distance',
    difficulty: 'Hard',
    moduleId: 'answer-space-binary-search-1',
    iterationTag: 'Value-Space Search + Sliding Pair Count',
    description:
      'The distance of pair (nums[i], nums[j]) is |nums[i] - nums[j]| for i < j. Return the k-th smallest distance (1-indexed) among all pairs in nums.',
    examples: [
      { input: 'nums = [1,3,1], k = 1', output: '0' },
      { input: 'nums = [1,1,1], k = 2', output: '0' },
      { input: 'nums = [1,6,1], k = 3', output: '5' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '0 <= nums[i] <= 10^6'],
  },

  // =========================================================================
  // TRACK 6: Optimization, Distance & Partition Binary Search II (41 - 48)
  // =========================================================================
  {
    id: 'srch-41',
    order: 41,
    slug: 'mc-srch-magnetic-force',
    title: 'Magnetic Force Between Balls (Aggressive Cows)',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-2',
    iterationTag: 'Maximize Minimum Gap Greedy Check',
    description:
      'Given basket coordinates in position and m balls, place the m balls in distinct baskets to maximize the minimum magnetic distance |x - y| between any two balls.',
    examples: [
      { input: 'position = [1,2,3,4,7], m = 3', output: '3' },
      { input: 'position = [5,4,3,2,1,1000000000], m = 2', output: '999999999' },
      { input: 'position = [1,2,8,4,9], m = 3', output: '3' },
    ],
    constraints: ['2 <= m <= position.length <= 10^5', 'All positions are distinct'],
  },
  {
    id: 'srch-42',
    order: 42,
    slug: 'mc-srch-wood-cutting-height',
    title: 'Maximum Sawblade Height (EKO Wood Cutting)',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-2',
    iterationTag: 'Upper-Bound Excess Sum Binary Search',
    description:
      'Given tree heights trees and requiredWood, setting the saw at height H yields sum(max(0, trees[i] - H)) wood. Return the maximum integer height H yielding at least requiredWood.',
    examples: [
      { input: 'trees = [20,15,10,17], requiredWood = 7', output: '15' },
      { input: 'trees = [4,42,40,26,46], requiredWood = 20', output: '36' },
      { input: 'trees = [10,10,10], requiredWood = 15', output: '5' },
    ],
    constraints: ['1 <= trees.length <= 10^5', '0 <= requiredWood <= sum(trees)'],
  },
  {
    id: 'srch-43',
    order: 43,
    slug: 'mc-srch-min-bag-limit',
    title: 'Minimum Limit of Balls in a Bag',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-2',
    iterationTag: 'Split-Operations Ceiling Predicate',
    description:
      'Each operation splits one bag of balls into two smaller positive bags. Given nums and at most maxOperations splits, return the minimum possible maximum bag size.',
    examples: [
      { input: 'nums = [9], maxOperations = 2', output: '3' },
      { input: 'nums = [2,4,8,2], maxOperations = 4', output: '2' },
      { input: 'nums = [7,17], maxOperations = 2', output: '7' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= maxOperations <= 10^9'],
  },
  {
    id: 'srch-44',
    order: 44,
    slug: 'mc-srch-h-index-sorted',
    title: 'H-Index II (Sorted Citations)',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-2',
    iterationTag: 'Suffix-Count Predicate (citations[m] >= n - m)',
    description:
      'Given an ascending sorted citations array, return the researcher’s h-index: the maximum h such that at least h papers have >= h citations each, in O(log n) time.',
    examples: [
      { input: 'citations = [0,1,3,5,6]', output: '3' },
      { input: 'citations = [1,2,100]', output: '2' },
      { input: 'citations = [0,0,0]', output: '0' },
    ],
    constraints: ['1 <= citations.length <= 10^5', 'citations is sorted in ascending order'],
  },
  {
    id: 'srch-45',
    order: 45,
    slug: 'mc-srch-h-index-unsorted',
    title: 'H-Index (Unsorted Citations)',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-2',
    iterationTag: 'Sort + Suffix-Threshold Binary Search',
    description:
      'Given an unsorted array citations where citations[i] is the number of citations of paper i, compute and return the maximum h-index.',
    examples: [
      { input: 'citations = [3,0,6,1,5]', output: '3' },
      { input: 'citations = [1,3,1]', output: '1' },
      { input: 'citations = [10,8,5,4,3]', output: '4' },
    ],
    constraints: ['1 <= citations.length <= 5000', '0 <= citations[i] <= 1000'],
  },
  {
    id: 'srch-46',
    order: 46,
    slug: 'mc-srch-right-interval',
    title: 'Find Right Interval via Binary Search',
    difficulty: 'Medium',
    moduleId: 'answer-space-binary-search-2',
    iterationTag: 'Indexed Start-Time Sorting + Lower Bound',
    description:
      'Given intervals with unique start points, for each interval i find an index j such that intervals[j][0] >= intervals[i][1] and intervals[j][0] is minimized (-1 if none exists; j may equal i).',
    examples: [
      { input: 'intervals = [[1,2]]', output: '[-1]' },
      { input: 'intervals = [[3,4],[2,3],[1,2]]', output: '[-1,0,1]' },
      { input: 'intervals = [[1,4],[2,3],[3,4]]', output: '[-1,2,-1]' },
    ],
    constraints: ['1 <= intervals.length <= 2 * 10^4', 'Start points are unique'],
  },
  {
    id: 'srch-47',
    order: 47,
    slug: 'mc-srch-repair-cars',
    title: 'Minimum Time to Repair Cars',
    difficulty: 'Hard',
    moduleId: 'answer-space-binary-search-2',
    iterationTag: 'Quadratic Time Feasibility Search (floor(sqrt(t/r)))',
    description:
      'A mechanic with rank r repairs n cars in r * n^2 minutes concurrently. Given ranks and cars total, return the minimum minutes to repair all cars.',
    examples: [
      { input: 'ranks = [4,2,3,1], cars = 10', output: '16' },
      { input: 'ranks = [5,1,8], cars = 6', output: '16' },
      { input: 'ranks = [3], cars = 4', output: '48' },
    ],
    constraints: ['1 <= ranks.length <= 10^5', '1 <= ranks[i] <= 100', '1 <= cars <= 10^4'],
  },
  {
    id: 'srch-48',
    order: 48,
    slug: 'mc-srch-best-mutate-value',
    title: 'Mutated Array Sum Closest to Target',
    difficulty: 'Hard',
    moduleId: 'answer-space-binary-search-2',
    iterationTag: 'Cap-Value Monotonic Sum Distance Search',
    description:
      'Return integer value v such that capping every element > v in arr down to v makes the total array sum as close to target as possible (tie -> smaller integer v).',
    examples: [
      { input: 'arr = [4,9,3], target = 10', output: '3' },
      { input: 'arr = [2,3,5], target = 10', output: '5' },
      { input: 'arr = [60864,25176,27249,21296,20204], target = 56803', output: '11361' },
    ],
    constraints: ['1 <= arr.length <= 10^4', '1 <= arr[i], target <= 10^5'],
  },

  // =========================================================================
  // TRACK 7: Multi-Array & Order-Statistic Searching (49 - 56)
  // =========================================================================
  {
    id: 'srch-49',
    order: 49,
    slug: 'mc-srch-k-closest-elements',
    title: 'Find K Closest Elements in Sorted Array',
    difficulty: 'Medium',
    moduleId: 'multi-array-order-search',
    iterationTag: 'Sliding Window Left-Bound Binary Search',
    description:
      'Given a sorted array arr, integer k, and target x, return the k closest integers to x in ascending order (ties favor the smaller value).',
    examples: [
      { input: 'arr = [1,2,3,4,5], k = 4, x = 3', output: '[1,2,3,4]' },
      { input: 'arr = [1,2,3,4,5], k = 4, x = -1', output: '[1,2,3,4]' },
      { input: 'arr = [1,1,1,10,10,10], k = 1, x = 9', output: '[10]' },
    ],
    constraints: ['1 <= k <= arr.length <= 10^4', 'arr is sorted ascending'],
  },
  {
    id: 'srch-50',
    order: 50,
    slug: 'mc-srch-intersect-two-sorted',
    title: 'Unique Intersection of Two Sorted Arrays',
    difficulty: 'Easy',
    moduleId: 'multi-array-order-search',
    iterationTag: 'Co-Advancing Pointer / Binary Lookup',
    description:
      'Given two sorted integer arrays nums1 and nums2, return a sorted array of their unique common elements.',
    examples: [
      { input: 'nums1 = [1,2,2,4,7], nums2 = [2,2,3,7,9]', output: '[2,7]' },
      { input: 'nums1 = [1,3,5], nums2 = [2,4,6]', output: '[]' },
      { input: 'nums1 = [4,9,9], nums2 = [4,4,9]', output: '[4,9]' },
    ],
    constraints: ['1 <= nums1.length, nums2.length <= 10^4'],
  },
  {
    id: 'srch-51',
    order: 51,
    slug: 'mc-srch-common-three-sorted',
    title: 'Common Elements Across Three Sorted Arrays',
    difficulty: 'Medium',
    moduleId: 'multi-array-order-search',
    iterationTag: 'Three-Way Sorted Pointer Alignment',
    description:
      'Given three sorted integer arrays a, b, and c, return all distinct integers appearing in all three arrays in ascending order.',
    examples: [
      { input: 'a = [1,5,10,20,40,80], b = [6,7,20,80,100], c = [3,4,15,20,30,70,80,120]', output: '[20,80]' },
      { input: 'a = [1,5,5], b = [3,4,5,5,10], c = [5,5,10,20]', output: '[5]' },
      { input: 'a = [1,2], b = [3,4], c = [5,6]', output: '[]' },
    ],
    constraints: ['1 <= a.length, b.length, c.length <= 10^5'],
  },
  {
    id: 'srch-52',
    order: 52,
    slug: 'mc-srch-kth-two-sorted',
    title: 'K-th Element of Two Sorted Arrays',
    difficulty: 'Hard',
    moduleId: 'multi-array-order-search',
    iterationTag: 'Dual-Array Partition Cut Binary Search',
    description:
      'Given two sorted arrays nums1 and nums2 and 1-indexed integer k, return the k-th smallest element of the combined sorted array in O(log(min(m, n))) time.',
    examples: [
      { input: 'nums1 = [2,3,6,7,9], nums2 = [1,4,8,10], k = 5', output: '6' },
      { input: 'nums1 = [100,112,256,349,770], nums2 = [72,86,113,119,265,445,892], k = 7', output: '256' },
      { input: 'nums1 = [1,2], nums2 = [3,4], k = 1', output: '1' },
    ],
    constraints: ['1 <= nums1.length, nums2.length <= 10^4', '1 <= k <= m + n'],
  },
  {
    id: 'srch-53',
    order: 53,
    slug: 'mc-srch-missing-in-ap',
    title: 'Missing Element in Arithmetic Progression',
    difficulty: 'Medium',
    moduleId: 'multi-array-order-search',
    iterationTag: 'Expected AP Formula Search (arr[0] + m*d)',
    description:
      'Given an array arr representing an arithmetic progression of distinct elements with exactly one missing interior element, find the missing number in O(log n) time.',
    examples: [
      { input: 'arr = [2,4,8,10,12,14]', output: '6' },
      { input: 'arr = [1,6,11,21,26,31]', output: '16' },
      { input: 'arr = [10,20,40]', output: '30' },
    ],
    constraints: ['3 <= arr.length <= 10^4', 'Exactly one interior term is missing'],
  },
  {
    id: 'srch-54',
    order: 54,
    slug: 'mc-srch-missing-shifted-range',
    title: 'Missing Value in Shifted Consecutive Array',
    difficulty: 'Easy',
    moduleId: 'multi-array-order-search',
    iterationTag: 'Offset Invariant Binary Search (nums[m] - nums[0] == m)',
    description:
      'Given a sorted array nums of consecutive integers starting from nums[0] with exactly one missing interior element, return the missing integer in O(log n) time.',
    examples: [
      { input: 'nums = [5,6,8,9,10]', output: '7' },
      { input: 'nums = [100,101,102,104]', output: '103' },
      { input: 'nums = [-4,-2,-1,0]', output: '-3' },
    ],
    constraints: ['2 <= nums.length <= 10^5', 'Exactly one interior integer is missing'],
  },
  {
    id: 'srch-55',
    order: 55,
    slug: 'mc-srch-spells-potions',
    title: 'Successful Pairs of Spells and Potions',
    difficulty: 'Medium',
    moduleId: 'multi-array-order-search',
    iterationTag: 'Sort + Per-Query Lower Bound Lookup',
    description:
      'For each spell strength spells[i], return how many potions[j] produce spells[i] * potions[j] >= success.',
    examples: [
      { input: 'spells = [5,1,3], potions = [1,2,3,4,5], success = 7', output: '[4,0,3]' },
      { input: 'spells = [3,1,2], potions = [8,5,8], success = 16', output: '[2,0,2]' },
      { input: 'spells = [10], potions = [2,3,4], success = 25', output: '[2]' },
    ],
    constraints: ['1 <= spells.length, potions.length <= 10^5'],
  },
  {
    id: 'srch-56',
    order: 56,
    slug: 'mc-srch-pairs-sum-less',
    title: 'Count Pairs Whose Sum Is Less Than Target',
    difficulty: 'Easy',
    moduleId: 'multi-array-order-search',
    iterationTag: 'Sort + Lower-Bound / Squeeze Counting',
    description:
      'Given an integer array nums and target, return the number of pairs (i, j) with 0 <= i < j < nums.length and nums[i] + nums[j] < target.',
    examples: [
      { input: 'nums = [-1,1,2,3,1], target = 2', output: '3' },
      { input: 'nums = [-6,2,5,-2,-7,-1,3], target = -2', output: '10' },
      { input: 'nums = [1,2,3], target = 10', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^4 <= nums[i], target <= 10^4'],
  },

  // =========================================================================
  // TRACK 8: 2D Matrix & Value-Space Searching (57 - 64)
  // =========================================================================
  {
    id: 'srch-57',
    order: 57,
    slug: 'mc-srch-sorted-matrix-1',
    title: 'Search Strictly Sorted 2D Matrix',
    difficulty: 'Medium',
    moduleId: 'matrix-2d-search',
    iterationTag: 'Flattened 1D-Mapped Matrix Binary Search',
    description:
      'Given an m x n matrix where each row is sorted and row[i][0] > row[i-1][n-1], search for target in O(log(m * n)) time.',
    examples: [
      { input: 'matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3', output: 'true' },
      { input: 'matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 13', output: 'false' },
      { input: 'matrix = [[5]], target = 5', output: 'true' },
    ],
    constraints: ['1 <= m, n <= 100', 'Globally row-major sorted matrix'],
  },
  {
    id: 'srch-58',
    order: 58,
    slug: 'mc-srch-count-negatives-matrix',
    title: 'Count Negative Numbers in Sorted Matrix',
    difficulty: 'Easy',
    moduleId: 'matrix-2d-search',
    iterationTag: 'Staircase / Row Lower-Bound Count',
    description:
      'Given an m x n matrix grid sorted non-increasing both row-wise and column-wise, count the total number of negative numbers in grid.',
    examples: [
      { input: 'grid = [[4,3,2,-1],[3,2,1,-1],[1,1,-1,-2],[-1,-1,-2,-3]]', output: '8' },
      { input: 'grid = [[3,2],[1,0]]', output: '0' },
      { input: 'grid = [[-1]]', output: '1' },
    ],
    constraints: ['1 <= m, n <= 100'],
  },
  {
    id: 'srch-59',
    order: 59,
    slug: 'mc-srch-row-max-ones',
    title: 'Row With Maximum 1s in Binary Matrix',
    difficulty: 'Medium',
    moduleId: 'matrix-2d-search',
    iterationTag: 'First-One Row Binary Search + Staircase',
    description:
      'Given a binary matrix mat where each row is sorted in non-decreasing order (0s before 1s), return the smallest 0-based row index having the maximum number of 1s, or -1 if no 1 exists.',
    examples: [
      { input: 'mat = [[0,1,1,1],[0,0,1,1],[1,1,1,1],[0,0,0,0]]', output: '2' },
      { input: 'mat = [[0,0],[1,1]]', output: '1' },
      { input: 'mat = [[0,0],[0,0]]', output: '-1' },
    ],
    constraints: ['1 <= m, n <= 1000', 'Each row is sorted non-decreasing'],
  },
  {
    id: 'srch-60',
    order: 60,
    slug: 'mc-srch-find-coords-matrix',
    title: 'Find Target Coordinates [r, c] in 2D Matrix',
    difficulty: 'Medium',
    moduleId: 'matrix-2d-search',
    iterationTag: 'Saddleback Top-Right Elimination Search',
    description:
      'Given a matrix of distinct elements where each row and each column is strictly ascending, return [row, col] of target, or [-1, -1] if target does not exist.',
    examples: [
      { input: 'matrix = [[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]], target = 9', output: '[2,2]' },
      { input: 'matrix = [[1,4,7,11],[2,5,8,12],[3,6,9,16]], target = 15', output: '[-1,-1]' },
      { input: 'matrix = [[10]], target = 10', output: '[0,0]' },
    ],
    constraints: ['1 <= m, n <= 300', 'Rows and columns are strictly ascending'],
  },
  {
    id: 'srch-61',
    order: 61,
    slug: 'mc-srch-k-weakest-rows',
    title: 'K Weakest Rows in a Binary Matrix',
    difficulty: 'Easy',
    moduleId: 'matrix-2d-search',
    iterationTag: 'Binary-Search Count + Tie-Break Sort',
    description:
      'Each row contains 1s followed by 0s. Row i is weaker than row j if it has fewer 1s (or equal 1s with i < j). Return indices of the k weakest rows from weakest to strongest.',
    examples: [
      { input: 'mat = [[1,1,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,1,0,0,0],[1,1,1,1,1]], k = 3', output: '[2,0,3]' },
      { input: 'mat = [[1,0,0,0],[1,1,1,1],[1,0,0,0],[1,0,0,0]], k = 2', output: '[0,2]' },
      { input: 'mat = [[1,1],[1,0]], k = 2', output: '[1,0]' },
    ],
    constraints: ['2 <= m, n <= 100', '1 <= k <= m'],
  },
  {
    id: 'srch-62',
    order: 62,
    slug: 'mc-srch-median-row-matrix',
    title: 'Median in Row-Wise Sorted Matrix',
    difficulty: 'Hard',
    moduleId: 'matrix-2d-search',
    iterationTag: 'Value-Range Binary Search + Row Upper Bound',
    description:
      'Given a row-wise sorted matrix with odd number of rows and odd number of columns (total elements odd), find the median element using value-space binary search.',
    examples: [
      { input: 'matrix = [[1,3,5],[2,6,9],[3,6,9]]', output: '5' },
      { input: 'matrix = [[1],[2],[3]]', output: '2' },
      { input: 'matrix = [[1,2,3,4,5]]', output: '3' },
    ],
    constraints: ['rows and cols are both odd', 'Each row is sorted non-decreasing'],
  },
  {
    id: 'srch-63',
    order: 63,
    slug: 'mc-srch-kth-smallest-matrix',
    title: 'K-th Smallest Element in Sorted Matrix',
    difficulty: 'Hard',
    moduleId: 'matrix-2d-search',
    iterationTag: 'Value-Range Search + Matrix Staircase Counting',
    description:
      'Given an n x n matrix where rows and columns are sorted ascending, return the k-th smallest element in sorted order (1-indexed).',
    examples: [
      { input: 'matrix = [[1,5,9],[10,11,13],[12,13,15]], k = 8', output: '13' },
      { input: 'matrix = [[-5]], k = 1', output: '-5' },
      { input: 'matrix = [[1,2],[1,3]], k = 2', output: '1' },
    ],
    constraints: ['1 <= n <= 300', '1 <= k <= n^2'],
  },
  {
    id: 'srch-64',
    order: 64,
    slug: 'mc-srch-common-all-rows',
    title: 'Smallest Common Element in All Matrix Rows',
    difficulty: 'Medium',
    moduleId: 'matrix-2d-search',
    iterationTag: 'Candidate Sweep + Per-Row Binary Search',
    description:
      'Given an m x n matrix where every row is sorted in non-decreasing order, find the smallest element present in every row, or return -1 if no common element exists.',
    examples: [
      { input: 'mat = [[1,2,3,4,5],[2,4,5,8,10],[3,5,7,9,11],[1,3,5,7,9]]', output: '5' },
      { input: 'mat = [[1,2,3],[4,5,6]]', output: '-1' },
      { input: 'mat = [[10,20,30],[5,10,30],[10,15,30]]', output: '10' },
    ],
    constraints: ['1 <= m, n <= 500', 'Each row is sorted in non-decreasing order'],
  },
];
