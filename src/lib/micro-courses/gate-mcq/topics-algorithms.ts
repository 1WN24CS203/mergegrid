import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_ALGORITHMS_QUESTIONS } from './algorithms';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist, ytVideo } from './helpers';

const COURSE_ID = 'gate-topic-algorithms';
const SUBJECT = 'Algorithms' as const;

const ALGO_BASE_VIDEOS = [
  ytPlaylist('Algorithms Complete Course (Abdul Bari)', 'Abdul Bari', 'PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O'),
  ytPlaylist('Design & Analysis of Algorithms (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiHcmS4i14bI0VrMbZTUvlTa'),
];

const byId = new Map(GATE_TOPIC_ALGORITHMS_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: Asymptotic Analysis & Recurrence Relations
const algoAsymptoticTopic = buildSubTopic(
  {
    id: 'gate-alg-asymptotic',
    slug: 'gate-alg-asymptotic',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Asymptotic Analysis & Recurrence Relations',
    description:
      'Big-O/Ω/Θ growth comparisons, Master Theorem (all 3 cases & log-extended Case 2), recursion trees & substitution.',
    syllabusTags: ['Big-O / Θ / Ω', 'Master Theorem', 'Recurrences', 'Growth Rates'],
    videos: [
      ytVideo('Master Theorem for Dividing Functions (Abdul Bari)', 'Abdul Bari', 'Oa_BUDxVLpc'),
      ytVideo('Master Theorem Decreasing Functions (Abdul Bari)', 'Abdul Bari', 'gz0wjdaZ-WU'),
      ...ALGO_BASE_VIDEOS,
    ],
  },
  pick(['gq-alg-001']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Master theorem T(n) = a T(n/b) + n^d
      const configs: [number, number, number][] = [
        [2, 2, 0], [4, 2, 1], [8, 2, 2], [9, 3, 1], [16, 4, 1],
        [2, 2, 1], [4, 2, 2], [8, 2, 3], [3, 3, 1], [9, 3, 2],
        [2, 2, 2], [4, 2, 3], [1, 2, 1], [3, 2, 2], [4, 4, 2],
      ];
      const [a, b, d] = configs[k % configs.length];
      const logba = Math.log(a) / Math.log(b);
      let ans: string;
      if (Math.abs(logba - d) < 1e-9) {
        ans = d === 0 ? 'Θ(log n)' : d === 1 ? 'Θ(n log n)' : `Θ(n^${d} log n)`;
      } else if (logba > d) {
        const p = Math.round(logba);
        ans = p === 1 ? 'Θ(n)' : `Θ(n^${p})`;
      } else {
        ans = d === 1 ? 'Θ(n)' : `Θ(n^${d})`;
      }
      const candidates = [
        'Θ(log n)', 'Θ(n)', 'Θ(n log n)', 'Θ(n^2)', 'Θ(n^2 log n)', 'Θ(n^3)', 'Θ(n^3 log n)',
      ].filter((c) => c !== ans);
      const mult = 1 + (Math.floor(k / configs.length) % 5);
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Find the tight asymptotic bound of T(n) = ${a}T(n/${b}) + ${mult === 1 ? '' : mult}n^${d}:`,
        correct: ans,
        distractors: candidates.slice(0, 3),
        seed: i,
        explanation: `n^(log_${b} ${a}) = n^${Math.round(logba * 100) / 100}, compared with f(n) = Θ(n^${d}) under Master Theorem gives ${ans}.`,
      });
    }
    if (mode === 1) {
      // Decreasing recurrence T(n) = T(n-1) + n^d => Theta(n^(d+1))
      const d = k % 4;
      const c = 1 + (k % 5);
      const ans = d === 0 ? 'Θ(n)' : `Θ(n^${d + 1})`;
      const pool = ['Θ(log n)', 'Θ(n)', 'Θ(n^2)', 'Θ(n^3)', 'Θ(n^4)', 'Θ(2^n)'].filter((x) => x !== ans);
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the tight asymptotic solution to T(n) = T(n - 1) + ${c}n^${d} with T(1) = 1?`,
        correct: ans,
        distractors: pool.slice(0, 3),
        seed: i,
        explanation: `Unrolling Σ_{i=1}^n ${c}·i^${d} yields ${ans}.`,
      });
    }
    if (mode === 2) {
      // T(n) = 2T(n-1) + c => Theta(2^n)
      const a = 2 + (k % 3); // 2, 3, 4
      const c = 1 + (k % 5);
      const ans = `Θ(${a}^n)`;
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Solve the recurrence T(n) = ${a}T(n - 1) + ${c} with T(0) = 1:`,
        correct: ans,
        distractors: [`Θ(n^${a})`, `Θ(${a}^(n/2))`, 'Θ(n log n)'],
        seed: i,
        explanation: `Branching factor ${a} with depth n gives geometric sum Θ(${a}^n).`,
      });
    }
    if (mode === 3) {
      // T(n) = T(sqrt(n)) + c -> Theta(log log n)
      const c = 1 + (k % 6);
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `What is the tight time complexity of T(n) = T(√n) + ${c} with T(2) = 1?`,
        correct: 'Θ(log log n)',
        distractors: ['Θ(log n)', 'Θ(√n)', 'Θ((log n)^2)'],
        seed: i,
        explanation: `Substitute n = 2^m -> S(m) = S(m/2) + ${c} = Θ(log m) = Θ(log log n).`,
      });
    }
    const p = 2 + (k % 4);
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Arrange functions in STRICTLY INCREASING asymptotic order: f₁ = n^${p}, f₂ = ${p}^n, f₃ = n log n (Case #${k + 1}).`,
      correct: 'f₃ < f₁ < f₂',
      distractors: ['f₁ < f₃ < f₂', 'f₃ < f₂ < f₁', 'f₂ < f₁ < f₃'],
      seed: i,
      explanation: `Log-linear (n log n) < polynomial (n^${p}) < exponential (${p}^n).`,
    });
  }
);

