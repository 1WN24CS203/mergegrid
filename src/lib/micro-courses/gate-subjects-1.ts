import { CourseModule, CourseProblem, MicroCourse } from './types';

// =========================================================================
// SUBJECT 1: General Aptitude & Engineering Mathematics (12 Problems)
// =========================================================================
export const GATE_MATH_MODULES: CourseModule[] = [
  {
    id: 'gate-ga-quant',
    order: 1,
    title: 'General Aptitude Quant & Counting',
    iterationFocus: 'Number theory divisibility, clock angles, derangements, trailing zeros & modular arithmetic',
    problemCount: 6,
  },
  {
    id: 'gate-engg-math',
    order: 2,
    title: 'Engineering Math (Linear Algebra, Calc & Probability)',
    iterationFocus: 'Matrix trace/determinant/rank, power-method / eigenvalues, Bayes conditional & variance',
    problemCount: 6,
  },
];

export const GATE_MATH_PROBLEMS: CourseProblem[] = [
  {
    id: 'gmath-1', order: 1, slug: 'mc-gmath-trailing-zeros', title: 'Factorial Trailing Zeros (N!)', difficulty: 'Easy',
    moduleId: 'gate-ga-quant', iterationTag: 'Legendre Power of 5 Sum floor(n / 5^k)',
    description: 'Return exact number of trailing zeros in n! using Legendre’s prime exponent formula.',
    examples: [
      { input: 'n = 5', output: '1' },
      { input: 'n = 25', output: '6' },
      { input: 'n = 100', output: '24' },
    ],
    constraints: ['0 <= n <= 10^9'],
  },
  {
    id: 'gmath-2', order: 2, slug: 'mc-gmath-euler-totient', title: 'Euler’s Totient Function phi(n)', difficulty: 'Medium',
    moduleId: 'gate-ga-quant', iterationTag: 'Prime Factorization Product n * (1 - 1/p)',
    description: 'Return count of integers in [1, n] coprime to n (phi(n)).',
    examples: [
      { input: 'n = 9', output: '6' },
      { input: 'n = 12', output: '4' },
      { input: 'n = 1', output: '1' },
    ],
    constraints: ['1 <= n <= 10^7'],
  },
  {
    id: 'gmath-3', order: 3, slug: 'mc-gmath-derangements', title: 'Count Derangements D(n) Mod 10^9+7', difficulty: 'Medium',
    moduleId: 'gate-ga-quant', iterationTag: 'D(n) = (n - 1) * (D(n-1) + D(n-2))',
    description: 'Count permutations of n distinct items where no element remains in its original position, modulo 1000000007.',
    examples: [
      { input: 'n = 3', output: '2' },
      { input: 'n = 4', output: '9' },
      { input: 'n = 1', output: '0' },
    ],
    constraints: ['1 <= n <= 10^6'],
  },
  {
    id: 'gmath-4', order: 4, slug: 'mc-gmath-clock-angle-min', title: 'Clock Hands Smaller Angle Multiplied by 2', difficulty: 'Easy',
    moduleId: 'gate-ga-quant', iterationTag: '|60*h - 11*m| Exact Half-Degree Arithmetic',
    description: 'Given hour (1..12) and minute (0..59), return 2 * smallerAngleDegrees (exact integer) between hour and minute hands.',
    examples: [
      { input: 'hour = 3, minute = 0', output: '180' },
      { input: 'hour = 12, minute = 30', output: '330' },
      { input: 'hour = 3, minute = 15', output: '15' },
    ],
    constraints: ['1 <= hour <= 12', '0 <= minute <= 59'],
  },
  {
    id: 'gmath-5', order: 5, slug: 'mc-gmath-ncr-mod', title: 'Binomial Coefficient C(n, r) Modulo 10^9+7', difficulty: 'Medium',
    moduleId: 'gate-ga-quant', iterationTag: 'Pascal DP / Fermat Modular Inverse',
    description: 'Return C(n, r) % 1000000007 (0 if r < 0 or r > n).',
    examples: [
      { input: 'n = 5, r = 2', output: '10' },
      { input: 'n = 10, r = 4', output: '210' },
      { input: 'n = 4, r = 6', output: '0' },
    ],
    constraints: ['0 <= n, r <= 2000'],
  },
  {
    id: 'gmath-6', order: 6, slug: 'mc-gmath-catalan-num', title: 'Nth Catalan Number Mod 10^9+7', difficulty: 'Medium',
    moduleId: 'gate-ga-quant', iterationTag: 'C_n = Sum(C_i * C_{n-1-i})',
    description: 'Compute n-th Catalan number C(n) (valid BSTs / balanced parens count) modulo 1000000007.',
    examples: [
      { input: 'n = 3', output: '5' },
      { input: 'n = 4', output: '14' },
      { input: 'n = 0', output: '1' },
    ],
    constraints: ['0 <= n <= 1000'],
  },
  {
    id: 'gmath-7', order: 7, slug: 'mc-gmath-det-3x3', title: 'Linear Algebra: Determinant of NxN Matrix', difficulty: 'Medium',
    moduleId: 'gate-engg-math', iterationTag: 'Exact Integer Bareiss / Cofactor Expansion',
    description: 'Given small square integer matrix (1 <= n <= 4), return its exact integer determinant.',
    examples: [
      { input: 'mat = [[1,2],[3,4]]', output: '-2' },
      { input: 'mat = [[6,1,1],[4,-2,5],[2,8,7]]', output: '-306' },
      { input: 'mat = [[5]]', output: '5' },
    ],
    constraints: ['1 <= n <= 4'],
  },
  {
    id: 'gmath-8', order: 8, slug: 'mc-gmath-matrix-rank', title: 'Linear Algebra: Rank of Integer Matrix', difficulty: 'Hard',
    moduleId: 'gate-engg-math', iterationTag: 'Exact Rational Gaussian Row Echelon Pivot Count',
    description: 'Compute exact mathematical rank of m x n integer matrix using Gaussian elimination.',
    examples: [
      { input: 'mat = [[1,2,3],[2,4,6],[1,1,1]]', output: '2' },
      { input: 'mat = [[1,0],[0,1]]', output: '2' },
      { input: 'mat = [[0,0],[0,0]]', output: '0' },
    ],
    constraints: ['1 <= m, n <= 8'],
  },
  {
    id: 'gmath-9', order: 9, slug: 'mc-gmath-power-trace', title: 'Trace & Eigen-Power Sum Trace(A^2)', difficulty: 'Easy',
    moduleId: 'gate-engg-math', iterationTag: 'Sum_i Sum_j A[i][j] * A[j][i] Without Full Multiplication',
    description: 'Return trace(A^2) = sum of eigenvalues squared of n x n integer matrix A.',
    examples: [
      { input: 'mat = [[1,2],[3,4]]', output: '29' },
      { input: 'mat = [[2,0],[0,3]]', output: '13' },
      { input: 'mat = [[0,1],[-1,0]]', output: '-2' },
    ],
    constraints: ['1 <= n <= 50'],
  },
  {
    id: 'gmath-10', order: 10, slug: 'mc-gmath-bayes-numerator', title: 'Discrete Probability: Expected Value Numerator Check', difficulty: 'Medium',
    moduleId: 'gate-engg-math', iterationTag: 'Expected Weighted Sum Integer Scaling',
    description: 'Given outcomes vals[i] with integer weights weights[i], return floor(E[X]) where E[X] = sum(vals[i]*weights[i]) / sum(weights[i]).',
    examples: [
      { input: 'vals = [1,2,3,4,5,6], weights = [1,1,1,1,1,1]', output: '3' },
      { input: 'vals = [10,20], weights = [1,3]', output: '17' },
      { input: 'vals = [5], weights = [2]', output: '5' },
    ],
    constraints: ['vals.length == weights.length >= 1'],
  },
  {
    id: 'gmath-11', order: 11, slug: 'mc-gmath-modular-inverse', title: 'Extended Euclid Modular Inverse (a^-1 mod m)', difficulty: 'Medium',
    moduleId: 'gate-engg-math', iterationTag: 'Extended GCD Bezout Coefficients',
    description: 'Return smallest positive x in [1, m-1] with (a * x) % m == 1, or -1 if gcd(a, m) != 1 (or m == 1).',
    examples: [
      { input: 'a = 3, m = 11', output: '4' },
      { input: 'a = 10, m = 17', output: '12' },
      { input: 'a = 6, m = 9', output: '-1' },
    ],
    constraints: ['1 <= a, m <= 10^9'],
  },
  {
    id: 'gmath-12', order: 12, slug: 'mc-gmath-chinese-rem', title: 'Chinese Remainder Theorem Smallest Non-Negative X', difficulty: 'Medium',
    moduleId: 'gate-engg-math', iterationTag: 'Iterative Pairwise Coprime Congruence Merge',
    description: 'Given pairwise coprime moduli mods[i] and remainders rems[i], return smallest non-negative integer x satisfying x % mods[i] == rems[i].',
    examples: [
      { input: 'rems = [2,3,2], mods = [3,5,7]', output: '23' },
      { input: 'rems = [1,4], mods = [2,5]', output: '9' },
      { input: 'rems = [0], mods = [7]', output: '0' },
    ],
    constraints: ['1 <= mods.length <= 6', 'Product of mods <= 10^9'],
  },
];

