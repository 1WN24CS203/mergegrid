import type { CourseModule, CourseProblem, MicroCourse } from './types';

export const QUEUE_MODULES: CourseModule[] = [
  {
    id: 'que-simulation',
    order: 1,
    title: 'FIFO Queues, Circular Rings & Scheduling',
    iterationFocus: 'Circular rotation, ticket round-robin, reverse-reveal queue simulation, recent time window & cooldown queues',
    problemCount: 8,
  },
  {
    id: 'que-monotonic-deque',
    order: 2,
    title: 'Monotonic Deque & Sliding Window Extremes',
    iterationFocus: 'O(n) sliding min/max, prefix-sum monotonic deque, bounded jump DP & max-diff double-deque windows',
    problemCount: 8,
  },
  {
    id: 'que-multi-bfs',
    order: 3,
    title: 'Multi-Source Queue Waves & Level BFS',
    iterationFocus: 'Simultaneous multi-seed BFS layers, 4-dir / 8-dir shortest grid steps, teleport queues & board BFS',
    problemCount: 8,
  },
];

export const QUEUE_PROBLEMS: CourseProblem[] = [
  {
    id: 'que-01', order: 1, slug: 'mc-que-unable-lunch', title: 'Students Unable to Eat Lunch', difficulty: 'Easy',
    moduleId: 'que-simulation', iterationTag: 'Circular Queue vs Stack Match',
    description: 'Students wait in a FIFO queue preferring 0 or 1, while sandwiches sit on a stack. Front student rotates back if mismatched until deadlock. Return count unable to eat.',
    examples: [
      { input: 'students = [1,1,0,0], sandwiches = [0,1,0,1]', output: '0' },
      { input: 'students = [1,1,1,0,0,1], sandwiches = [1,0,0,0,1,1]', output: '3' },
      { input: 'students = [0,0], sandwiches = [1,1]', output: '2' },
    ],
    constraints: ['1 <= students.length == sandwiches.length <= 100'],
  },
  {
    id: 'que-02', order: 2, slug: 'mc-que-buy-tickets', title: 'Time Needed to Buy Tickets', difficulty: 'Easy',
    moduleId: 'que-simulation', iterationTag: 'Round-Robin Queue Contribution',
    description: 'Person i wants tickets[i] tickets taking 1s per pass before re-queuing at the back. Return total seconds until person k buys all their tickets.',
    examples: [
      { input: 'tickets = [2,3,2], k = 2', output: '6' },
      { input: 'tickets = [5,1,1,1], k = 0', output: '8' },
      { input: 'tickets = [1,1,1], k = 1', output: '2' },
    ],
    constraints: ['1 <= tickets.length <= 100', '0 <= k < tickets.length'],
  },
  {
    id: 'que-03', order: 3, slug: 'mc-que-reveal-cards', title: 'Reveal Cards In Increasing Order', difficulty: 'Medium',
    moduleId: 'que-simulation', iterationTag: 'Index-Queue Draw-Then-Move-Back',
    description: 'Order deck so repeatedly taking top card and moving next card to bottom reveals cards in strictly ascending order.',
    examples: [
      { input: 'deck = [17,13,11,2,3,5,7]', output: '[2,13,3,11,5,17,7]' },
      { input: 'deck = [1,1000]', output: '[1,1000]' },
      { input: 'deck = [5]', output: '[5]' },
    ],
    constraints: ['1 <= deck.length <= 1000'],
  },
  {
    id: 'que-04', order: 4, slug: 'mc-que-josephus', title: 'Find Winner of Circular Game (Josephus)', difficulty: 'Medium',
    moduleId: 'que-simulation', iterationTag: 'Circular Queue Elimination / Modulo Recurrence',
    description: 'n friends numbered 1..n sit in a circle; starting at 1, count k steps clockwise and eliminate the k-th friend until 1 remains. Return the winner.',
    examples: [
      { input: 'n = 5, k = 2', output: '3' },
      { input: 'n = 6, k = 5', output: '1' },
      { input: 'n = 1, k = 1', output: '1' },
    ],
    constraints: ['1 <= k <= n <= 500'],
  },
  {
    id: 'que-05', order: 5, slug: 'mc-que-recent-calls', title: 'Recent Calls Count Per Ping', difficulty: 'Easy',
    moduleId: 'que-simulation', iterationTag: 'Sliding Time-Window FIFO Queue',
    description: 'Given strictly increasing ping timestamps, return for each timestamp how many pings occurred in [t - windowSize, t].',
    examples: [
      { input: 'timestamps = [1,100,3001,3002], windowSize = 3000', output: '[1,2,3,3]' },
      { input: 'timestamps = [1,2,3,100], windowSize = 5', output: '[1,2,3,1]' },
      { input: 'timestamps = [50], windowSize = 10', output: '[1]' },
    ],
    constraints: ['1 <= timestamps.length <= 10^4'],
  },
  {
    id: 'que-06', order: 6, slug: 'mc-que-moving-avg', title: 'Moving Floor Average From Data Array', difficulty: 'Easy',
    moduleId: 'que-simulation', iterationTag: 'Bounded Capacity Circular Queue Sum',
    description: 'Process nums sequentially with a queue of max capacity size, returning floor(windowSum / currentCount) after each push.',
    examples: [
      { input: 'nums = [1,10,3,5], size = 3', output: '[1,5,4,6]' },
      { input: 'nums = [4,8,12], size = 2', output: '[4,6,10]' },
      { input: 'nums = [10], size = 1', output: '[10]' },
    ],
    constraints: ['1 <= size <= 1000', '1 <= nums.length <= 10^4'],
  },
  {
    id: 'que-07', order: 7, slug: 'mc-que-dota2-senate', title: 'Dota2 Senate Round Voting Queue', difficulty: 'Medium',
    moduleId: 'que-simulation', iterationTag: 'Dual Index-Queue Re-Enqueue Simulation',
    description: 'Radiant (R) and Dire (D) senators ban opposing senators greedily in cyclic rounds. Return "Radiant" or "Dire" for the surviving party.',
    examples: [
      { input: 'senate = "RD"', output: '"Radiant"' },
      { input: 'senate = "RDD"', output: '"Dire"' },
      { input: 'senate = "DDRRR"', output: '"Dire"' },
    ],
    constraints: ['1 <= senate.length <= 10^4'],
  },
  {
    id: 'que-08', order: 8, slug: 'mc-que-task-scheduler', title: 'CPU Task Scheduler With Cooldown N', difficulty: 'Medium',
    moduleId: 'que-simulation', iterationTag: 'Cooldown Queue + Max-Count Formula',
    description: 'Given uppercase task string and cooldown n between identical tasks, return the minimum CPU intervals required to finish all tasks.',
    examples: [
      { input: 'tasks = "AAABBB", n = 2', output: '8' },
      { input: 'tasks = "AAABBB", n = 0', output: '6' },
      { input: 'tasks = "AAAAAABCDEFG", n = 2', output: '16' },
    ],
    constraints: ['1 <= tasks.length <= 10^4', '0 <= n <= 100'],
  },

  // TRACK 2
  {
    id: 'que-09', order: 9, slug: 'mc-que-sliding-max', title: 'Sliding Window Maximum', difficulty: 'Hard',
    moduleId: 'que-monotonic-deque', iterationTag: 'Monotonic Decreasing Front-Expiry Deque',
    description: 'Return an array of the maximum element in every contiguous window of length k across nums in O(n) time.',
    examples: [
      { input: 'nums = [1,3,-1,-3,5,3,6,7], k = 3', output: '[3,3,5,5,6,7]' },
      { input: 'nums = [1], k = 1', output: '[1]' },
      { input: 'nums = [9,8,7,6], k = 2', output: '[9,8,7]' },
    ],
    constraints: ['1 <= k <= nums.length <= 10^5'],
  },
  {
    id: 'que-10', order: 10, slug: 'mc-que-sliding-min', title: 'Sliding Window Minimum', difficulty: 'Medium',
    moduleId: 'que-monotonic-deque', iterationTag: 'Monotonic Increasing Deque',
    description: 'Return an array containing the minimum value inside each contiguous subarray of length k.',
    examples: [
      { input: 'nums = [1,3,-1,-3,5,3,6,7], k = 3', output: '[-1,-3,-3,-3,3,3]' },
      { input: 'nums = [4,2,12,11,-5], k = 2', output: '[2,2,11,-5]' },
      { input: 'nums = [5], k = 1', output: '[5]' },
    ],
    constraints: ['1 <= k <= nums.length <= 10^5'],
  },
  {
    id: 'que-11', order: 11, slug: 'mc-que-shortest-subarray-sum-k', title: 'Shortest Subarray With Sum >= K (Negatives Allowed)', difficulty: 'Hard',
    moduleId: 'que-monotonic-deque', iterationTag: 'Prefix Sum Increasing Monotonic Deque',
    description: 'Given integer array nums (including negative values) and target k, return shortest non-empty subarray length with sum >= k, or -1.',
    examples: [
      { input: 'nums = [1], k = 1', output: '1' },
      { input: 'nums = [1,2], k = 4', output: '-1' },
      { input: 'nums = [2,-1,2], k = 3', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '1 <= k <= 10^9'],
  },
  {
    id: 'que-12', order: 12, slug: 'mc-que-jump-game-vi', title: 'Maximum Score Jumping Up to K Steps', difficulty: 'Medium',
    moduleId: 'que-monotonic-deque', iterationTag: 'Sliding Window DP Maximum Deque',
    description: 'Start at index 0 and jump at most k steps forward per move until index n - 1. Return maximum sum of visited elements.',
    examples: [
      { input: 'nums = [1,-1,-2,4,-7,3], k = 2', output: '7' },
      { input: 'nums = [10,-5,-2,4,0,3], k = 3', output: '17' },
      { input: 'nums = [1,-5,-20,4,-1,3,-6,-3], k = 2', output: '0' },
    ],
    constraints: ['1 <= nums.length, k <= 10^5'],
  },
  {
    id: 'que-13', order: 13, slug: 'mc-que-longest-diff-limit', title: 'Longest Subarray With Abs Diff <= Limit', difficulty: 'Medium',
    moduleId: 'que-monotonic-deque', iterationTag: 'Dual Max/Min Deques Sliding Window',
    description: 'Return the length of the longest contiguous subarray where |max(subarray) - min(subarray)| <= limit.',
    examples: [
      { input: 'nums = [8,2,4,7], limit = 4', output: '2' },
      { input: 'nums = [10,1,2,4,7,2], limit = 5', output: '4' },
      { input: 'nums = [4,2,2,2,4,4,2,2], limit = 0', output: '3' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '0 <= limit <= 10^9'],
  },
  {
    id: 'que-14', order: 14, slug: 'mc-que-constrained-subseq-sum', title: 'Constrained Subsequence Sum (Gap <= K)', difficulty: 'Hard',
    moduleId: 'que-monotonic-deque', iterationTag: 'Non-Empty Subsequence Deque DP',
    description: 'Return the maximum sum of a non-empty subsequence where every pair of consecutive chosen indices satisfies j - i <= k.',
    examples: [
      { input: 'nums = [10,2,-10,5,20], k = 2', output: '37' },
      { input: 'nums = [-1,-2,-3], k = 1', output: '-1' },
      { input: 'nums = [10,-2,-10,-5,20], k = 2', output: '23' },
    ],
    constraints: ['1 <= k <= nums.length <= 10^5'],
  },
  {
    id: 'que-15', order: 15, slug: 'mc-que-max-value-equation', title: 'Max Value of Equation yi + yj + |xi - xj|', difficulty: 'Hard',
    moduleId: 'que-monotonic-deque', iterationTag: 'Sorted X-Window Deque on (y - x)',
    description: 'Given sorted x-coordinate points [xi, yi] and integer k, find the maximum of yi + yj + |xi - xj| over all pairs i < j with |xi - xj| <= k.',
    examples: [
      { input: 'points = [[1,3],[2,0],[5,10],[6,-10]], k = 1', output: '4' },
      { input: 'points = [[0,0],[3,0],[9,2]], k = 3', output: '3' },
      { input: 'points = [[-19,9],[-15,-19],[-5,-8],[-2,16]], k = 5', output: '11' },
    ],
    constraints: ['2 <= points.length <= 10^5', 'points is strictly ascending in x'],
  },
  {
    id: 'que-16', order: 16, slug: 'mc-que-continuous-subarrays', title: 'Count Continuous Subarrays (Spread <= 2)', difficulty: 'Medium',
    moduleId: 'que-monotonic-deque', iterationTag: 'Dual Max/Min Deque Subarray Counter',
    description: 'Return total count of non-empty contiguous subarrays where max(subarray) - min(subarray) <= 2.',
    examples: [
      { input: 'nums = [5,4,2,4]', output: '8' },
      { input: 'nums = [1,2,3]', output: '6' },
      { input: 'nums = [10]', output: '1' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
  },

  // TRACK 3
  {
    id: 'que-17', order: 17, slug: 'mc-que-rotting-oranges', title: 'Rotting Oranges (Multi-Source BFS)', difficulty: 'Medium',
    moduleId: 'que-multi-bfs', iterationTag: 'Simultaneous Multi-Source Grid Queue',
    description: 'In grid (0=empty, 1=fresh, 2=rotten), rotten oranges infect 4-adjacent fresh oranges each minute. Return minutes until none remain fresh, or -1.',
    examples: [
      { input: 'grid = [[2,1,1],[1,1,0],[0,1,1]]', output: '4' },
      { input: 'grid = [[2,1,1],[0,1,1],[1,0,1]]', output: '-1' },
      { input: 'grid = [[0,2]]', output: '0' },
    ],
    constraints: ['1 <= rows, cols <= 10'],
  },
  {
    id: 'que-18', order: 18, slug: 'mc-que-zero-one-matrix', title: '01 Matrix: Distance to Nearest Zero', difficulty: 'Medium',
    moduleId: 'que-multi-bfs', iterationTag: 'All-Zeros Seeded Level BFS Matrix',
    description: 'Given m x n binary matrix mat, return a matrix with the shortest 4-directional distance from each cell to the nearest 0.',
    examples: [
      { input: 'mat = [[0,0,0],[0,1,0],[0,0,0]]', output: '[[0,0,0],[0,1,0],[0,0,0]]' },
      { input: 'mat = [[0,0,0],[0,1,0],[1,1,1]]', output: '[[0,0,0],[0,1,0],[1,2,1]]' },
      { input: 'mat = [[0,1,1,0]]', output: '[[0,1,1,0]]' },
    ],
    constraints: ['1 <= m, n <= 10^3', 'At least one 0 exists'],
  },
  {
    id: 'que-19', order: 19, slug: 'mc-que-shortest-path-binary-grid', title: 'Shortest Path in 8-Directional Binary Matrix', difficulty: 'Medium',
    moduleId: 'que-multi-bfs', iterationTag: '8-Direction Unweighted Shortest Path BFS',
    description: 'Return length (cell count) of the shortest 8-direction clear path (0 cells) from top-left (0,0) to bottom-right (n-1,n-1), or -1.',
    examples: [
      { input: 'grid = [[0,1],[1,0]]', output: '2' },
      { input: 'grid = [[0,0,0],[1,1,0],[1,1,0]]', output: '4' },
      { input: 'grid = [[1,0,0],[1,1,0],[1,1,0]]', output: '-1' },
    ],
    constraints: ['1 <= n <= 100'],
  },
  {
    id: 'que-20', order: 20, slug: 'mc-que-shortest-bridge', title: 'Shortest Bridge Between Two Islands', difficulty: 'Medium',
    moduleId: 'que-multi-bfs', iterationTag: 'Seed Island DFS/BFS + Expanding Wave BFS',
    description: 'In n x n grid containing exactly two 4-connected islands of 1s, return the minimum 0s that must be flipped to connect them.',
    examples: [
      { input: 'grid = [[0,1],[1,0]]', output: '1' },
      { input: 'grid = [[0,1,0],[0,0,0],[0,0,1]]', output: '2' },
      { input: 'grid = [[1,1,1,1,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,0,1],[1,1,1,1,1]]', output: '1' },
    ],
    constraints: ['2 <= n <= 100', 'Exactly two islands exist'],
  },
  {
    id: 'que-21', order: 21, slug: 'mc-que-jump-game-iii', title: 'Jump Game III (Index Queue Reachability)', difficulty: 'Medium',
    moduleId: 'que-multi-bfs', iterationTag: 'Index State Queue + Visited Array',
    description: 'From index i you may jump to i + arr[i] or i - arr[i] inside bounds. Starting at start, return true if you can reach any index with value 0.',
    examples: [
      { input: 'arr = [4,2,3,0,3,1,2], start = 5', output: 'true' },
      { input: 'arr = [4,2,3,0,3,1,2], start = 0', output: 'true' },
      { input: 'arr = [3,0,2,1,2], start = 2', output: 'false' },
    ],
    constraints: ['1 <= arr.length <= 5 * 10^4'],
  },
  {
    id: 'que-22', order: 22, slug: 'mc-que-jump-game-iv', title: 'Jump Game IV (Equal-Value Teleport BFS)', difficulty: 'Hard',
    moduleId: 'que-multi-bfs', iterationTag: 'Shortest Hops BFS With Group Pruning',
    description: 'From index i you can move to i-1, i+1, or any index j where arr[i] == arr[j]. Return minimum jumps from index 0 to index n - 1.',
    examples: [
      { input: 'arr = [100,-23,-23,404,100,23,23,23,3,404]', output: '3' },
      { input: 'arr = [7]', output: '0' },
      { input: 'arr = [7,6,9,6,9,6,9,7]', output: '1' },
    ],
    constraints: ['1 <= arr.length <= 5 * 10^4'],
  },
  {
    id: 'que-23', order: 23, slug: 'mc-que-as-far-from-land', title: 'As Far From Land As Possible', difficulty: 'Medium',
    moduleId: 'que-multi-bfs', iterationTag: 'Multi-Source Land Queue Wave Distance',
    description: 'In n x n grid (0=water, 1=land), find a water cell maximizing Manhattan distance to nearest land cell and return that distance (-1 if no water or no land).',
    examples: [
      { input: 'grid = [[1,0,1],[0,0,0],[1,0,1]]', output: '2' },
      { input: 'grid = [[1,0,0],[0,0,0],[0,0,0]]', output: '4' },
      { input: 'grid = [[1,1],[1,1]]', output: '-1' },
    ],
    constraints: ['1 <= n <= 100'],
  },
  {
    id: 'que-24', order: 24, slug: 'mc-que-snakes-ladders', title: 'Snakes and Ladders Minimum Dice Rolls', difficulty: 'Medium',
    moduleId: 'que-multi-bfs', iterationTag: 'Boustrophedon Index Map + 6-Dice Queue BFS',
    description: 'Given n x n Boustrophedon board (bottom-left = square 1, destination = square n^2, -1 = normal cell else jump destination), return fewest 6-sided die rolls to reach n^2, or -1.',
    examples: [
      { input: 'board = [[-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1],[-1,35,-1,-1,13,-1],[-1,-1,-1,-1,-1,-1],[-1,15,-1,-1,-1,-1]]', output: '4' },
      { input: 'board = [[-1,-1],[-1,3]]', output: '1' },
      { input: 'board = [[-1,4],[-1,-1]]', output: '1' },
    ],
    constraints: ['2 <= n <= 20'],
  },
];

export const QUEUE_MASTERY_COURSE: MicroCourse = {
  id: 'course-queue-mastery',
  slug: 'queue-mastery',
  title: 'Queue & Deque Mastery: Root to Advanced',
  subtitle: 'Zero theory filler — 24 queue problems covering round-robin rings, monotonic sliding deques, and multi-source wave BFS.',
  kind: 'series',
  totalProblems: QUEUE_PROBLEMS.length,
  modules: QUEUE_MODULES,
  problems: QUEUE_PROBLEMS,
};