// Topic 2: Searching, Sorting & Divide-and-Conquer
const algoSortDcTopic = buildSubTopic(
  {
    id: 'gate-alg-sort-dc',
    slug: 'gate-alg-sort-dc',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Searching, Sorting & Divide-and-Conquer',
    description:
      'Quicksort, Mergesort, Heapsort, Counting/Radix sort, stability, inversion counting, min-swaps cycle decomposition & Quickselect.',
    syllabusTags: ['Sorting Stability', 'Quicksort & Mergesort', 'Inversions', 'Cycle Swaps', 'Binary Search'],
    videos: ALGO_BASE_VIDEOS,
  },
  pick(['gq-alg-002', 'gq-alg-009', 'gq-alg-010', 'gq-alg-017']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const n = 4 + (k % 20);
      const inv = (n * (n - 1)) / 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many inversions exist in a strictly decreasing array of ${n} distinct integers?`,
        answer: inv,
        explanation: `Maximum inversions = n(n - 1)/2 = ${n}×${n - 1}/2 = ${inv}.`,
      });
    }
    if (mode === 1) {
      const n = 5 + (k % 15);
      // Worst-case comparisons in Binary Search = floor(log2(n)) + 1
      const comps = Math.floor(Math.log2(n)) + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In standard Binary Search on a sorted array of ${n} elements, what is the maximum number of key comparisons (1 comparison per probe) in the worst case?`,
        answer: comps,
        explanation: `Max probes = ⌊log₂(${n})⌋ + 1 = ${comps}.`,
      });
    }
    if (mode === 2) {
      // Min swaps to sort a reversed array of length n: floor(n/2)
      const n = 5 + (k % 18);
      const swaps = Math.floor(n / 2);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the MINIMUM number of arbitrary element swaps needed to sort a strictly reverse-sorted array of ${n} distinct integers into ascending order?`,
        answer: swaps,
        explanation: `Reverse permutation decomposes into ⌊${n}/2⌋ transpositions (2-cycles), needing ${swaps} swaps.`,
      });
    }
    if (mode === 3) {
      // Tournament method: find BOTH min and max of n elements in ceil(3n/2) - 2 comparisons
      const n = 10 + k * 2;
      const comps = Math.ceil((3 * n) / 2) - 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `What is the minimum number of element comparisons needed to find BOTH the minimum and maximum of an unsorted array of ${n} elements?`,
        answer: comps,
        explanation: `Pairwise tournament comparison takes ⌈3n/2⌉ - 2 = ${comps} comparisons.`,
      });
    }
    const algos: [string, string, string[]][] = [
      ['Insertion Sort on an already sorted array of n elements', 'Θ(n)', ['Θ(n log n)', 'Θ(n^2)', 'Θ(log n)']],
      ['Mergesort worst-case time complexity', 'Θ(n log n)', ['Θ(n^2)', 'Θ(n)', 'Θ(log n)']],
      ['Randomized Quicksort expected time complexity', 'Θ(n log n)', ['Θ(n^2)', 'Θ(n)', 'Θ(n log^2 n)']],
      ['Counting Sort on n integers in range [0..k]', 'Θ(n + k)', ['Θ(n log n)', 'Θ(n·k)', 'Θ(n^2)']],
    ];
    const [desc, ans, dist] = algos[k % algos.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `What is the tight time complexity of ${desc}? (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${desc} runs in ${ans}.`,
    });
  }
);

// Topic 3: Greedy Algorithms (Huffman, MST, Activity & Knapsack)
const algoGreedyTopic = buildSubTopic(
  {
    id: 'gate-alg-greedy',
    slug: 'gate-alg-greedy',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Greedy Algorithms (Huffman, MST, Activity & Knapsack)',
    description:
      'Huffman coding optimal bit cost, Kruskal/Prim MST properties, Activity Selection, Job Sequencing & Fractional Knapsack.',
    syllabusTags: ['Huffman Coding', 'MST', 'Activity Selection', 'Job Sequencing', 'Fractional Knapsack'],
    videos: ALGO_BASE_VIDEOS,
  },
  pick(['gq-alg-005', 'gq-alg-007', 'gq-alg-011', 'gq-alg-015']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Huffman bit cost for 4 frequencies
      const freqs = [2 + (k % 5), 3 + ((k + 1) % 4), 6 + (k % 5), 10 + (k % 7)].sort((a, b) => a - b);
      const q = [...freqs];
      let cost = 0;
      while (q.length > 1) {
        q.sort((a, b) => a - b);
        const s = q.shift()! + q.shift()!;
        cost += s;
        q.push(s);
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Compute the minimum Huffman weighted path length (total bit cost) for symbol frequencies [${freqs.join(', ')}].`,
        answer: cost,
        explanation: `Repeatedly merging the two smallest frequencies sums internal node weights to ${cost}.`,
      });
    }
    if (mode === 1) {
      // Fractional knapsack
      const cap = 6 + (k % 6) * 2;
      const items: [number, number][] = [
        [4, 20 + (k % 4) * 4],
        [4, 12 + (k % 3) * 4],
        [2, 14 + (k % 2) * 2],
      ];
      const sorted = [...items].sort((a, b) => b[1] / b[0] - a[1] / a[0]);
      let rem = cap;
      let val = 0;
      for (const [w, v] of sorted) {
        const take = Math.min(rem, w);
        val += (take / w) * v;
        rem -= take;
      }
      val = Math.round(val * 100) / 100;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Solve Fractional Knapsack with capacity W = ${cap} and (weight, value) pairs [${items.map((p) => `(${p[0]},${p[1]})`).join(', ')}]. Return maximum profit.`,
        answer: val,
        tolerance: 0.05,
        explanation: `Selecting items greedily by value/weight ratio yields profit ${val}.`,
      });
    }
    if (mode === 2) {
      // Activity selection: non-overlapping pairs (2*t, 2*t+1) + 1 spanning interval
      const count = 4 + (k % 6);
      const ivs = Array.from({ length: count }, (_, idx) => `(${idx * 2},${idx * 2 + 1})`);
      ivs.push(`(0,${count * 2})`);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Given intervals (start, end): ${ivs.join(', ')}, what is the maximum number of mutually non-overlapping activities?`,
        answer: count,
        explanation: `Earliest-finish-time greedy picks all ${count} disjoint unit intervals.`,
      });
    }
    if (mode === 3) {
      // MST edges count in connected graph with V vertices = V - 1
      const v = 6 + (k % 15);
      const extra = 3 + (k % 10);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A connected weighted undirected graph has V = ${v} vertices and E = ${v + extra} edges. How many edges are in any Minimum Spanning Tree (MST)?`,
        answer: v - 1,
        explanation: `Every spanning tree of a connected graph on V vertices has exactly V - 1 = ${v - 1} edges.`,
      });
    }
    const p1 = 50 + (k % 5) * 10;
    const p2 = 30 + (k % 4) * 5;
    const p3 = 20 + (k % 3) * 5;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Three unit-time jobs have deadlines [2, 1, 2] and profits [${p1}, ${p2}, ${p3}]. What is the maximum total profit achievable?`,
      answer: p1 + p3,
      explanation: `Schedule the two highest-profit jobs (${p1} and ${p3}) in slots 2 and 1 for total profit ${p1 + p3}.`,
    });
  }
);