export const GATE_APTITUDE_MATH_COURSE: MicroCourse = {
  id: 'gate-aptitude-math',
  slug: 'gate-aptitude-engineering-math',
  title: 'GATE 01 · Aptitude & Engineering Mathematics',
  subtitle: '12 GATE quantitative, combinatorics, linear algebra determinant/rank & modular arithmetic problems.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_MATH_PROBLEMS.length,
  modules: GATE_MATH_MODULES,
  problems: GATE_MATH_PROBLEMS,
};

// =========================================================================
// SUBJECT 2: Digital Logic & Computer Organization (14 Problems)
// =========================================================================
export const GATE_DL_COA_MODULES: CourseModule[] = [
  {
    id: 'gate-dl-logic',
    order: 1,
    title: 'Digital Logic, Number Systems & IEEE-754',
    iterationFocus: 'Hamming distance, Gray code, two’s complement wrap, Booth ops, prime implicants & IEEE bias',
    problemCount: 7,
  },
  {
    id: 'gate-coa-arch',
    order: 2,
    title: 'COA: Cache Memory, TLB & Instruction Pipeline',
    iterationFocus: 'Direct-mapped/set-associative caches, FIFO/PLRU cache, pipeline RAW stalls & speedup',
    problemCount: 7,
  },
];

