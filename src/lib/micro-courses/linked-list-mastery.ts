import type { CourseModule, CourseProblem, MicroCourse } from './types';

export const LINKED_LIST_MODULES: CourseModule[] = [
  {
    id: 'll-core-traversal',
    order: 1,
    title: 'Pointer Scans, Searching & Reversals',
    iterationFocus: 'Sequential node traversal, value search, fast/slow midpoint & sub-range reversal',
    problemCount: 9,
  },
  {
    id: 'll-merge-cycle',
    order: 2,
    title: 'Merging, Splitting & List Restructuring',
    iterationFocus: 'Two-list & K-way merging, parity grouping, k-group flip, cyclic rotation & half-fold reorder',
    problemCount: 9,
  },
  {
    id: 'll-apps-prior',
    order: 3,
    title: 'Applications on Arrays, Strings, Stack & Queue',
    iterationFocus: 'List merge-sort, string-carry addition, stack-based forward addition, monotonic stack NGE & prefix zero-sum drop',
    problemCount: 9,
  },
  {
    id: 'll-apps-advanced',
    order: 4,
    title: 'Advanced Node Manipulations & Matrix Hybrid',
    iterationFocus: 'Insertion sort on nodes, splice-in-between, critical extrema, GCD node weaving & array-filtered node deletion',
    problemCount: 8,
  },
];