// Topic 4: Dynamic Programming (MCM, LCS, 0/1 Knapsack, LIS)
const algoDpTopic = buildSubTopic(
  {
    id: 'gate-alg-dp',
    slug: 'gate-alg-dp',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Dynamic Programming (MCM, LCS, 0/1 Knapsack, LIS)',
    description:
      'Matrix Chain Multiplication parenthesization, 0/1 Knapsack, Coin Change, LCS, Edit Distance & Longest Increasing Subsequence.',
    syllabusTags: ['Matrix Chain Mult', '0/1 Knapsack', 'LCS', 'LIS', 'Coin Change'],
    videos: [
      ytVideo('Matrix Chain Multiplication DP (Abdul Bari)', 'Abdul Bari', 'prx1psByp7U'),
      ytVideo('0/1 Knapsack Dynamic Programming (Abdul Bari)', 'Abdul Bari', 'nHxBF3CdBsc'),
      ytVideo('Longest Common Subsequence DP (Abdul Bari)', 'Abdul Bari', 'sSno9r4LJx4'),
      ...ALGO_BASE_VIDEOS,
    ],
  },
  pick(['gq-alg-004', 'gq-alg-006', 'gq-alg-008', 'gq-alg-012', 'gq-alg-013', 'gq-alg-014']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // MCM for 3 matrices (p0 x p1), (p1 x p2), (p2 x p3)
      const p0 = 10 + (k % 4) * 5;
      const p1 = 20 + (k % 3) * 5;
      const p2 = 10 + ((k + 1) % 3) * 5;
      const p3 = 5 + (k % 4) * 5;
      const opt1 = p0 * p1 * p2 + p0 * p2 * p3;
      const opt2 = p1 * p2 * p3 + p0 * p1 * p3;
      const ans = Math.min(opt1, opt2);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Matrices A1(${p0}×${p1}), A2(${p1}×${p2}), and A3(${p2}×${p3}) are multiplied. Find the MINIMUM scalar multiplications required.`,
        answer: ans,
        explanation: `((A1·A2)·A3) = ${opt1}; (A1·(A2·A3)) = ${opt2}. Minimum = ${ans}.`,
      });
    }
    if (mode === 1) {
      // 0/1 Knapsack with 3 items
      const cap = 5 + (k % 6);
      const w = [2, 3, 4];
      const v = [3 + (k % 3), 4 + (k % 4), 6 + (k % 3)];
      const dp = new Array(cap + 1).fill(0);
      for (let idx = 0; idx < 3; idx++) {
        for (let c = cap; c >= w[idx]; c--) {
          dp[c] = Math.max(dp[c], dp[c - w[idx]] + v[idx]);
        }
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Solve 0/1 Knapsack with capacity W = ${cap}, weights [${w.join(', ')}], and values [${v.join(', ')}]. Return the maximum value.`,
        answer: dp[cap],
        explanation: `0/1 Knapsack DP table gives maximum value ${dp[cap]} within capacity ${cap}.`,
      });
    }
    if (mode === 2) {
      // Coin change combinations with coins [1, 2, 5] for amount A
      const amount = 6 + (k % 15);
      const dp = new Array(amount + 1).fill(0);
      dp[0] = 1;
      for (const coin of [1, 2, 5]) {
        for (let a = coin; a <= amount; a++) dp[a] += dp[a - coin];
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many distinct combinations of unlimited coins [1, 2, 5] sum to amount ${amount} (order does NOT matter)?`,
        answer: dp[amount],
        explanation: `Unbounded coin-combination DP over {1, 2, 5} for sum ${amount} yields ${dp[amount]} ways.`,
      });
    }
    if (mode === 3) {
      // Subset sum boolean or ways count / Rod cutting max revenue
      const n = 4 + (k % 5);
      const prices = [1, 5 + (k % 2), 8, 9 + (k % 3), 10, 17, 17, 20];
      const dp = new Array(n + 1).fill(0);
      for (let len = 1; len <= n; len++) {
        for (let cut = 1; cut <= len; cut++) {
          dp[len] = Math.max(dp[len], prices[cut - 1] + dp[len - cut]);
        }
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Given rod-cutting prices for lengths 1..${n} as [${prices.slice(0, n).join(', ')}], find the maximum revenue obtainable from a rod of length ${n}.`,
        answer: dp[n],
        explanation: `Bottom-up rod-cutting DP yields optimal revenue ${dp[n]}.`,
      });
    }
    const catalans = [1, 1, 2, 5, 14, 42, 132];
    const nMatrices = 3 + (k % 4); // 3..6 matrices -> Catalan(n-1) parenthesizations
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `How many distinct full parenthesizations exist for multiplying a chain of ${nMatrices} matrices A_1 · A_2 · ... · A_${nMatrices}? (Variant #${k + 1})`,
      answer: catalans[nMatrices - 1],
      explanation: `Number of parenthesizations of ${nMatrices} matrices equals Catalan number C_${nMatrices - 1} = ${catalans[nMatrices - 1]}.`,
    });
  }
);