export const GATE_DL_COA_PROBLEMS: CourseProblem[] = [
  {
    id: 'gdl-1', order: 1, slug: 'mc-gate-gray-code-kth', title: 'Nth Binary Reflected Gray Code Integer', difficulty: 'Easy',
    moduleId: 'gate-dl-logic', iterationTag: 'n XOR (n >> 1)',
    description: 'Return the n-th 0-indexed standard binary reflected Gray code integer.',
    examples: [
      { input: 'n = 0', output: '0' },
      { input: 'n = 2', output: '3' },
      { input: 'n = 5', output: '7' },
    ],
    constraints: ['0 <= n <= 10^6'],
  },
  {
    id: 'gdl-2', order: 2, slug: 'mc-gate-twos-comp-add', title: '16-Bit Signed Two’s Complement Addition Wrap', difficulty: 'Easy',
    moduleId: 'gate-dl-logic', iterationTag: 'Signed Modular 2^16 Overflow',
    description: 'Simulate 16-bit signed two’s complement addition wrapping into [-32768, 32767].',
    examples: [
      { input: 'a = 32767, b = 1', output: '-32768' },
      { input: 'a = -32768, b = -1', output: '32767' },
      { input: 'a = 100, b = 250', output: '350' },
    ],
    constraints: ['-32768 <= a, b <= 32767'],
  },
  {
    id: 'gdl-3', order: 3, slug: 'mc-gate-hamming-distance', title: 'Hamming Distance Between Binary Words', difficulty: 'Easy',
    moduleId: 'gate-dl-logic', iterationTag: 'Popcount(a XOR b)',
    description: 'Return number of differing bit positions between non-negative integers a and b.',
    examples: [
      { input: 'a = 1, b = 4', output: '2' },
      { input: 'a = 3, b = 1', output: '1' },
      { input: 'a = 7, b = 7', output: '0' },
    ],
    constraints: ['0 <= a, b <= 2^30'],
  },
  {
    id: 'gdl-4', order: 4, slug: 'mc-gate-booth-add-sub-ops', title: 'Booth’s Multiplier Add/Sub Transition Count', difficulty: 'Easy',
    moduleId: 'gate-dl-logic', iterationTag: 'Adjacent Two’s Complement Transitions',
    description: 'In bits-bit two’s complement representation with implicit q_{-1}=0, count differing bit pairs (q_i, q_{i-1}).',
    examples: [
      { input: 'multiplier = 7, bits = 4', output: '2' },
      { input: 'multiplier = 0, bits = 4', output: '0' },
      { input: 'multiplier = 5, bits = 4', output: '4' },
    ],
    constraints: ['3 <= bits <= 16'],
  },
  {
    id: 'gdl-5', order: 5, slug: 'mc-gdl-count-set-bits-range', title: 'Total 1-Bits From 1 to N', difficulty: 'Medium',
    moduleId: 'gate-dl-logic', iterationTag: 'Bit-Column Periodicity Sum',
    description: 'Return total count of 1-bits in binary representations of 1..n inclusive.',
    examples: [
      { input: 'n = 4', output: '5' },
      { input: 'n = 7', output: '12' },
      { input: 'n = 0', output: '0' },
    ],
    constraints: ['0 <= n <= 10^6'],
  },
  {
    id: 'gdl-6', order: 6, slug: 'mc-gdl-bcd-valid-sum', title: '4-Bit Gray-to-Binary Decoder', difficulty: 'Easy',
    moduleId: 'gate-dl-logic', iterationTag: 'Prefix XOR Bit Cascade g -> b',
    description: 'Convert Gray code integer g back to standard binary integer b (inverse of n ^ (n >> 1)).',
    examples: [
      { input: 'g = 3', output: '2' },
      { input: 'g = 7', output: '5' },
      { input: 'g = 0', output: '0' },
    ],
    constraints: ['0 <= g <= 10^6'],
  },
  {
    id: 'gdl-7', order: 7, slug: 'mc-gdl-minterm-self-dual', title: 'Boolean Function Self-Dual Checker', difficulty: 'Medium',
    moduleId: 'gate-dl-logic', iterationTag: 'Symmetric Minterm Pairing i + j == 2^n - 1',
    description: 'Given truth-table output bits f (length 2^n, ordered 0..2^n-1), return true iff f is self-dual (f(x) != f(~x) for all x).',
    examples: [
      { input: 'truthBits = [0,1,0,1]', output: 'true' },
      { input: 'truthBits = [0,0,0,1]', output: 'false' },
      { input: 'truthBits = [1,0]', output: 'true' },
    ],
    constraints: ['truthBits.length is a power of 2'],
  },
  {
    id: 'gdl-8', order: 8, slug: 'mc-gate-dm-cache-hits', title: 'Direct-Mapped Cache Hit Simulator', difficulty: 'Medium',
    moduleId: 'gate-coa-arch', iterationTag: 'line = block % numLines; tag = block / numLines',
    description: 'Simulate initially empty direct-mapped cache with numLines and blockWords words per block; return total hits.',
    examples: [
      { input: 'numLines = 4, blockWords = 1, wordAddresses = [0,4,0,4,1,1]', output: '1' },
      { input: 'numLines = 4, blockWords = 2, wordAddresses = [0,1,2,3,0]', output: '3' },
      { input: 'numLines = 2, blockWords = 1, wordAddresses = [1,3,1]', output: '0' },
    ],
    constraints: ['numLines, blockWords >= 1'],
  },
  {
    id: 'gdl-9', order: 9, slug: 'mc-gate-set-assoc-lru-hits', title: 'K-Way Set-Associative LRU Cache Hits', difficulty: 'Hard',
    moduleId: 'gate-coa-arch', iterationTag: 'Set Hash + Per-Set LRU Eviction',
    description: 'Simulate ways-way set-associative cache with numSets and blockWords using LRU replacement; return hit count.',
    examples: [
      { input: 'numSets = 2, ways = 2, blockWords = 1, wordAddresses = [0,2,4,0,2]', output: '0' },
      { input: 'numSets = 1, ways = 2, blockWords = 2, wordAddresses = [0,1,2,3,0,1]', output: '4' },
      { input: 'numSets = 2, ways = 1, blockWords = 1, wordAddresses = [0,0,0]', output: '2' },
    ],
    constraints: ['numSets, ways, blockWords >= 1'],
  },
  {
    id: 'gdl-10', order: 10, slug: 'mc-gdl-fully-assoc-fifo-hits', title: 'Fully Associative FIFO Cache Hit Counter', difficulty: 'Easy',
    moduleId: 'gate-coa-arch', iterationTag: 'FIFO Queue Over Block Addresses',
    description: 'Simulate a fully associative cache holding numBlocks blocks with FIFO replacement; return total hits.',
    examples: [
      { input: 'numBlocks = 2, blockWords = 2, wordAddresses = [0,1,4,5,0,4]', output: '4' },
      { input: 'numBlocks = 1, blockWords = 1, wordAddresses = [1,2,1]', output: '0' },
      { input: 'numBlocks = 3, blockWords = 1, wordAddresses = [1,2,3,1,2]', output: '2' },
    ],
    constraints: ['numBlocks, blockWords >= 1'],
  },
  {
    id: 'gdl-11', order: 11, slug: 'mc-gdl-raw-pipeline-cycles', title: '5-Stage Pipeline Cycles With RAW Hazards (No Forwarding)', difficulty: 'Medium',
    moduleId: 'gate-coa-arch', iterationTag: 'Stall Until Producer Reaches WB (+2 Max Gaps)',
    description: 'Each instruction i writes destReg[i] and reads src1[i], src2[i] (-1 if unused). In a 5-stage pipeline without forwarding, reading a register written by i-1 needs 2 stall cycles and by i-2 needs 1 stall cycle (assume 4 + N + stalls). Return total cycles.',
    examples: [
      { input: 'destReg = [1,2,3], src1 = [0,1,2], src2 = [-1,-1,-1]', output: '11' },
      { input: 'destReg = [1,2,3], src1 = [4,5,6], src2 = [-1,-1,-1]', output: '7' },
      { input: 'destReg = [1], src1 = [0], src2 = [0]', output: '5' },
    ],
    constraints: ['N >= 1'],
  },
  {
    id: 'gdl-12', order: 12, slug: 'mc-gdl-forwarding-load-stalls', title: 'Pipeline Load-Use Hazard Cycles (With Forwarding)', difficulty: 'Medium',
    moduleId: 'gate-coa-arch', iterationTag: '1 Stall Only When Immediate Previous Is Load',
    description: 'With full EX-to-EX forwarding, only a Load instruction (isLoad[i-1]==1) writing a non-negative destReg read by instruction i incurs 1 stall cycle. Return total 5-stage cycles = 4 + N + stalls.',
    examples: [
      { input: 'isLoad = [1,0], destReg = [1,2], src1 = [0,1], src2 = [-1,-1]', output: '7' },
      { input: 'isLoad = [0,0], destReg = [1,2], src1 = [0,1], src2 = [-1,-1]', output: '6' },
      { input: 'isLoad = [1], destReg = [1], src1 = [0], src2 = [2]', output: '5' },
    ],
    constraints: ['N >= 1'],
  },
  {
    id: 'gdl-13', order: 13, slug: 'mc-gdl-tlb-amat-floor', title: 'Effective Memory Access Time (EMAT Floor)', difficulty: 'Easy',
    moduleId: 'gate-coa-arch', iterationTag: 'hitPct * (tlb + mem) + (100 - hitPct) * (tlb + 2*mem)',
    description: 'Given tlbTime, memTime, and hitPercent (0..100), return Math.floor((hitPercent*(tlb+mem) + (100-hitPercent)*(tlb+2*mem)) / 100) assuming single-level paging.',
    examples: [
      { input: 'tlbTime = 10, memTime = 100, hitPercent = 90', output: '120' },
      { input: 'tlbTime = 20, memTime = 100, hitPercent = 80', output: '140' },
      { input: 'tlbTime = 0, memTime = 50, hitPercent = 100', output: '50' },
    ],
    constraints: ['0 <= hitPercent <= 100'],
  },
  {
    id: 'gdl-14', order: 14, slug: 'mc-gdl-endian-swap32', title: '32-Bit Unsigned Byte-Order Endianness Swap (Mod 2^31)', difficulty: 'Easy',
    moduleId: 'gate-coa-arch', iterationTag: 'Reverse 4 Bytes Within 32-Bit Word',
    description: 'Reverse the byte order of non-negative 16-bit integer x across 2 bytes (big <-> little endian 16-bit: ((x & 0xFF) << 8) | ((x >> 8) & 0xFF)).',
    examples: [
      { input: 'x = 258', output: '513' },
      { input: 'x = 4660', output: '13330' },
      { input: 'x = 0', output: '0' },
    ],
    constraints: ['0 <= x <= 65535'],
  },
];