export const LINKED_LIST_PROBLEMS: CourseProblem[] = [
  // TRACK 1
  {
    id: 'll-01', order: 1, slug: 'mc-ll-length', title: 'Length of Linked List', difficulty: 'Easy',
    moduleId: 'll-core-traversal', iterationTag: 'Head-to-Null Pointer Loop',
    description: 'Given the head of a singly linked list, return the number of nodes in the list.',
    examples: [
      { input: 'head = [1,2,3,4,5]', output: '5' },
      { input: 'head = [10]', output: '1' },
      { input: 'head = []', output: '0' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'll-02', order: 2, slug: 'mc-ll-search-index', title: 'Search Target Index in Linked List', difficulty: 'Easy',
    moduleId: 'll-core-traversal', iterationTag: 'Sequential Node Search',
    description: 'Given head and target, return the 0-based position of the first node whose val equals target, or -1.',
    examples: [
      { input: 'head = [4,7,2,9,2], target = 2', output: '2' },
      { input: 'head = [1,3,5], target = 8', output: '-1' },
      { input: 'head = [], target = 5', output: '-1' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'll-03', order: 3, slug: 'mc-ll-middle-node', title: 'Middle Node of Linked List', difficulty: 'Easy',
    moduleId: 'll-core-traversal', iterationTag: 'Slow / Fast Tortoise-Hare Pointers',
    description: 'Return the middle node of the linked list (if two middle nodes exist, return the second one).',
    examples: [
      { input: 'head = [1,2,3,4,5]', output: '[3,4,5]' },
      { input: 'head = [1,2,3,4,5,6]', output: '[4,5,6]' },
      { input: 'head = [7]', output: '[7]' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'll-04', order: 4, slug: 'mc-ll-reverse', title: 'Reverse Linked List Iteratively', difficulty: 'Easy',
    moduleId: 'll-core-traversal', iterationTag: '3-Pointer Link Flip (prev, curr, next)',
    description: 'Reverse a singly linked list in-place and return the new head.',
    examples: [
      { input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]' },
      { input: 'head = [1,2]', output: '[2,1]' },
      { input: 'head = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 5000'],
  },
  {
    id: 'll-05', order: 5, slug: 'mc-ll-reverse-between', title: 'Reverse Linked List II (Range [left, right])', difficulty: 'Medium',
    moduleId: 'll-core-traversal', iterationTag: 'Dummy Prehead + In-Place Head Insertion',
    description: 'Reverse nodes from 1-indexed position left to position right in one pass and return the modified list.',
    examples: [
      { input: 'head = [1,2,3,4,5], left = 2, right = 4', output: '[1,4,3,2,5]' },
      { input: 'head = [5], left = 1, right = 1', output: '[5]' },
      { input: 'head = [1,2,3], left = 1, right = 3', output: '[3,2,1]' },
    ],
    constraints: ['1 <= left <= right <= n'],
  },
  {
    id: 'll-06', order: 6, slug: 'mc-ll-remove-elements', title: 'Remove All Matching Linked List Elements', difficulty: 'Easy',
    moduleId: 'll-core-traversal', iterationTag: 'Sentinel Dummy + Bypass Re-Link',
    description: 'Delete every node whose value equals val and return the new head.',
    examples: [
      { input: 'head = [1,2,6,3,4,5,6], val = 6', output: '[1,2,3,4,5]' },
      { input: 'head = [], val = 1', output: '[]' },
      { input: 'head = [7,7,7,7], val = 7', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'll-07', order: 7, slug: 'mc-ll-remove-nth-end', title: 'Remove N-th Node From End of List', difficulty: 'Medium',
    moduleId: 'll-core-traversal', iterationTag: 'Fixed-Gap Dual Pointer (N Steps Ahead)',
    description: 'Remove the n-th node from the end in one pass and return the head.',
    examples: [
      { input: 'head = [1,2,3,4,5], n = 2', output: '[1,2,3,5]' },
      { input: 'head = [1], n = 1', output: '[]' },
      { input: 'head = [1,2], n = 1', output: '[1]' },
    ],
    constraints: ['1 <= n <= length <= 1000'],
  },
  {
    id: 'll-08', order: 8, slug: 'mc-ll-palindrome', title: 'Palindrome Linked List', difficulty: 'Easy',
    moduleId: 'll-core-traversal', iterationTag: 'Midpoint Split + Second-Half Reverse',
    description: 'Return true if the linked list values form a palindrome using O(1) extra pointer memory.',
    examples: [
      { input: 'head = [1,2,2,1]', output: 'true' },
      { input: 'head = [1,2]', output: 'false' },
      { input: 'head = [1,2,3,2,1]', output: 'true' },
    ],
    constraints: ['1 <= nodes <= 10^5'],
  },
  {
    id: 'll-09', order: 9, slug: 'mc-ll-dedup-all', title: 'Remove All Duplicates From Sorted List II', difficulty: 'Medium',
    moduleId: 'll-core-traversal', iterationTag: 'Lookahead Streak Skip With Dummy',
    description: 'Given a sorted linked list, delete ALL nodes that have duplicate values, keeping only strictly distinct numbers.',
    examples: [
      { input: 'head = [1,2,3,3,4,4,5]', output: '[1,2,5]' },
      { input: 'head = [1,1,1,2,3]', output: '[2,3]' },
      { input: 'head = [1,1,2,2]', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 1000'],
  },

  // TRACK 2
  {
    id: 'll-10', order: 10, slug: 'mc-ll-merge-two', title: 'Merge Two Sorted Linked Lists', difficulty: 'Easy',
    moduleId: 'll-merge-cycle', iterationTag: 'Tail-Splice Sorted Merge',
    description: 'Merge two ascending sorted linked lists into a single sorted linked list by splicing nodes.',
    examples: [
      { input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' },
      { input: 'list1 = [], list2 = []', output: '[]' },
      { input: 'list1 = [], list2 = [0]', output: '[0]' },
    ],
    constraints: ['0 <= list length <= 1000'],
  },
  {
    id: 'll-11', order: 11, slug: 'mc-ll-merge-k', title: 'Merge K Sorted Linked Lists', difficulty: 'Hard',
    moduleId: 'll-merge-cycle', iterationTag: 'Divide-and-Conquer Pairwise / Heap Merge',
    description: 'Merge an array of k ascending sorted linked lists into one sorted linked list.',
    examples: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
      { input: 'lists = []', output: '[]' },
      { input: 'lists = [[]]', output: '[]' },
    ],
    constraints: ['0 <= k <= 10^4'],
  },
  {
    id: 'll-12', order: 12, slug: 'mc-ll-binary-to-int', title: 'Convert Binary Number in Linked List to Integer', difficulty: 'Easy',
    moduleId: 'll-merge-cycle', iterationTag: 'Horner Bit-Shift Accumulation (res * 2 + val)',
    description: 'Nodes represent binary bits from most significant to least significant. Return the decimal integer value.',
    examples: [
      { input: 'head = [1,0,1]', output: '5' },
      { input: 'head = [0]', output: '0' },
      { input: 'head = [1,1,1,1]', output: '15' },
    ],
    constraints: ['1 <= length <= 30'],
  },
  {
    id: 'll-13', order: 13, slug: 'mc-ll-odd-even', title: 'Odd-Even Position Linked List', difficulty: 'Medium',
    moduleId: 'll-merge-cycle', iterationTag: 'Dual Odd/Even Alternating Chains',
    description: 'Group all 1st, 3rd, 5th... nodes followed by all 2nd, 4th, 6th... nodes while preserving relative order in O(1) space.',
    examples: [
      { input: 'head = [1,2,3,4,5]', output: '[1,3,5,2,4]' },
      { input: 'head = [2,1,3,5,6,4,7]', output: '[2,3,6,7,1,5,4]' },
      { input: 'head = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 10^4'],
  },
  {
    id: 'll-14', order: 14, slug: 'mc-ll-partition', title: 'Partition List Around Pivot X', difficulty: 'Medium',
    moduleId: 'll-merge-cycle', iterationTag: 'Before-Chain / After-Chain Concatenation',
    description: 'Partition list so all nodes < x appear before nodes >= x, preserving relative order inside both partitions.',
    examples: [
      { input: 'head = [1,4,3,2,5,2], x = 3', output: '[1,2,2,4,3,5]' },
      { input: 'head = [2,1], x = 2', output: '[1,2]' },
      { input: 'head = [], x = 0', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 200'],
  },
  {
    id: 'll-15', order: 15, slug: 'mc-ll-swap-pairs', title: 'Swap Nodes in Adjacent Pairs', difficulty: 'Medium',
    moduleId: 'll-merge-cycle', iterationTag: 'Pairwise Link Rewiring',
    description: 'Swap every two adjacent nodes without modifying node values, and return the new head.',
    examples: [
      { input: 'head = [1,2,3,4]', output: '[2,1,4,3]' },
      { input: 'head = []', output: '[]' },
      { input: 'head = [1]', output: '[1]' },
    ],
    constraints: ['0 <= nodes <= 100'],
  },
  {
    id: 'll-16', order: 16, slug: 'mc-ll-reverse-k-group', title: 'Reverse Nodes in k-Group', difficulty: 'Hard',
    moduleId: 'll-merge-cycle', iterationTag: 'Block Count Check + Segment Reverse Splice',
    description: 'Reverse nodes k at a time; if fewer than k nodes remain at the end, leave those trailing nodes as-is.',
    examples: [
      { input: 'head = [1,2,3,4,5], k = 2', output: '[2,1,4,3,5]' },
      { input: 'head = [1,2,3,4,5], k = 3', output: '[3,2,1,4,5]' },
      { input: 'head = [1,2,3,4], k = 4', output: '[4,3,2,1]' },
    ],
    constraints: ['1 <= k <= nodes <= 5000'],
  },
  {
    id: 'll-17', order: 17, slug: 'mc-ll-rotate-right', title: 'Rotate Linked List Right by K', difficulty: 'Medium',
    moduleId: 'll-merge-cycle', iterationTag: 'Form Circular Tail -> Break At n - (k % n)',
    description: 'Connect tail to head to form a ring, then break k % n steps back to rotate right by k places.',
    examples: [
      { input: 'head = [1,2,3,4,5], k = 2', output: '[4,5,1,2,3]' },
      { input: 'head = [0,1,2], k = 4', output: '[2,0,1]' },
      { input: 'head = [], k = 3', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 500', '0 <= k <= 10^9'],
  },
  {
    id: 'll-18', order: 18, slug: 'mc-ll-reorder', title: 'Reorder List (L0 -> Ln -> L1 -> Ln-1)', difficulty: 'Medium',
    moduleId: 'll-merge-cycle', iterationTag: 'Midpoint + Reverse + Alternating Zip',
    description: 'Fold a linked list in-place so nodes interleave from front and reversed back.',
    examples: [
      { input: 'head = [1,2,3,4]', output: '[1,4,2,3]' },
      { input: 'head = [1,2,3,4,5]', output: '[1,5,2,4,3]' },
      { input: 'head = [1]', output: '[1]' },
    ],
    constraints: ['1 <= nodes <= 5 * 10^4'],
  },

  // TRACK 3: Applications on Prior Topics (Arrays, Strings, Stack & Queue)
  {
    id: 'll-19', order: 19, slug: 'mc-ll-sort-list', title: 'Sort Linked List (O(n log n) Merge Sort)', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: 'Fast/Slow Split + Recursive Node Merge',
    description: 'Apply array merge-sort principles directly to linked nodes to sort head in O(n log n) time.',
    examples: [
      { input: 'head = [4,2,1,3]', output: '[1,2,3,4]' },
      { input: 'head = [-1,5,3,4,0]', output: '[-1,0,3,4,5]' },
      { input: 'head = []', output: '[]' },
    ],
    constraints: ['0 <= nodes <= 5 * 10^4'],
  },
  {
    id: 'll-20', order: 20, slug: 'mc-ll-add-two-reverse', title: 'Add Two Numbers (Reverse-Digit Lists)', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: 'String-Math Digit Carry Over Linked Nodes',
    description: 'Two non-negative integers are stored in reverse digit order in l1 and l2. Add them node-by-node with carry and return the sum list.',
    examples: [
      { input: 'l1 = [2,4,3], l2 = [5,6,4]', output: '[7,0,8]' },
      { input: 'l1 = [0], l2 = [0]', output: '[0]' },
      { input: 'l1 = [9,9,9,9,9,9,9], l2 = [9,9,9,9]', output: '[8,9,9,9,0,0,0,1]' },
    ],
    constraints: ['1 <= nodes <= 100'],
  },
  {
    id: 'll-21', order: 21, slug: 'mc-ll-add-two-forward', title: 'Add Two Numbers II (Forward Order + Stack)', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: 'Dual Stack + Head-Insert Carry Build',
    description: 'Digits are stored in most-significant-first order. Push both lists onto stacks, sum with carry, and construct the forward result list.',
    examples: [
      { input: 'l1 = [7,2,4,3], l2 = [5,6,4]', output: '[7,8,0,7]' },
      { input: 'l1 = [2,4,3], l2 = [5,6,4]', output: '[8,0,7]' },
      { input: 'l1 = [0], l2 = [0]', output: '[0]' },
    ],
    constraints: ['1 <= nodes <= 100'],
  },
  {
    id: 'll-22', order: 22, slug: 'mc-ll-next-greater-node', title: 'Next Greater Node (Monotonic Stack Application)', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: 'Linked List -> Array + Decreasing Index Stack',
    description: 'For each node i in linked list head, find the value of the first subsequent node strictly greater than it (0 if none) using a monotonic stack.',
    examples: [
      { input: 'head = [2,1,5]', output: '[5,5,0]' },
      { input: 'head = [2,7,4,3,5]', output: '[7,0,5,5,0]' },
      { input: 'head = [1,7,5,1,9,2,5,1]', output: '[7,9,9,9,0,5,0,0]' },
    ],
    constraints: ['1 <= nodes <= 10^4'],
  },
  {
    id: 'll-23', order: 23, slug: 'mc-ll-remove-zero-sum', title: 'Remove Zero-Sum Sublists (Prefix Sum Hash)', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: 'Array Prefix-Sum Map Applied to Nodes',
    description: 'Repeatedly delete contiguous sequences of nodes that sum to 0 until no zero-sum sublist remains.',
    examples: [
      { input: 'head = [1,2,-3,3,1]', output: '[3,1]' },
      { input: 'head = [1,2,3,-3,4]', output: '[1,2,4]' },
      { input: 'head = [1,2,3,-3,-2]', output: '[1]' },
    ],
    constraints: ['1 <= nodes <= 1000'],
  },
  {
    id: 'll-24', order: 24, slug: 'mc-ll-double-number', title: 'Double Number in Linked List', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: 'Reverse/Lookahead Carry Propagation',
    description: 'Double the non-negative integer represented in forward order by linked list head and return the resulting list.',
    examples: [
      { input: 'head = [1,8,9]', output: '[3,7,8]' },
      { input: 'head = [9,9,9]', output: '[1,9,9,8]' },
      { input: 'head = [0]', output: '[0]' },
    ],
    constraints: ['1 <= nodes <= 10^4'],
  },
  {
    id: 'll-25', order: 25, slug: 'mc-ll-twin-sum', title: 'Maximum Twin Sum of Linked List', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: 'Half-Reverse + Symmetric Two-Pointer Sum',
    description: 'In even-length list of size n, twin sum at i is val[i] + val[n - 1 - i]. Return the maximum twin sum.',
    examples: [
      { input: 'head = [5,4,2,1]', output: '6' },
      { input: 'head = [4,2,2,3]', output: '7' },
      { input: 'head = [1,100000]', output: '100001' },
    ],
    constraints: ['2 <= nodes <= 10^5', 'nodes count is even'],
  },
  {
    id: 'll-26', order: 26, slug: 'mc-ll-remove-greater-right', title: 'Remove Nodes Greater to Right (Monotonic List)', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: 'Monotonic Stack / Reverse Suffix Max Filter',
    description: 'Remove every node that has a node with a strictly greater value anywhere to its right.',
    examples: [
      { input: 'head = [5,2,13,3,8]', output: '[13,8]' },
      { input: 'head = [1,1,1,1]', output: '[1,1,1,1]' },
      { input: 'head = [1,2,3,4,5]', output: '[5]' },
    ],
    constraints: ['1 <= nodes <= 10^5'],
  },
  {
    id: 'll-27', order: 27, slug: 'mc-ll-spiral-matrix-iv', title: 'Spiral Matrix IV From Linked List', difficulty: 'Medium',
    moduleId: 'll-apps-prior', iterationTag: '2D Array Spiral Boundary Walk Fed By List',
    description: 'Populate an m x n matrix in clockwise spiral order using values from linked list head; fill remaining empty cells with -1.',
    examples: [
      { input: 'm = 3, n = 5, head = [3,0,2,6,8,1,7,9,4,2,5,5,0]', output: '[[3,0,2,6,8],[5,0,-1,-1,1],[5,2,4,9,7]]' },
      { input: 'm = 1, n = 4, head = [0,1,2]', output: '[[0,1,2,-1]]' },
      { input: 'm = 2, n = 2, head = [1,2,3,4]', output: '[[1,2],[4,3]]' },
    ],
    constraints: ['1 <= m, n <= 200'],
  },

  // TRACK 4
  {
    id: 'll-28', order: 28, slug: 'mc-ll-insertion-sort', title: 'Insertion Sort on Linked List', difficulty: 'Medium',
    moduleId: 'll-apps-advanced', iterationTag: 'Sorted Prefix Pointer Insertion',
    description: 'Sort a singly linked list in ascending order by detaching nodes and inserting each into its sorted prefix slot.',
    examples: [
      { input: 'head = [4,2,1,3]', output: '[1,2,3,4]' },
      { input: 'head = [-1,5,3,4,0]', output: '[-1,0,3,4,5]' },
      { input: 'head = [1]', output: '[1]' },
    ],
    constraints: ['0 <= nodes <= 5000'],
  },
  {
    id: 'll-29', order: 29, slug: 'mc-ll-merge-in-between', title: 'Merge In Between Linked Lists [a..b]', difficulty: 'Medium',
    moduleId: 'll-apps-advanced', iterationTag: 'Range Pointer Splicing',
    description: 'Remove nodes at 0-based indices a through b in list1 and splice list2 directly in their place.',
    examples: [
      { input: 'list1 = [10,1,13,6,9,5], a = 3, b = 4, list2 = [1000000,1000001,1000002]', output: '[10,1,13,1000000,1000001,1000002,5]' },
      { input: 'list1 = [0,1,2,3,4,5,6], a = 2, b = 5, list2 = [100,101]', output: '[0,1,100,101,6]' },
      { input: 'list1 = [1,2,3], a = 1, b = 1, list2 = [9]', output: '[1,9,3]' },
    ],
    constraints: ['0 <= a <= b < list1.length'],
  },
  {
    id: 'll-30', order: 30, slug: 'mc-ll-swap-kth-nodes', title: 'Swap K-th Node From Start & K-th From End', difficulty: 'Medium',
    moduleId: 'll-apps-advanced', iterationTag: 'One-Pass Lead Pointer Swap',
    description: 'Swap the values of the k-th node from the beginning and k-th node from the end (1-indexed).',
    examples: [
      { input: 'head = [1,2,3,4,5], k = 2', output: '[1,4,3,2,5]' },
      { input: 'head = [7,9,6,6,7,8,3,0,9,5], k = 5', output: '[7,9,6,6,8,7,3,0,9,5]' },
      { input: 'head = [1], k = 1', output: '[1]' },
    ],
    constraints: ['1 <= k <= nodes <= 10^5'],
  },
  {
    id: 'll-31', order: 31, slug: 'mc-ll-critical-points', title: 'Min & Max Distance Between Critical Points', difficulty: 'Medium',
    moduleId: 'll-apps-advanced', iterationTag: 'Local Extrema Index Tracking',
    description: 'A critical point is a strict local min or max. Return [minDistance, maxDistance] between distinct critical points, or [-1, -1] if fewer than 2 exist.',
    examples: [
      { input: 'head = [3,1]', output: '[-1,-1]' },
      { input: 'head = [5,3,1,2,5,1,2]', output: '[1,3]' },
      { input: 'head = [1,3,2,2,3,2,2,2,7]', output: '[3,3]' },
    ],
    constraints: ['2 <= nodes <= 10^5'],
  },
  {
    id: 'll-32', order: 32, slug: 'mc-ll-merge-between-zeros', title: 'Merge Nodes Between Zeros', difficulty: 'Medium',
    moduleId: 'll-apps-advanced', iterationTag: 'Zero-Delimited Segment Accumulator',
    description: 'Starting and ending with 0 nodes, merge every sequence between adjacent 0s into a single node holding their sum (drop all 0 nodes).',
    examples: [
      { input: 'head = [0,3,1,0,4,5,2,0]', output: '[4,11]' },
      { input: 'head = [0,1,0,3,0,2,2,0]', output: '[1,3,4]' },
      { input: 'head = [0,5,0]', output: '[5]' },
    ],
    constraints: ['3 <= nodes <= 2 * 10^5'],
  },
  {
    id: 'll-33', order: 33, slug: 'mc-ll-insert-gcd', title: 'Insert GCD Nodes Between Adjacent Pairs', difficulty: 'Medium',
    moduleId: 'll-apps-advanced', iterationTag: 'Adjacent Euclidean Insertion',
    description: 'Between every adjacent pair of nodes in head, insert a new node with value gcd(curr.val, next.val).',
    examples: [
      { input: 'head = [18,6,10,3]', output: '[18,6,6,2,10,1,3]' },
      { input: 'head = [7]', output: '[7]' },
      { input: 'head = [12,8]', output: '[12,4,8]' },
    ],
    constraints: ['1 <= nodes <= 5000'],
  },
  {
    id: 'll-34', order: 34, slug: 'mc-ll-delete-middle', title: 'Delete Middle Node of Linked List', difficulty: 'Medium',
    moduleId: 'll-apps-advanced', iterationTag: 'Slow Predecessor Pointer Bypass',
    description: 'Delete the floor(n / 2)-th (0-indexed) middle node from head and return the resulting list.',
    examples: [
      { input: 'head = [1,3,4,7,1,2,6]', output: '[1,3,4,1,2,6]' },
      { input: 'head = [1,2,3,4]', output: '[1,2,4]' },
      { input: 'head = [2,1]', output: '[2]' },
    ],
    constraints: ['1 <= nodes <= 10^5'],
  },
  {
    id: 'll-35', order: 35, slug: 'mc-ll-modified-remove-arr', title: 'Delete Linked Nodes Present in Array', difficulty: 'Medium',
    moduleId: 'll-apps-advanced', iterationTag: 'HashSet / Binary Search Filter on Nodes',
    description: 'Given integer array nums and linked list head, remove all nodes whose values appear in nums.',
    examples: [
      { input: 'nums = [1,2,3], head = [1,2,3,4,5]', output: '[4,5]' },
      { input: 'nums = [1], head = [1,2,1,2,1,2]', output: '[2,2,2]' },
      { input: 'nums = [5], head = [1,2,3,4]', output: '[1,2,3,4]' },
    ],
    constraints: ['1 <= nums.length, nodes <= 10^5'],
  },
];

export const LINKED_LIST_MASTERY_COURSE: MicroCourse = {
  id: 'course-linked-list-mastery',
  slug: 'linked-list-mastery',
  title: 'Linked Lists & Cross-Topic Applications',
  subtitle: 'Zero theory filler — 35 linked list problems covering pointers, merging, and direct applications on arrays, searching, strings, stacks & queues.',
  kind: 'series',
  totalProblems: LINKED_LIST_PROBLEMS.length,
  modules: LINKED_LIST_MODULES,
  problems: LINKED_LIST_PROBLEMS,
};