// Topic 5: Graph Shortest Paths, DFS/BFS & SCC
const algoGraphAlgosTopic = buildSubTopic(
  {
    id: 'gate-alg-graph-paths',
    slug: 'gate-alg-graph-paths',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Graph Shortest Paths, DFS/BFS & SCC',
    description:
      'Dijkstra, Bellman-Ford, Floyd-Warshall all-pairs shortest paths, topological sort, Kosaraju/Tarjan SCC & articulation points.',
    syllabusTags: ['Dijkstra', 'Bellman-Ford', 'Floyd-Warshall', 'Topological Sort', 'SCC'],
    videos: [
      ytVideo('Dijkstra’s Shortest Path Algorithm (Abdul Bari)', 'Abdul Bari', 'XB4MIexjvY0'),
      ...ALGO_BASE_VIDEOS,
    ],
  },
  pick(['gq-alg-003', 'gq-alg-018', 'gq-alg-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const v = 3 + (k % 15);
      const e = v + 2 + (k % 8);
      const relaxations = (v - 1) * e;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many total edge-relaxation checks does standard unoptimized Bellman-Ford perform on a graph with V = ${v} vertices and E = ${e} edges?`,
        answer: relaxations,
        explanation: `Bellman-Ford relaxes all E edges (V - 1) times: (${v} - 1) × ${e} = ${relaxations}.`,
      });
    }
    if (mode === 1) {
      // Floyd-Warshall matrix updates = V^3
      const v = 4 + (k % 12);
      const ops = v * v * v;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many inner-loop (i, j, k) distance-relaxation iterations does Floyd-Warshall execute on a directed graph with V = ${v} vertices?`,
        answer: ops,
        explanation: `Three nested loops each from 1..V perform V³ = ${v}³ = ${ops} iterations.`,
      });
    }
    if (mode === 2) {
      // Topological sort orders of a DAG with n independent vertices = n! or chain with k branches
      const n = 3 + (k % 4); // 3..6
      let factN = 1;
      for (let t = 2; t <= n; t++) factN *= t;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many valid topological orderings exist for an edgeless DAG with ${n} vertices (Case #${k + 1})?`,
        answer: factN,
        explanation: `With zero precedence constraints, all ${n}! = ${factN} permutations are valid topological orders.`,
      });
    }
    if (mode === 3) {
      // Max edges in an n-vertex DAG = n(n-1)/2
      const n = 4 + (k % 15);
      const maxEdges = (n * (n - 1)) / 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the MAXIMUM number of directed edges a Directed Acyclic Graph (DAG) on ${n} vertices can contain?`,
        answer: maxEdges,
        explanation: `Orienting edges strictly forward along a topological order allows at most C(${n}, 2) = ${maxEdges} edges.`,
      });
    }
    const questions: [string, string, string[]][] = [
      ['Which algorithm computes All-Pairs Shortest Paths (APSP) in O(V³) time and handles negative edge weights (no negative cycles)?', 'Floyd-Warshall', ['Prim’s MST', 'Topological Sort', 'Kosaraju’s SCC']],
      ['What is the time complexity of Kahn’s BFS-based Topological Sort using adjacency lists?', 'O(V + E)', ['O(V^2)', 'O(VE)', 'O(E log V)']],
      ['Which condition MUST hold for Dijkstra’s algorithm to guarantee exact shortest paths?', 'All edge weights are non-negative', ['Graph must be a DAG', 'Graph must be undirected', 'Edge weights must be distinct']],
    ];
    const [prompt, ans, dist] = questions[k % questions.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `${prompt} (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${ans} is the exact graph algorithm property.`,
    });
  }
);

// Topic 6: P, NP, NP-Completeness & Polynomial Reductions
const algoNpTopic = buildSubTopic(
  {
    id: 'gate-alg-np-completeness',
    slug: 'gate-alg-np-completeness',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 6,
    title: 'P, NP, NP-Completeness & Polynomial Reductions',
    description:
      'Classes P, NP, NP-Hard, NP-Complete, Cook-Levin 3-SAT, polynomial-time many-one reductions A ≤_p B & 2-SAT vs 3-SAT.',
    syllabusTags: ['P vs NP', 'NP-Complete', 'NP-Hard', 'Reductions', '3-SAT / Vertex Cover'],
    videos: ALGO_BASE_VIDEOS,
  },
  pick(['gq-alg-016']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const pairs: [string, string, string[]][] = [
        ['2-SAT', 'In P (solvable in linear time via implication SCCs)', ['NP-Complete', 'Undecidable', 'Requires exponential time unconditionally']],
        ['3-SAT', 'NP-Complete', ['Known to be in P', 'Undecidable', 'In L but not P']],
        ['Halting Problem', 'NP-Hard (and Undecidable, not in NP)', ['NP-Complete', 'In P', 'In co-NP']],
        ['Shortest Path with non-negative weights', 'In P', ['NP-Complete', 'NP-Hard only', 'Undecidable']],
        ['0/1 Knapsack (Decision)', 'NP-Complete (weakly)', ['Undecidable', 'Always O(n) independent of W', 'Not in NP']],
        ['Minimum Spanning Tree (Decision)', 'In P', ['NP-Complete', 'Undecidable', 'NP-Hard only']],
        ['Travelling Salesperson (Decision)', 'NP-Complete', ['In P', 'Undecidable', 'In NC_0 only']],
      ];
      const [prob, ans, dist] = pairs[k % pairs.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the established complexity classification of the "${prob}" decision problem? (Set #${k + 1})`,
        correct: ans,
        distractors: dist,
        seed: i,
        explanation: `${prob} is classified as: ${ans}.`,
      });
    }
    if (mode === 1) {
      const probs: [string, string, string[]][] = [
        ['A ≤_p B and B ∈ P', 'A ∈ P', ['B ∈ NP-Complete', 'A is Undecidable', 'P ≠ NP']],
        ['A ≤_p B and A is NP-Hard', 'B is NP-Hard', ['B ∈ P', 'A ∈ P', 'B ∈ NP unconditionally']],
        ['A ≤_p B and A is NP-Complete and B ∈ NP', 'B is NP-Complete', ['B ∈ P', 'A ∈ P', 'B is Undecidable']],
      ];
      const [prem, ans, dist] = probs[k % probs.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Assuming polynomial-time reduction, if ${prem}, what MUST follow? (Variant #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `If A reduces to B in poly-time, B is at least as hard as A: ${prem} => ${ans}.`,
      });
    }
    if (mode === 2) {
      // Independent Set + Vertex Cover relation: |V| = minVC + maxIS
      const v = 10 + (k % 15);
      const vc = 3 + (k % 6);
      const is = v - vc;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `An undirected graph G has V = ${v} vertices and a minimum Vertex Cover of size ${vc}. What is the size of its maximum Independent Set?`,
        answer: is,
        explanation: `S is a Vertex Cover iff V \\ S is an Independent Set. Hence max |IS| = ${v} - ${vc} = ${is}.`,
      });
    }
    if (mode === 3) {
      const vars = 3 + (k % 4);
      // 3-SAT clause count or total truth assignments = 2^vars
      const assigns = 1 << vars;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many total truth assignments exist to check by brute force for a 3-SAT formula over ${vars} Boolean variables? (Trial #${k + 1})`,
        answer: assigns,
        explanation: `Each of the ${vars} Boolean variables has 2 choices, giving 2^${vars} = ${assigns} assignments.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Which statements hold under the assumption P ≠ NP? (Select all that apply, Check #${k + 1})`,
      options: [
        'No NP-Complete problem can be solved in deterministic polynomial time',
        'Every problem in P is also in NP',
        'NP-Hard problems cannot belong to P',
        'Every problem in NP is NP-Complete',
      ],
      correctIndices: [0, 1, 2],
      explanation: `Under P ≠ NP, P ⊊ NP, NP-Complete ∩ P = ∅, and NP-Hard problems cannot be in P; however P problems in NP are not NP-Complete.`,
    });
  }
);

export const ALGORITHMS_SUBTOPICS: GateSubTopic[] = [
  algoAsymptoticTopic,
  algoSortDcTopic,
  algoGreedyTopic,
  algoDpTopic,
  algoGraphAlgosTopic,
  algoNpTopic,
];