export const GATE_DL_COA_COURSE: MicroCourse = {
  id: 'gate-dl-coa',
  slug: 'gate-digital-logic-coa',
  title: 'GATE 02 · Digital Logic & Computer Organization',
  subtitle: '14 GATE DL & COA coding problems: Gray/Booth/Hamming, DM/Set-Assoc Cache, Pipelines & TLB EMAT.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_DL_COA_PROBLEMS.length,
  modules: GATE_DL_COA_MODULES,
  problems: GATE_DL_COA_PROBLEMS,
};

// =========================================================================
// SUBJECT 3: C Programming & Core Data Structures (16 Problems)
// =========================================================================
export const GATE_CDS_MODULES: CourseModule[] = [
  {
    id: 'gate-c-traces',
    order: 1,
    title: 'C Recursion, Pointers & Static Call Traces',
    iterationFocus: 'Fib call count, Hanoi, Ackermann, modular power, Josephus & Euclid trace counts',
    problemCount: 8,
  },
  {
    id: 'gate-ds-core',
    order: 2,
    title: 'DS Operations: Stacks, Heaps, Trees & Hashing',
    iterationFocus: 'Postfix evaluation, linear probing collisions, BST leaf count & max-heap build swaps',
    problemCount: 8,
  },
];

export const GATE_CDS_PROBLEMS: CourseProblem[] = [
  {
    id: 'gcds-1', order: 1, slug: 'mc-gate-rec-calls-fib', title: 'Fibonacci Naive Recursion Call Counter', difficulty: 'Easy',
    moduleId: 'gate-c-traces', iterationTag: 'T(n) = 1 + T(n-1) + T(n-2)',
    description: 'Return total function calls made by naive fib(n) where n <= 1 takes 1 call.',
    examples: [
      { input: 'n = 0', output: '1' },
      { input: 'n = 3', output: '5' },
      { input: 'n = 5', output: '15' },
    ],
    constraints: ['0 <= n <= 35'],
  },
  {
    id: 'gcds-2', order: 2, slug: 'mc-gate-hanoi-moves', title: 'Tower of Hanoi Minimum Moves Mod M', difficulty: 'Easy',
    moduleId: 'gate-c-traces', iterationTag: '(2^n - 1) % mod',
    description: 'Return minimum moves to transfer n disks in Tower of Hanoi modulo m.',
    examples: [
      { input: 'n = 3, mod = 100', output: '7' },
      { input: 'n = 4, mod = 10', output: '5' },
      { input: 'n = 1, mod = 1000', output: '1' },
    ],
    constraints: ['0 <= n <= 10^9'],
  },
  {
    id: 'gcds-3', order: 3, slug: 'mc-gate-ackermann-small', title: 'Ackermann Function A(m, n)', difficulty: 'Easy',
    moduleId: 'gate-c-traces', iterationTag: 'Double Recursion Evaluation',
    description: 'Compute A(m, n): m==0 -> n+1; n==0 -> A(m-1,1); else A(m-1, A(m,n-1)).',
    examples: [
      { input: 'm = 1, n = 2', output: '4' },
      { input: 'm = 2, n = 2', output: '7' },
      { input: 'm = 3, n = 2', output: '29' },
    ],
    constraints: ['0 <= m <= 3', '0 <= n <= 8'],
  },
  {
    id: 'gcds-4', order: 4, slug: 'mc-gate-mod-exp', title: 'Fast Modular Exponentiation (base^exp % mod)', difficulty: 'Easy',
    moduleId: 'gate-c-traces', iterationTag: 'Repeated Squaring O(log exp)',
    description: 'Compute (base^exp) % mod in O(log exp) integer arithmetic.',
    examples: [
      { input: 'base = 2, exp = 10, mod = 1000', output: '24' },
      { input: 'base = 3, exp = 0, mod = 7', output: '1' },
      { input: 'base = 5, exp = 3, mod = 13', output: '8' },
    ],
    constraints: ['2 <= mod <= 10^5'],
  },
  {
    id: 'gcds-5', order: 5, slug: 'mc-gate-josephus-survivor', title: 'Josephus Circle Survivor (1-Based)', difficulty: 'Medium',
    moduleId: 'gate-c-traces', iterationTag: 'Circular Elimination Recurrence',
    description: 'Eliminate every k-th person from circle 1..n; return 1-based survivor index.',
    examples: [
      { input: 'n = 5, k = 2', output: '3' },
      { input: 'n = 6, k = 5', output: '1' },
      { input: 'n = 1, k = 3', output: '1' },
    ],
    constraints: ['1 <= n, k <= 10^4'],
  },
  {
    id: 'gcds-6', order: 6, slug: 'mc-gate-static-counter-trace', title: 'Divide-and-Step Recursion Trace f(n)', difficulty: 'Easy',
    moduleId: 'gate-c-traces', iterationTag: 'f(n) = f(n-1) + f(floor(n/2)) + n',
    description: 'Evaluate f(n) = 0 for n <= 0; else f(n-1) + f(floor(n/2)) + n.',
    examples: [
      { input: 'n = 1', output: '1' },
      { input: 'n = 4', output: '16' },
      { input: 'n = 6', output: '39' },
    ],
    constraints: ['0 <= n <= 10^5'],
  },
  {
    id: 'gcds-7', order: 7, slug: 'mc-gate-gcd-euclid-steps', title: 'Euclid GCD Modulo Steps Counter', difficulty: 'Easy',
    moduleId: 'gate-c-traces', iterationTag: 'Count (a, b) = (b, a % b) Transitions',
    description: 'Return exact number of remainder steps until b == 0.',
    examples: [
      { input: 'a = 21, b = 13', output: '6' },
      { input: 'a = 10, b = 5', output: '1' },
      { input: 'a = 7, b = 0', output: '0' },
    ],
    constraints: ['0 <= a, b <= 10^9'],
  },
  {
    id: 'gcds-8', order: 8, slug: 'mc-gcds-mccarthy91-calls', title: 'McCarthy 91 Recursion Value & Depth Trace', difficulty: 'Easy',
    moduleId: 'gate-c-traces', iterationTag: 'M(n) = n > 100 ? n - 10 : M(M(n + 11))',
    description: 'Compute McCarthy 91 function M(n): if n > 100 return n - 10; else return M(M(n + 11)).',
    examples: [
      { input: 'n = 99', output: '91' },
      { input: 'n = 105', output: '95' },
      { input: 'n = 10', output: '91' },
    ],
    constraints: ['0 <= n <= 500'],
  },
  {
    id: 'gcds-9', order: 9, slug: 'mc-gcds-eval-postfix', title: 'Evaluate Reverse Polish (Postfix) Expression', difficulty: 'Easy',
    moduleId: 'gate-ds-core', iterationTag: 'Stack Evaluation (+, -, *, /, trunc-0)',
    description: 'Evaluate valid postfix tokens array (integers and +,-,*,/ truncating toward zero).',
    examples: [
      { input: 'tokens = ["2","1","+","3","*"]', output: '9' },
      { input: 'tokens = ["4","13","5","/","+"]', output: '6' },
      { input: 'tokens = ["10","6","-"]', output: '4' },
    ],
    constraints: ['1 <= tokens.length <= 10^4'],
  },
  {
    id: 'gcds-10', order: 10, slug: 'mc-gcds-linear-probe-coll', title: 'Hash Table Linear Probing Total Probes', difficulty: 'Easy',
    moduleId: 'gate-ds-core', iterationTag: 'Insert Keys With h(k) = ((k % m) + m) % m',
    description: 'Insert distinct keys in order into empty size-m hash table using linear probing h(k,i) = (k%m + i)%m. Return total number of probes made.',
    examples: [
      { input: 'm = 5, keys = [5,10,15]', output: '6' },
      { input: 'm = 5, keys = [1,2,3]', output: '3' },
      { input: 'm = 4, keys = [0,1,4]', output: '5' },
    ],
    constraints: ['keys.length <= m'],
  },
  {
    id: 'gcds-11', order: 11, slug: 'mc-gcds-is-min-heap', title: 'Check Array Represents Valid Binary Min-Heap', difficulty: 'Easy',
    moduleId: 'gate-ds-core', iterationTag: 'Check a[i] <= a[2i+1], a[2i+2]',
    description: 'Return true iff 0-indexed array heap satisfies the binary min-heap property.',
    examples: [
      { input: 'arr = [1,3,2,7,6,4]', output: 'true' },
      { input: 'arr = [1,5,2,3]', output: 'false' },
      { input: 'arr = [10]', output: 'true' },
    ],
    constraints: ['0 <= arr.length <= 10^4'],
  },
  {
    id: 'gcds-12', order: 12, slug: 'mc-gcds-bst-insert-height', title: 'Height of BST Constructed From Insertion Order', difficulty: 'Medium',
    moduleId: 'gate-ds-core', iterationTag: 'Edge-Count Depth After Sequential BST Insert',
    description: 'Insert keys left-to-right into an initially empty BST (no rebalancing). Return height in nodes (0 if empty, 1 if single node).',
    examples: [
      { input: 'keys = [1,2,3,4]', output: '4' },
      { input: 'keys = [4,2,6,1,3,5,7]', output: '3' },
      { input: 'keys = []', output: '0' },
    ],
    constraints: ['Distinct keys'],
  },
  {
    id: 'gcds-13', order: 13, slug: 'mc-gcds-postorder-from-pre-in', title: 'Postorder Traversal From Preorder & Inorder', difficulty: 'Medium',
    moduleId: 'gate-ds-core', iterationTag: 'Recursive Tree Reconstruction Without Pointers',
    description: 'Given distinct preorder and inorder arrays of a binary tree, return its postorder array.',
    examples: [
      { input: 'preorder = [1,2,4,5,3], inorder = [4,2,5,1,3]', output: '[4,5,2,3,1]' },
      { input: 'preorder = [1,2], inorder = [2,1]', output: '[2,1]' },
      { input: 'preorder = [], inorder = []', output: '[]' },
    ],
    constraints: ['preorder.length == inorder.length'],
  },
  {
    id: 'gcds-14', order: 14, slug: 'mc-gcds-validate-stack-seq', title: 'Valid Stack Push-Pop Permutation', difficulty: 'Easy',
    moduleId: 'gate-ds-core', iterationTag: 'Greedy Push-Match-Pop Simulation',
    description: 'Return true iff popped permutation can result from valid push/pop stack operations on pushed array.',
    examples: [
      { input: 'pushed = [1,2,3,4,5], popped = [4,5,3,2,1]', output: 'true' },
      { input: 'pushed = [1,2,3,4,5], popped = [4,3,5,1,2]', output: 'false' },
      { input: 'pushed = [1], popped = [1]', output: 'true' },
    ],
    constraints: ['Distinct elements'],
  },
  {
    id: 'gcds-15', order: 15, slug: 'mc-gcds-heapify-swaps', title: 'Build-Max-Heap Sift-Down Swap Count', difficulty: 'Medium',
    moduleId: 'gate-ds-core', iterationTag: 'Floyd Bottom-Up Sift-Down Swap Counter',
    description: 'Run Floyd’s bottom-up buildMaxHeap from index floor(n/2)-1 down to 0 (swap parent with strictly larger child; prefer left child on equal children). Return total swaps.',
    examples: [
      { input: 'arr = [1,2,3]', output: '1' },
      { input: 'arr = [3,2,1]', output: '0' },
      { input: 'arr = [1,2,3,4,5]', output: '3' },
    ],
    constraints: ['0 <= arr.length <= 10^4'],
  },
  {
    id: 'gcds-16', order: 16, slug: 'mc-gcds-count-leaf-nodes', title: 'Count Leaves & Full Nodes in Binary Tree Array', difficulty: 'Easy',
    moduleId: 'gate-ds-core', iterationTag: '0-Indexed Complete Binary Tree (or TreeNode)',
    description: 'Given complete binary tree node count n (1..n indexed, or heap array size n), return number of internal nodes with BOTH left and right children (i.e. floor((n-1)/2) for n >= 1, 0 for n==0). Wait: count internal nodes with degree 2 across n nodes.',
    examples: [
      { input: 'n = 5', output: '2' },
      { input: 'n = 7', output: '3' },
      { input: 'n = 1', output: '0' },
    ],
    constraints: ['0 <= n <= 10^6'],
  },
];

