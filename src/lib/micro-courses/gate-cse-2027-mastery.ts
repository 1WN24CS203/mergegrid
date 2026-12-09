import { CourseModule, CourseProblem, MicroCourse } from './types';

export const GATE_CSE_2027_EXAM_ISO = '2027-02-06T09:30:00+05:30';
export const GATE_CSE_2027_START_ISO = '2026-12-09';

export const GATE_2027_MODULES: CourseModule[] = [
  {
    id: 'gate-c-recursion',
    order: 1,
    title: 'C Programming, Bitwise & Recursion Traces',
    iterationFocus: 'Call-tree counting, Ackermann/Josephus recurrences, modular power, Gray code & Euclid steps',
    problemCount: 10,
  },
  {
    id: 'gate-algo-core',
    order: 2,
    title: 'Algorithms: Divide & Conquer, Sorting & Greedy',
    iterationFocus: 'Merge-sort inversions, Huffman merge cost, activity & job scheduling, trains & Quickselect',
    problemCount: 10,
  },
  {
    id: 'gate-dp-graphs',
    order: 3,
    title: 'GATE Heavyweights: DP, Shortest Paths & Graph Theory',
    iterationFocus: 'Matrix Chain Multiplication, 0/1 Knapsack, Bellman-Ford negative cycles, Kosaraju SCC & cut vertices',
    problemCount: 10,
  },
  {
    id: 'gate-os-algos',
    order: 4,
    title: 'Operating Systems: CPU, Banker’s, Paging & Disk',
    iterationFocus: 'FCFS, SJF, Round Robin scheduling, Banker safety matrix check, FIFO/LRU/Optimal page faults & SSTF',
    problemCount: 8,
  },
  {
    id: 'gate-sys-math',
    order: 5,
    title: 'DBMS, COA Cache, Digital Logic & Networks',
    iterationFocus: 'Conflict serializability, FD attribute closure, cache hit/miss simulators, CRC mod-2 & Booth transitions',
    problemCount: 8,
  },
];