export const GATE_CDS_COURSE: MicroCourse = {
  id: 'gate-c-ds',
  slug: 'gate-c-programming-data-structures',
  title: 'GATE 03 · C Programming & Data Structures',
  subtitle: '16 GATE C trace & core DS problems: Ackermann/McCarthy, recursion counts, linear probing, BST & Floyd heap swaps.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_CDS_PROBLEMS.length,
  modules: GATE_CDS_MODULES,
  problems: GATE_CDS_PROBLEMS,
};

// =========================================================================
// SUBJECT 4: Design & Analysis of Algorithms (18 Problems)
// =========================================================================
export const GATE_ALGO_MODULES: CourseModule[] = [
  {
    id: 'gate-algo-dc-greedy',
    order: 1,
    title: 'Divide & Conquer, Sorting & Greedy (GATE Core)',
    iterationFocus: 'Merge-sort inversions, Huffman merge cost, activity & job sequencing, platforms & Quickselect',
    problemCount: 9,
  },
  {
    id: 'gate-algo-dp-graph',
    order: 2,
    title: 'Dynamic Programming & Graph Optimization',
    iterationFocus: 'Matrix Chain Multiplication, 0/1 Knapsack, LCS, Coins, Dijkstra/SSSP, Bellman-Ford, MST & Topo',
    problemCount: 9,
  },
];