export const GATE_2027_PROBLEMS: CourseProblem[] = [
  // TRACK 1: C Programming, Bitwise & Recursion Traces (1 - 10)
  {
    id: 'gate-1', order: 1, slug: 'mc-gate-rec-calls-fib', title: 'Fibonacci Naive Recursion Call Counter', difficulty: 'Easy',
    moduleId: 'gate-c-recursion', iterationTag: 'T(n) = 1 + T(n-1) + T(n-2) Recurrence',
    description: 'Return total number of function invocations made by naive recursive fib(n) with base cases n <= 1 returning 1 call.',
    examples: [
      { input: 'n = 0', output: '1' },
      { input: 'n = 3', output: '5' },
      { input: 'n = 5', output: '15' },
    ],
    constraints: ['0 <= n <= 35'],
  },
  {
    id: 'gate-2', order: 2, slug: 'mc-gate-hanoi-moves', title: 'Tower of Hanoi Minimum Moves Modulo M', difficulty: 'Easy',
    moduleId: 'gate-c-recursion', iterationTag: '(2^n - 1) mod m Binary Exponentiation',
    description: 'Return minimum moves required to transfer n disks in Tower of Hanoi modulo m.',
    examples: [
      { input: 'n = 3, mod = 100', output: '7' },
      { input: 'n = 4, mod = 10', output: '5' },
      { input: 'n = 1, mod = 1000', output: '1' },
    ],
    constraints: ['0 <= n <= 10^9', '2 <= mod <= 10^9'],
  },
  {
    id: 'gate-3', order: 3, slug: 'mc-gate-ackermann-small', title: 'Ackermann Recursive Function Value', difficulty: 'Easy',
    moduleId: 'gate-c-recursion', iterationTag: 'Nested Non-Primitive Recursion A(m, n)',
    description: 'Compute A(m, n): if m==0 return n+1; if n==0 return A(m-1,1); else return A(m-1, A(m,n-1)).',
    examples: [
      { input: 'm = 1, n = 2', output: '4' },
      { input: 'm = 2, n = 2', output: '7' },
      { input: 'm = 3, n = 2', output: '29' },
    ],
    constraints: ['0 <= m <= 3', '0 <= n <= 8'],
  },
  {
    id: 'gate-4', order: 4, slug: 'mc-gate-mod-exp', title: 'Fast Modular Exponentiation (base^exp % mod)', difficulty: 'Easy',
    moduleId: 'gate-c-recursion', iterationTag: 'Divide-and-Conquer Repeated Squaring O(log exp)',
    description: 'Compute (base^exp) % mod in O(log exp) integer arithmetic using safe intermediate modulo.',
    examples: [
      { input: 'base = 2, exp = 10, mod = 1000', output: '24' },
      { input: 'base = 3, exp = 0, mod = 7', output: '1' },
      { input: 'base = 5, exp = 3, mod = 13', output: '8' },
    ],
    constraints: ['0 <= base, exp <= 10^9', '2 <= mod <= 10^5'],
  },
  {
    id: 'gate-5', order: 5, slug: 'mc-gate-count-set-bits-range', title: 'Total Set Bits From 1 to N', difficulty: 'Medium',
    moduleId: 'gate-c-recursion', iterationTag: 'Bit-Column Periodicity Formula / O(log n)',
    description: 'Return total count of 1-bits across binary representations of all integers from 1 to n inclusive.',
    examples: [
      { input: 'n = 4', output: '5' },
      { input: 'n = 7', output: '12' },
      { input: 'n = 0', output: '0' },
    ],
    constraints: ['0 <= n <= 10^6'],
  },
  {
    id: 'gate-6', order: 6, slug: 'mc-gate-josephus-survivor', title: 'Josephus Circle Survivor (1-Based)', difficulty: 'Medium',
    moduleId: 'gate-c-recursion', iterationTag: 'J(n, k) = (J(n-1, k) + k - 1) % n + 1',
    description: 'n people numbered 1..n sit in a circle; every k-th person is eliminated until one remains. Return 1-based survivor index.',
    examples: [
      { input: 'n = 5, k = 2', output: '3' },
      { input: 'n = 6, k = 5', output: '1' },
      { input: 'n = 1, k = 3', output: '1' },
    ],
    constraints: ['1 <= n, k <= 10^4'],
  },
  {
    id: 'gate-7', order: 7, slug: 'mc-gate-static-counter-trace', title: 'Divide-and-Step Recursion Trace f(n)', difficulty: 'Easy',
    moduleId: 'gate-c-recursion', iterationTag: 'f(n) = f(n-1) + f(floor(n/2)) + n',
    description: 'Evaluate GATE trace recurrence: f(n) = 0 for n <= 0; otherwise f(n) = f(n - 1) + f(floor(n / 2)) + n.',
    examples: [
      { input: 'n = 1', output: '1' },
      { input: 'n = 4', output: '16' },
      { input: 'n = 6', output: '39' },
    ],
    constraints: ['0 <= n <= 10^5'],
  },
  {
    id: 'gate-8', order: 8, slug: 'mc-gate-gray-code-kth', title: 'Nth Binary Reflected Gray Code Integer', difficulty: 'Easy',
    moduleId: 'gate-c-recursion', iterationTag: 'n XOR (n >> 1) Digital Logic Mapping',
    description: 'Return the n-th 0-indexed standard Gray code integer (n ^ (n >> 1)).',
    examples: [
      { input: 'n = 0', output: '0' },
      { input: 'n = 2', output: '3' },
      { input: 'n = 5', output: '7' },
    ],
    constraints: ['0 <= n <= 10^6'],
  },
  {
    id: 'gate-9', order: 9, slug: 'mc-gate-twos-comp-add', title: '32-Bit Unsigned Arithmetic Addition Mod 2^16', difficulty: 'Easy',
    moduleId: 'gate-c-recursion', iterationTag: '16-Bit Signed Two’s Complement Wrap-Around',
    description: 'Simulate 16-bit signed two’s complement addition: wrap (a + b) into signed range [-32768, 32767].',
    examples: [
      { input: 'a = 32767, b = 1', output: '-32768' },
      { input: 'a = -32768, b = -1', output: '32767' },
      { input: 'a = 100, b = 250', output: '350' },
    ],
    constraints: ['-32768 <= a, b <= 32767'],
  },
  {
    id: 'gate-10', order: 10, slug: 'mc-gate-gcd-euclid-steps', title: 'Euclidean GCD Remainder Iterations Count', difficulty: 'Easy',
    moduleId: 'gate-c-recursion', iterationTag: 'Count Modulo Divisions While b > 0',
    description: 'Return exact number of (a, b) = (b, a % b) steps executed by Euclid’s algorithm until b becomes 0.',
    examples: [
      { input: 'a = 21, b = 13', output: '6' },
      { input: 'a = 10, b = 5', output: '1' },
      { input: 'a = 7, b = 0', output: '0' },
    ],
    constraints: ['0 <= a, b <= 10^9', 'a + b > 0'],
  },

  // TRACK 2: GATE Algorithms: Divide & Conquer, Sorting & Greedy (11 - 20)
  {
    id: 'gate-11', order: 11, slug: 'mc-gate-inversion-count', title: 'Count Inversions via Merge Sort', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Divide & Conquer Cross-Half Split Count',
    description: 'Count pairs (i, j) with i < j and nums[i] > nums[j].',
    examples: [
      { input: 'nums = [2,4,1,3,5]', output: '3' },
      { input: 'nums = [5,4,3,2,1]', output: '10' },
      { input: 'nums = [1,2,3]', output: '0' },
    ],
    constraints: ['0 <= nums.length <= 5 * 10^4'],
  },
  {
    id: 'gate-12', order: 12, slug: 'mc-gate-activity-selection', title: 'Activity Selection (Max Non-Overlapping Intervals)', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Greedy Earliest Finish Time Sort',
    description: 'Given start and end times of activities, pick maximum number of compatible activities where end[i] <= start[j] is compatible.',
    examples: [
      { input: 'starts = [1,3,0,5,8,5], ends = [2,4,6,7,9,9]', output: '4' },
      { input: 'starts = [10,12,20], ends = [20,25,30]', output: '2' },
      { input: 'starts = [1], ends = [5]', output: '1' },
    ],
    constraints: ['starts.length == ends.length'],
  },
  {
    id: 'gate-13', order: 13, slug: 'mc-gate-huffman-total-bits', title: 'Huffman Coding Total Weighted Bit Cost', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Greedy Two-Smallest Merge Sum via Min-Heap',
    description: 'Given symbol frequencies, return minimum sum of (frequency * codeLength) over all symbols (0 if <= 1 symbol).',
    examples: [
      { input: 'freqs = [5,9,12,13,16,45]', output: '224' },
      { input: 'freqs = [4,3,2,6]', output: '29' },
      { input: 'freqs = [10]', output: '0' },
    ],
    constraints: ['1 <= freqs.length <= 10^4'],
  },
  {
    id: 'gate-14', order: 14, slug: 'mc-gate-job-sequencing-profit', title: 'Unit-Time Job Sequencing With Deadlines', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Greedy Profit Sort + Latest Free Slot Probe',
    description: 'Each job takes 1 unit time and earns profits[i] if scheduled on integer slot <= deadlines[i] (slots start at 1). Return max profit.',
    examples: [
      { input: 'deadlines = [4,1,1,1], profits = [20,10,40,30]', output: '60' },
      { input: 'deadlines = [2,1,2,1,1], profits = [100,19,27,25,15]', output: '127' },
      { input: 'deadlines = [1], profits = [50]', output: '50' },
    ],
    constraints: ['deadlines.length == profits.length'],
  },
  {
    id: 'gate-15', order: 15, slug: 'mc-gate-quicksort-pivots', title: 'Minimum Swaps to Sort Distinct Array', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Permutation Cycle Decomposition Sum(len - 1)',
    description: 'Given array of distinct integers, return minimum number of arbitrary element swaps required to sort ascending.',
    examples: [
      { input: 'nums = [4,3,2,1]', output: '2' },
      { input: 'nums = [1,5,4,3,2]', output: '2' },
      { input: 'nums = [1,2,3,4]', output: '0' },
    ],
    constraints: ['All elements distinct'],
  },
  {
    id: 'gate-16', order: 16, slug: 'mc-gate-fractional-knapsack-floor', title: 'Fractional Knapsack Max Value (Floor)', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Sort by Value/Weight Ratio Descending',
    description: 'Fill knapsack up to capacity taking whole or fractional items to maximize total value; return Math.floor(totalValue).',
    examples: [
      { input: 'weights = [10,20,30], values = [60,100,120], capacity = 50', output: '240' },
      { input: 'weights = [10,20], values = [50,80], capacity = 15', output: '70' },
      { input: 'weights = [5], values = [10], capacity = 0', output: '0' },
    ],
    constraints: ['weights.length == values.length'],
  },
  {
    id: 'gate-17', order: 17, slug: 'mc-gate-max-subarray-dc', title: 'Maximum Contiguous Subarray Sum', difficulty: 'Easy',
    moduleId: 'gate-algo-core', iterationTag: 'Kadane / Divide & Conquer Crossing Midpoint',
    description: 'Return maximum sum of a non-empty contiguous subarray in nums.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6' },
      { input: 'nums = [-5,-2,-8]', output: '-2' },
      { input: 'nums = [5,4,-1,7,8]', output: '23' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
  },
  {
    id: 'gate-18', order: 18, slug: 'mc-gate-min-platforms', title: 'Minimum Railway Platforms (Sweep Line)', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Sort Arrivals & Departures Two-Pointer Sweep',
    description: 'Given arrival and departure times on a single day, return minimum platforms so no train waits (arrival == departure needs 2 platforms).',
    examples: [
      { input: 'arrivals = [900,940,950,1100,1500,1800], departures = [910,1200,1120,1130,1900,2000]', output: '3' },
      { input: 'arrivals = [900,1100,1235], departures = [1000,1200,1240]', output: '1' },
      { input: 'arrivals = [1000,1010], departures = [1010,1020]', output: '2' },
    ],
    constraints: ['arrivals.length == departures.length'],
  },
  {
    id: 'gate-19', order: 19, slug: 'mc-gate-median-sorted-pos', title: 'Quickselect Kth Smallest (1-Indexed)', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Partition Selection Pivot Average O(n)',
    description: 'Return the k-th smallest integer in unsorted nums (1-indexed).',
    examples: [
      { input: 'nums = [7,10,4,3,20,15], k = 3', output: '7' },
      { input: 'nums = [7,10,4,3,20,15], k = 4', output: '10' },
      { input: 'nums = [5], k = 1', output: '5' },
    ],
    constraints: ['1 <= k <= nums.length <= 10^4'],
  },
  {
    id: 'gate-20', order: 20, slug: 'mc-gate-kth-permutation-sum', title: 'Maximum Events Attendable (1 Event/Day)', difficulty: 'Medium',
    moduleId: 'gate-algo-core', iterationTag: 'Day Sweep + Min-Heap of Active Event End Days',
    description: 'Given events[i] = [startDay, endDay], you can attend at most 1 event per day on any day in [startDay, endDay]. Return max events attended.',
    examples: [
      { input: 'events = [[1,2],[2,3],[3,4]]', output: '3' },
      { input: 'events = [[1,2],[2,3],[3,4],[1,2]]', output: '4' },
      { input: 'events = [[1,1],[1,1]]', output: '1' },
    ],
    constraints: ['1 <= events.length <= 10^4'],
  },

  // TRACK 3: GATE Heavyweights: DP, Shortest Paths & Graphs (21 - 30)
  {
    id: 'gate-21', order: 21, slug: 'mc-gate-mcm-cost', title: 'Matrix Chain Multiplication Min Scalar Ops', difficulty: 'Hard',
    moduleId: 'gate-dp-graphs', iterationTag: 'Interval DP dp[i][j] = min(dp[i][k] + dp[k+1][j] + p[i-1]p[k]p[j])',
    description: 'Given dimensions array dims of length k + 1 representing k matrices (dims[i-1] x dims[i]), return min scalar multiplications to parenthesize.',
    examples: [
      { input: 'dims = [40,20,30,10,30]', output: '26000' },
      { input: 'dims = [10,20,30,40,30]', output: '30000' },
      { input: 'dims = [10,20,30]', output: '6000' },
    ],
    constraints: ['2 <= dims.length <= 100'],
  },
  {
    id: 'gate-22', order: 22, slug: 'mc-gate-knapsack-01', title: '0/1 Knapsack Maximum Value', difficulty: 'Medium',
    moduleId: 'gate-dp-graphs', iterationTag: '1D Reverse-Weight DP Transition',
    description: 'Given weights and values of items and capacity W, pick a subset with total weight <= W maximizing value.',
    examples: [
      { input: 'weights = [1,3,4,5], values = [1,4,5,7], capacity = 7', output: '9' },
      { input: 'weights = [4,5,1], values = [1,2,3], capacity = 4', output: '3' },
      { input: 'weights = [5], values = [10], capacity = 3', output: '0' },
    ],
    constraints: ['weights.length == values.length'],
  },
  {
    id: 'gate-23', order: 23, slug: 'mc-gate-lcs-length', title: 'Longest Common Subsequence Length', difficulty: 'Medium',
    moduleId: 'gate-dp-graphs', iterationTag: '2D LCS Table DP Match +1',
    description: 'Return length of longest common subsequence between strings text1 and text2.',
    examples: [
      { input: 'text1 = "abcde", text2 = "ace"', output: '3' },
      { input: 'text1 = "abc", text2 = "def"', output: '0' },
      { input: 'text1 = "AGGTAB", text2 = "GXTXAYB"', output: '4' },
    ],
    constraints: ['1 <= text1.length, text2.length <= 1000'],
  },
  {
    id: 'gate-24', order: 24, slug: 'mc-gate-coin-change-ways', title: 'Coin Change Unbounded Ways Count', difficulty: 'Medium',
    moduleId: 'gate-dp-graphs', iterationTag: 'Outer-Coin Loop Combination DP',
    description: 'Count distinct combinations of unlimited coins summing to amount.',
    examples: [
      { input: 'coins = [1,2,5], amount = 5', output: '4' },
      { input: 'coins = [2], amount = 3', output: '0' },
      { input: 'coins = [10], amount = 10', output: '1' },
    ],
    constraints: ['0 <= amount <= 5000'],
  },
  {
    id: 'gate-25', order: 25, slug: 'mc-gate-subset-sum-exists', title: 'Subset Sum Decision Check', difficulty: 'Medium',
    moduleId: 'gate-dp-graphs', iterationTag: 'Boolean 1D Reachability DP',
    description: 'Return true if there exists a subset of non-negative integers in nums summing to target.',
    examples: [
      { input: 'nums = [3,34,4,12,5,2], target = 9', output: 'true' },
      { input: 'nums = [3,34,4,12,5,2], target = 30', output: 'false' },
      { input: 'nums = [1,2,5], target = 0', output: 'true' },
    ],
    constraints: ['0 <= target <= 10^4'],
  },
  {
    id: 'gate-26', order: 26, slug: 'mc-gate-floyd-warshall-src', title: 'Single-Source Shortest Paths (Weighted Directed)', difficulty: 'Medium',
    moduleId: 'gate-dp-graphs', iterationTag: 'Dijkstra / Floyd-Warshall Shortest Distances',
    description: 'Given n nodes (0..n-1) and non-negative directed edges [u, v, w], return shortest path distance from src to every node (-1 if unreachable).',
    examples: [
      { input: 'n = 4, edges = [[0,1,4],[0,2,1],[2,1,2],[1,3,1]], src = 0', output: '[0,3,1,4]' },
      { input: 'n = 3, edges = [[0,1,5]], src = 0', output: '[0,5,-1]' },
      { input: 'n = 2, edges = [], src = 1', output: '[-1,0]' },
    ],
    constraints: ['1 <= n <= 200', 'w >= 0'],
  },
  {
    id: 'gate-27', order: 27, slug: 'mc-gate-bellman-neg-cycle', title: 'Bellman-Ford Negative Weight Cycle Detector', difficulty: 'Hard',
    moduleId: 'gate-dp-graphs', iterationTag: 'N-th Relaxation Edge Decrease Check',
    description: 'Return true if the weighted directed graph contains any reachable/arbitrary negative-weight directed cycle across vertices 0..n-1.',
    examples: [
      { input: 'n = 3, edges = [[0,1,1],[1,2,-3],[2,0,1]]', output: 'true' },
      { input: 'n = 3, edges = [[0,1,2],[1,2,-1],[0,2,4]]', output: 'false' },
      { input: 'n = 2, edges = [[0,1,-1],[1,0,1]]', output: 'false' },
    ],
    constraints: ['1 <= n <= 200'],
  },
  {
    id: 'gate-28', order: 28, slug: 'mc-gate-scc-kosaraju', title: 'Strongly Connected Components Count (Kosaraju)', difficulty: 'Hard',
    moduleId: 'gate-dp-graphs', iterationTag: 'Two-Pass Finish-Order DFS on Transpose Graph',
    description: 'Return exact number of Strongly Connected Components (SCCs) in a directed graph with n vertices 0..n-1.',
    examples: [
      { input: 'n = 5, edges = [[1,0],[0,2],[2,1],[0,3],[3,4]]', output: '3' },
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: '1' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3]]', output: '4' },
    ],
    constraints: ['1 <= n <= 2000'],
  },
  {
    id: 'gate-29', order: 29, slug: 'mc-gate-articulation-count', title: 'Articulation Points (Cut Vertices) Count', difficulty: 'Hard',
    moduleId: 'gate-dp-graphs', iterationTag: 'Tarjan DFS tin[] / low[] Cut Vertex Rule',
    description: 'Return number of articulation points in undirected graph (vertices whose removal increases connected components).',
    examples: [
      { input: 'n = 5, edges = [[0,1],[1,2],[2,0],[1,3],[3,4]]', output: '2' },
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: '0' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3]]', output: '2' },
    ],
    constraints: ['1 <= n <= 2000'],
  },
  {
    id: 'gate-30', order: 30, slug: 'mc-gate-bipartite-odd-cycle', title: 'Odd-Length Cycle Detector (Non-Bipartite)', difficulty: 'Medium',
    moduleId: 'gate-dp-graphs', iterationTag: '2-Coloring Conflict Graph Verification',
    description: 'Return true if undirected graph on vertices 0..n-1 contains an odd-length cycle.',
    examples: [
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: 'true' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3],[3,0]]', output: 'false' },
      { input: 'n = 4, edges = [[0,1],[2,3]]', output: 'false' },
    ],
    constraints: ['1 <= n <= 2000'],
  },

  // TRACK 4: Operating Systems: CPU, Banker's, Paging & Disk (31 - 38)
  {
    id: 'gate-31', order: 31, slug: 'mc-gate-fcfs-total-wait', title: 'OS CPU Scheduling: FCFS Total Waiting Time', difficulty: 'Easy',
    moduleId: 'gate-os-algos', iterationTag: 'Sort by Arrival (Tie Index) + Idle Jump Simulation',
    description: 'Processes have arrival[i] and burst[i]. Using First-Come First-Served, return total waiting time across all processes.',
    examples: [
      { input: 'arrival = [0,1,2], burst = [4,3,1]', output: '8' },
      { input: 'arrival = [0,5,6], burst = [2,3,1]', output: '2' },
      { input: 'arrival = [2], burst = [5]', output: '0' },
    ],
    constraints: ['arrival.length == burst.length'],
  },
  {
    id: 'gate-32', order: 32, slug: 'mc-gate-sjf-nonpreempt', title: 'OS CPU Scheduling: Non-Preemptive SJF Total Turnaround', difficulty: 'Medium',
    moduleId: 'gate-os-algos', iterationTag: 'Ready-Queue Min Burst (Tie Arrival, Index)',
    description: 'Using Non-Preemptive Shortest Job First (tie-break shortest burst, earlier arrival, smaller index), return sum of turnaround times (completion - arrival).',
    examples: [
      { input: 'arrival = [0,2,4,5], burst = [7,4,1,4]', output: '32' },
      { input: 'arrival = [0,0,0], burst = [6,8,3]', output: '29' },
      { input: 'arrival = [3], burst = [4]', output: '4' },
    ],
    constraints: ['arrival.length == burst.length'],
  },
  {
    id: 'gate-33', order: 33, slug: 'mc-gate-round-robin-order', title: 'OS CPU Scheduling: Round Robin Completion Times', difficulty: 'Hard',
    moduleId: 'gate-os-algos', iterationTag: 'Ready Queue + Enqueue New Arrivals Before Re-Queue',
    description: 'Simulate Round Robin with time quantum. When CPU finishes a slice at time t, enqueue any processes arriving <= t (by arrival, index) BEFORE re-enqueuing current unfinished process. Return completion[i].',
    examples: [
      { input: 'arrival = [0,1,2], burst = [5,3,1], quantum = 2', output: '[9,8,5]' },
      { input: 'arrival = [0,0], burst = [4,4], quantum = 2', output: '[6,8]' },
      { input: 'arrival = [3], burst = [5], quantum = 2', output: '[8]' },
    ],
    constraints: ['1 <= quantum <= 100'],
  },
  {
    id: 'gate-34', order: 34, slug: 'mc-gate-bankers-safe', title: 'OS Deadlock Avoidance: Banker’s Safety Algorithm', difficulty: 'Medium',
    moduleId: 'gate-os-algos', iterationTag: 'Need = Max - Alloc; Greedy Work Release Loop',
    description: 'Given available resources vector, maxNeed[p][r], and alloc[p][r] matrices, return true iff a safe execution sequence exists.',
    examples: [
      { input: 'available = [3,3,2], maxNeed = [[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]], alloc = [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]]', output: 'true' },
      { input: 'available = [1,0], maxNeed = [[2,1],[1,2]], alloc = [[1,0],[0,1]]', output: 'false' },
      { input: 'available = [2], maxNeed = [[2]], alloc = [[0]]', output: 'true' },
    ],
    constraints: ['1 <= processes <= 50', '1 <= resourceTypes <= 20'],
  },
  {
    id: 'gate-35', order: 35, slug: 'mc-gate-fifo-page-faults', title: 'OS Virtual Memory: FIFO Page Fault Counter', difficulty: 'Easy',
    moduleId: 'gate-os-algos', iterationTag: 'Circular Queue + Active Resident Set',
    description: 'Given memory frames = capacity and page reference string pages, count total page faults under FIFO replacement.',
    examples: [
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1], capacity = 3', output: '15' },
      { input: 'pages = [1,2,3,4,1,2,5,1,2,3,4,5], capacity = 3', output: '9' },
      { input: 'pages = [1,1,1], capacity = 2', output: '1' },
    ],
    constraints: ['1 <= capacity <= 100'],
  },
  {
    id: 'gate-36', order: 36, slug: 'mc-gate-lru-page-faults', title: 'OS Virtual Memory: LRU Page Fault Counter', difficulty: 'Medium',
    moduleId: 'gate-os-algos', iterationTag: 'Recency Timestamp / Ordered Map Eviction',
    description: 'Count total page faults under Least Recently Used (LRU) replacement with given frame capacity.',
    examples: [
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1], capacity = 3', output: '12' },
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,3], capacity = 4', output: '6' },
      { input: 'pages = [1,2,1,2], capacity = 2', output: '2' },
    ],
    constraints: ['1 <= capacity <= 100'],
  },
  {
    id: 'gate-37', order: 37, slug: 'mc-gate-optimal-page-faults', title: 'OS Virtual Memory: Optimal (Belady) Page Faults', difficulty: 'Medium',
    moduleId: 'gate-os-algos', iterationTag: 'Evict Page With Farthest Next Access Index',
    description: 'Count minimum possible page faults achievable using Optimal offline page replacement (evict page never needed again or needed farthest in future).',
    examples: [
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1], capacity = 3', output: '9' },
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,3], capacity = 4', output: '6' },
      { input: 'pages = [1,2,3,1,2,3], capacity = 2', output: '4' },
    ],
    constraints: ['1 <= capacity <= 100'],
  },
  {
    id: 'gate-38', order: 38, slug: 'mc-gate-sstf-disk-seek', title: 'OS Disk Scheduling: SSTF Total Head Movement', difficulty: 'Easy',
    moduleId: 'gate-os-algos', iterationTag: 'Greedy Nearest Pending Track Selection',
    description: 'Starting at track head, always service the unvisited request with minimum |req - head| (tie-break smaller track number). Return total seek distance.',
    examples: [
      { input: 'requests = [98,183,37,122,14,124,65,67], head = 53', output: '236' },
      { input: 'requests = [82,170,43,140,24,16,190], head = 50', output: '208' },
      { input: 'requests = [], head = 50', output: '0' },
    ],
    constraints: ['0 <= head, requests[i] <= 10^4'],
  },

  // TRACK 5: DBMS, COA Cache, Digital Logic & CN (39 - 46)
  {
    id: 'gate-39', order: 39, slug: 'mc-gate-conflict-serializable', title: 'DBMS Precedence Graph: Conflict Serializability', difficulty: 'Medium',
    moduleId: 'gate-sys-math', iterationTag: 'Cycle Detection Across Conflicting W-R / R-W / W-W Edges',
    description: 'Given parallel arrays txIds[k], ops[k] ("R" or "W"), dataItems[k] for a schedule, return true iff the precedence graph is acyclic (conflict serializable).',
    examples: [
      { input: 'txIds = [1,2,1], ops = ["R","W","W"], dataItems = [1,1,1]', output: 'false' },
      { input: 'txIds = [1,2,1], ops = ["R","R","W"], dataItems = [1,1,2]', output: 'true' },
      { input: 'txIds = [1,2,2,1], ops = ["W","R","W","W"], dataItems = [1,1,2,2]', output: 'false' },
    ],
    constraints: ['txIds.length == ops.length == dataItems.length'],
  },
  {
    id: 'gate-40', order: 40, slug: 'mc-gate-fd-closure-count', title: 'DBMS Normalization: Bitmask Attribute Closure X+', difficulty: 'Medium',
    moduleId: 'gate-sys-math', iterationTag: 'Fixed-Point Closure: if (closure & lhs) == lhs then closure |= rhs',
    description: 'Attributes are bits 0..nAttrs-1. Given functional dependencies lhsMasks[i] -> rhsMasks[i] and initial seedMask X, return final bitmask X+.',
    examples: [
      { input: 'nAttrs = 4, lhsMasks = [1,2,4], rhsMasks = [2,4,8], seedMask = 1', output: '15' },
      { input: 'nAttrs = 4, lhsMasks = [3,4], rhsMasks = [4,8], seedMask = 1', output: '1' },
      { input: 'nAttrs = 3, lhsMasks = [1], rhsMasks = [4], seedMask = 2', output: '2' },
    ],
    constraints: ['1 <= nAttrs <= 20'],
  },
  {
    id: 'gate-41', order: 41, slug: 'mc-gate-dm-cache-hits', title: 'COA Cache: Direct-Mapped Cache Hit Counter', difficulty: 'Medium',
    moduleId: 'gate-sys-math', iterationTag: 'line = (addr / blockWords) % numLines; tag = (addr / blockWords) / numLines',
    description: 'Simulate an initially empty direct-mapped cache with numLines lines and blockWords words/block. For each word address, return total cache hits.',
    examples: [
      { input: 'numLines = 4, blockWords = 1, wordAddresses = [0,4,0,4,1,1]', output: '1' },
      { input: 'numLines = 4, blockWords = 2, wordAddresses = [0,1,2,3,0]', output: '3' },
      { input: 'numLines = 2, blockWords = 1, wordAddresses = [1,3,1]', output: '0' },
    ],
    constraints: ['numLines, blockWords >= 1'],
  },
  {
    id: 'gate-42', order: 42, slug: 'mc-gate-set-assoc-lru-hits', title: 'COA Cache: K-Way Set-Associative LRU Hits', difficulty: 'Hard',
    moduleId: 'gate-sys-math', iterationTag: 'Set Index + Per-Set LRU Tag Cache Simulator',
    description: 'Simulate an initially empty ways-way set-associative cache with numSets sets and blockWords words per block using LRU per set. Return hit count.',
    examples: [
      { input: 'numSets = 2, ways = 2, blockWords = 1, wordAddresses = [0,2,4,0,2]', output: '0' },
      { input: 'numSets = 1, ways = 2, blockWords = 2, wordAddresses = [0,1,2,3,0,1]', output: '4' },
      { input: 'numSets = 2, ways = 1, blockWords = 1, wordAddresses = [0,0,0]', output: '2' },
    ],
    constraints: ['numSets, ways, blockWords >= 1'],
  },
  {
    id: 'gate-43', order: 43, slug: 'mc-gate-hamming-distance', title: 'Digital Logic / CN: Hamming Distance Bit Difference', difficulty: 'Easy',
    moduleId: 'gate-sys-math', iterationTag: 'Brian Kernighan Bit-Count on (a XOR b)',
    description: 'Return Hamming distance (number of differing bit positions) between non-negative integers a and b.',
    examples: [
      { input: 'a = 1, b = 4', output: '2' },
      { input: 'a = 3, b = 1', output: '1' },
      { input: 'a = 7, b = 7', output: '0' },
    ],
    constraints: ['0 <= a, b <= 2^30'],
  },
  {
    id: 'gate-44', order: 44, slug: 'mc-gate-ipv4-longest-prefix', title: 'Computer Networks: CIDR Longest Prefix Match (16-Bit)', difficulty: 'Medium',
    moduleId: 'gate-sys-math', iterationTag: 'Top PrefixLen Bitmask Comparison & Max Prefix Selection',
    description: 'Given 16-bit integer prefixes[i] with mask lengths prefixLens[i] (0..16) and destIp (0..65535), return index i of matching rule with greatest prefixLen (-1 if none; break tie by smaller i).',
    examples: [
      { input: 'prefixes = [49152,49152,51200], prefixLens = [2,4,8], destIp = 51455', output: '2' },
      { input: 'prefixes = [0,32768], prefixLens = [0,1], destIp = 40000', output: '1' },
      { input: 'prefixes = [32768], prefixLens = [1], destIp = 100', output: '-1' },
    ],
    constraints: ['0 <= destIp <= 65535', '0 <= prefixLens[i] <= 16'],
  },
  {
    id: 'gate-45', order: 45, slug: 'mc-gate-crc-remainder', title: 'Computer Networks: CRC Modulo-2 Remainder Bits', difficulty: 'Medium',
    moduleId: 'gate-sys-math', iterationTag: 'Binary Polynomial XOR Division Shift Loop',
    description: 'Append (genBits.length - 1) zeros to dataBits and divide modulo-2 by genBits (leading bit 1). Return the (genBits.length - 1)-bit remainder.',
    examples: [
      { input: 'dataBits = [1,0,0,1,0,0], genBits = [1,1,0,1]', output: '[0,0,1]' },
      { input: 'dataBits = [1,1,0,1,0,1,1,0,1,1], genBits = [1,0,0,1,1]', output: '[1,1,1,0]' },
      { input: 'dataBits = [1,0,1], genBits = [1,1]', output: '[0]' },
    ],
    constraints: ['genBits[0] == 1', 'genBits.length >= 2'],
  },
  {
    id: 'gate-46', order: 46, slug: 'mc-gate-booth-add-sub-ops', title: 'COA: Booth’s Multiplier Add/Sub Transition Counter', difficulty: 'Easy',
    moduleId: 'gate-sys-math', iterationTag: 'Count (q_i != q_{i-1}) Transitions Over K-Bit Two’s Complement',
    description: 'Given signed integer multiplier and bit width bits (3 <= bits <= 16), append q_{-1}=0 to the bits-bit two’s complement representation and count how many adjacent bit pairs (q_i, q_{i-1}) differ (i.e. 01 add or 10 sub steps).',
    examples: [
      { input: 'multiplier = 7, bits = 4', output: '2' },
      { input: 'multiplier = 0, bits = 4', output: '0' },
      { input: 'multiplier = 5, bits = 4', output: '4' },
    ],
    constraints: ['3 <= bits <= 16'],
  },
];

export const GATE_CSE_2027_COURSE: MicroCourse = {
  id: 'gate-cse-2027-prep',
  slug: 'gate-cse-2027-prep',
  title: 'GATE CSE 2027 Prep: High-Yield Algorithms & Systems',
  subtitle:
    '46 runnable GATE CSE problems across C Recursion, Greedy/DP, Graphs, OS Scheduling/Paging & DBMS/COA/CN — tracked against your live Feb 2027 exam countdown.',
  kind: 'series',
  totalProblems: GATE_2027_PROBLEMS.length,
  modules: GATE_2027_MODULES,
  problems: GATE_2027_PROBLEMS,
};