export const GATE_ALGO_PROBLEMS: CourseProblem[] = [
  {
    id: 'galgo-1', order: 1, slug: 'mc-gate-inversion-count', title: 'Merge Sort Inversion Count', difficulty: 'Medium',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Divide & Conquer Split Inversions',
    description: 'Count pairs (i, j) with i < j and nums[i] > nums[j].',
    examples: [
      { input: 'nums = [2,4,1,3,5]', output: '3' },
      { input: 'nums = [5,4,3,2,1]', output: '10' },
      { input: 'nums = [1,2,3]', output: '0' },
    ],
    constraints: ['0 <= nums.length <= 5 * 10^4'],
  },
  {
    id: 'galgo-2', order: 2, slug: 'mc-gate-activity-selection', title: 'Activity Selection Max Disjoint Count', difficulty: 'Medium',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Earliest Finish Time Greedy',
    description: 'Pick max compatible activities where end[i] <= start[j] is compatible.',
    examples: [
      { input: 'starts = [1,3,0,5,8,5], ends = [2,4,6,7,9,9]', output: '4' },
      { input: 'starts = [10,12,20], ends = [20,25,30]', output: '2' },
      { input: 'starts = [1], ends = [5]', output: '1' },
    ],
    constraints: ['starts.length == ends.length'],
  },
  {
    id: 'galgo-3', order: 3, slug: 'mc-gate-huffman-total-bits', title: 'Huffman Coding Total Weighted Bit Cost', difficulty: 'Medium',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Min-Heap Optimal Prefix Merge Cost',
    description: 'Return minimum sum of (frequency * codeLength) over all symbols (0 if <= 1 symbol).',
    examples: [
      { input: 'freqs = [5,9,12,13,16,45]', output: '224' },
      { input: 'freqs = [4,3,2,6]', output: '29' },
      { input: 'freqs = [10]', output: '0' },
    ],
    constraints: ['1 <= freqs.length <= 10^4'],
  },
  {
    id: 'galgo-4', order: 4, slug: 'mc-gate-job-sequencing-profit', title: 'Unit-Time Job Sequencing With Deadlines', difficulty: 'Medium',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Profit Sort + Latest Available Slot',
    description: 'Schedule unit-time jobs on slots >= 1 up to deadlines[i] to maximize profit.',
    examples: [
      { input: 'deadlines = [4,1,1,1], profits = [20,10,40,30]', output: '60' },
      { input: 'deadlines = [2,1,2,1,1], profits = [100,19,27,25,15]', output: '127' },
      { input: 'deadlines = [1], profits = [50]', output: '50' },
    ],
    constraints: ['deadlines.length == profits.length'],
  },
  {
    id: 'galgo-5', order: 5, slug: 'mc-gate-quicksort-pivots', title: 'Minimum Swaps to Sort Distinct Array', difficulty: 'Medium',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Permutation Cycle Decomposition',
    description: 'Return minimum arbitrary swaps required to sort strictly distinct array.',
    examples: [
      { input: 'nums = [4,3,2,1]', output: '2' },
      { input: 'nums = [1,5,4,3,2]', output: '2' },
      { input: 'nums = [1,2,3,4]', output: '0' },
    ],
    constraints: ['All elements distinct'],
  },
  {
    id: 'galgo-6', order: 6, slug: 'mc-gate-fractional-knapsack-floor', title: 'Fractional Knapsack Max Value (Floor)', difficulty: 'Medium',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Descending Value/Weight Greedy',
    description: 'Maximize value within capacity allowing fractions; return Math.floor(totalValue).',
    examples: [
      { input: 'weights = [10,20,30], values = [60,100,120], capacity = 50', output: '240' },
      { input: 'weights = [10,20], values = [50,80], capacity = 15', output: '70' },
      { input: 'weights = [5], values = [10], capacity = 0', output: '0' },
    ],
    constraints: ['weights.length == values.length'],
  },
  {
    id: 'galgo-7', order: 7, slug: 'mc-gate-max-subarray-dc', title: 'Maximum Contiguous Subarray Sum', difficulty: 'Easy',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Kadane / Divide & Conquer Crossing Sum',
    description: 'Return maximum sum of a non-empty contiguous subarray.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6' },
      { input: 'nums = [-5,-2,-8]', output: '-2' },
      { input: 'nums = [5,4,-1,7,8]', output: '23' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
  },
  {
    id: 'galgo-8', order: 8, slug: 'mc-gate-min-platforms', title: 'Minimum Platforms Required (Sweep Line)', difficulty: 'Medium',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Two-Pointer Sorted Arrival/Departure Sweep',
    description: 'Return min simultaneous platforms (arrival == departure needs separate platform).',
    examples: [
      { input: 'arrivals = [900,940,950,1100,1500,1800], departures = [910,1200,1120,1130,1900,2000]', output: '3' },
      { input: 'arrivals = [900,1100,1235], departures = [1000,1200,1240]', output: '1' },
      { input: 'arrivals = [1000,1010], departures = [1010,1020]', output: '2' },
    ],
    constraints: ['arrivals.length == departures.length'],
  },
  {
    id: 'galgo-9', order: 9, slug: 'mc-gate-median-sorted-pos', title: 'Quickselect Kth Smallest (1-Indexed)', difficulty: 'Medium',
    moduleId: 'gate-algo-dc-greedy', iterationTag: 'Randomized / Hoare Partition Selection',
    description: 'Return the k-th smallest integer in unsorted nums (1-indexed).',
    examples: [
      { input: 'nums = [7,10,4,3,20,15], k = 3', output: '7' },
      { input: 'nums = [7,10,4,3,20,15], k = 4', output: '10' },
      { input: 'nums = [5], k = 1', output: '5' },
    ],
    constraints: ['1 <= k <= nums.length <= 10^4'],
  },
  {
    id: 'galgo-10', order: 10, slug: 'mc-gate-mcm-cost', title: 'Matrix Chain Multiplication Min Scalar Ops', difficulty: 'Hard',
    moduleId: 'gate-algo-dp-graph', iterationTag: 'Interval DP Parenthesization',
    description: 'Given dims of length k + 1 for k matrices, return minimum scalar multiplications.',
    examples: [
      { input: 'dims = [40,20,30,10,30]', output: '26000' },
      { input: 'dims = [10,20,30,40,30]', output: '30000' },
      { input: 'dims = [10,20,30]', output: '6000' },
    ],
    constraints: ['2 <= dims.length <= 100'],
  },
  {
    id: 'galgo-11', order: 11, slug: 'mc-gate-knapsack-01', title: '0/1 Knapsack Maximum Value', difficulty: 'Medium',
    moduleId: 'gate-algo-dp-graph', iterationTag: '1D Reverse-Weight DP Table',
    description: 'Maximize subset value with total weight <= capacity.',
    examples: [
      { input: 'weights = [1,3,4,5], values = [1,4,5,7], capacity = 7', output: '9' },
      { input: 'weights = [4,5,1], values = [1,2,3], capacity = 4', output: '3' },
      { input: 'weights = [5], values = [10], capacity = 3', output: '0' },
    ],
    constraints: ['weights.length == values.length'],
  },
  {
    id: 'galgo-12', order: 12, slug: 'mc-gate-lcs-length', title: 'Longest Common Subsequence Length', difficulty: 'Medium',
    moduleId: 'gate-algo-dp-graph', iterationTag: '2D Prefix Match Table DP',
    description: 'Return length of longest common subsequence between text1 and text2.',
    examples: [
      { input: 'text1 = "abcde", text2 = "ace"', output: '3' },
      { input: 'text1 = "abc", text2 = "def"', output: '0' },
      { input: 'text1 = "AGGTAB", text2 = "GXTXAYB"', output: '4' },
    ],
    constraints: ['1 <= text1.length, text2.length <= 1000'],
  },
  {
    id: 'galgo-13', order: 13, slug: 'mc-gate-coin-change-ways', title: 'Coin Change Unbounded Ways Count', difficulty: 'Medium',
    moduleId: 'gate-algo-dp-graph', iterationTag: 'Outer-Coin Combination DP',
    description: 'Count distinct combinations of unlimited coins summing to amount.',
    examples: [
      { input: 'coins = [1,2,5], amount = 5', output: '4' },
      { input: 'coins = [2], amount = 3', output: '0' },
      { input: 'coins = [10], amount = 10', output: '1' },
    ],
    constraints: ['0 <= amount <= 5000'],
  },
  {
    id: 'galgo-14', order: 14, slug: 'mc-gate-subset-sum-exists', title: 'Subset Sum Decision Check', difficulty: 'Medium',
    moduleId: 'gate-algo-dp-graph', iterationTag: 'Boolean 1D Reachability DP',
    description: 'Return true if a subset sums to target.',
    examples: [
      { input: 'nums = [3,34,4,12,5,2], target = 9', output: 'true' },
      { input: 'nums = [3,34,4,12,5,2], target = 30', output: 'false' },
      { input: 'nums = [1,2,5], target = 0', output: 'true' },
    ],
    constraints: ['0 <= target <= 10^4'],
  },
  {
    id: 'galgo-15', order: 15, slug: 'mc-gate-floyd-warshall-src', title: 'Single-Source Shortest Paths (Weighted Directed)', difficulty: 'Medium',
    moduleId: 'gate-algo-dp-graph', iterationTag: 'Dijkstra / Bellman Shortest Row',
    description: 'Return shortest distance from src to all nodes 0..n-1 (-1 if unreachable).',
    examples: [
      { input: 'n = 4, edges = [[0,1,4],[0,2,1],[2,1,2],[1,3,1]], src = 0', output: '[0,3,1,4]' },
      { input: 'n = 3, edges = [[0,1,5]], src = 0', output: '[0,5,-1]' },
      { input: 'n = 2, edges = [], src = 1', output: '[-1,0]' },
    ],
    constraints: ['1 <= n <= 200', 'w >= 0'],
  },
  {
    id: 'galgo-16', order: 16, slug: 'mc-gate-bellman-neg-cycle', title: 'Bellman-Ford Negative Weight Cycle Detector', difficulty: 'Hard',
    moduleId: 'gate-algo-dp-graph', iterationTag: 'N-th Relaxation Edge Decrease',
    description: 'Return true iff directed weighted graph contains any negative-weight cycle.',
    examples: [
      { input: 'n = 3, edges = [[0,1,1],[1,2,-3],[2,0,1]]', output: 'true' },
      { input: 'n = 3, edges = [[0,1,2],[1,2,-1],[0,2,4]]', output: 'false' },
      { input: 'n = 2, edges = [[0,1,-1],[1,0,1]]', output: 'false' },
    ],
    constraints: ['1 <= n <= 200'],
  },
  {
    id: 'galgo-17', order: 17, slug: 'mc-galgo-edit-distance', title: 'Levenshtein Edit Distance DP', difficulty: 'Medium',
    moduleId: 'gate-algo-dp-graph', iterationTag: '2D Insert/Delete/Replace DP',
    description: 'Return minimum single-character insertions, deletions, or substitutions to convert word1 to word2.',
    examples: [
      { input: 'word1 = "horse", word2 = "ros"', output: '3' },
      { input: 'word1 = "intention", word2 = "execution"', output: '5' },
      { input: 'word1 = "abc", word2 = "abc"', output: '0' },
    ],
    constraints: ['0 <= word1.length, word2.length <= 500'],
  },
  {
    id: 'galgo-18', order: 18, slug: 'mc-galgo-lis-length', title: 'Longest Increasing Subsequence Length (N log N)', difficulty: 'Medium',
    moduleId: 'gate-algo-dp-graph', iterationTag: 'Patience Tails + Lower Bound Binary Search',
    description: 'Return length of longest strictly increasing subsequence in nums.',
    examples: [
      { input: 'nums = [10,9,2,5,3,7,101,18]', output: '4' },
      { input: 'nums = [0,1,0,3,2,3]', output: '4' },
      { input: 'nums = [7,7,7]', output: '1' },
    ],
    constraints: ['0 <= nums.length <= 2500'],
  },
];

export const GATE_ALGORITHMS_COURSE: MicroCourse = {
  id: 'gate-algorithms',
  slug: 'gate-design-analysis-algorithms',
  title: 'GATE 04 · Design & Analysis of Algorithms',
  subtitle: '18 GATE DAA problems: Inversions, Huffman, MCM, 0/1 Knapsack, LCS, LIS, Edit Distance, SSSP & Bellman-Ford.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_ALGO_PROBLEMS.length,
  modules: GATE_ALGO_MODULES,
  problems: GATE_ALGO_PROBLEMS,
};
