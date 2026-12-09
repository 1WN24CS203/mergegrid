import { CourseModule, CourseProblem, MicroCourse } from './types';

// =========================================================================
// SUBJECT 5: Discrete Mathematics & Graph Theory (10 Problems)
// =========================================================================
export const GATE_DM_MODULES: CourseModule[] = [
  {
    id: 'gate-dm-graphs',
    order: 1,
    title: 'Graph Connectivity, SCC, Bridges & Eulerian Properties',
    iterationFocus: 'Kosaraju SCCs, Tarjan cut vertices, odd cycles, Warshall closure & Eulerian paths',
    problemCount: 5,
  },
  {
    id: 'gate-dm-sets-posets',
    order: 2,
    title: 'Relations, Posets, Inclusion-Exclusion & Pigeonhole',
    iterationFocus: 'Equivalence reflexivity/transitivity checks, minimal poset elements & prime divisibility',
    problemCount: 5,
  },
];

export const GATE_DM_PROBLEMS: CourseProblem[] = [
  {
    id: 'gdm-1', order: 1, slug: 'mc-gate-scc-kosaraju', title: 'Strongly Connected Components Count (Kosaraju)', difficulty: 'Hard',
    moduleId: 'gate-dm-graphs', iterationTag: 'Two-Pass Finish-Order DFS',
    description: 'Return exact number of Strongly Connected Components in directed graph 0..n-1.',
    examples: [
      { input: 'n = 5, edges = [[1,0],[0,2],[2,1],[0,3],[3,4]]', output: '3' },
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: '1' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3]]', output: '4' },
    ],
    constraints: ['1 <= n <= 2000'],
  },
  {
    id: 'gdm-2', order: 2, slug: 'mc-gate-articulation-count', title: 'Articulation Points (Cut Vertices) Count', difficulty: 'Hard',
    moduleId: 'gate-dm-graphs', iterationTag: 'Tarjan DFS Discovery/Low-Link Rule',
    description: 'Return number of cut vertices whose removal increases connected components.',
    examples: [
      { input: 'n = 5, edges = [[0,1],[1,2],[2,0],[1,3],[3,4]]', output: '2' },
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: '0' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3]]', output: '2' },
    ],
    constraints: ['1 <= n <= 2000'],
  },
  {
    id: 'gdm-3', order: 3, slug: 'mc-gate-bipartite-odd-cycle', title: 'Odd-Length Cycle Detector (Non-Bipartite)', difficulty: 'Medium',
    moduleId: 'gate-dm-graphs', iterationTag: '2-Coloring Conflict Graph Check',
    description: 'Return true iff undirected graph contains an odd cycle.',
    examples: [
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: 'true' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3],[3,0]]', output: 'false' },
      { input: 'n = 4, edges = [[0,1],[2,3]]', output: 'false' },
    ],
    constraints: ['1 <= n <= 2000'],
  },
  {
    id: 'gdm-4', order: 4, slug: 'mc-gdm-eulerian-circuit', title: 'Connected Graph Eulerian Circuit Checker', difficulty: 'Easy',
    moduleId: 'gate-dm-graphs', iterationTag: 'All Edge-Bearing Vertices Connected & Even Degree',
    description: 'Return true if undirected graph has a closed Eulerian circuit traversing every edge (graphs with 0 edges return true).',
    examples: [
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: 'true' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3]]', output: 'false' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,0]]', output: 'true' },
    ],
    constraints: ['1 <= n <= 1000'],
  },
  {
    id: 'gdm-5', order: 5, slug: 'mc-gdm-warshall-closure', title: 'Warshall Transitive Closure Reachability Pairs', difficulty: 'Medium',
    moduleId: 'gate-dm-graphs', iterationTag: 'Floyd-Warshall Boolean Reachability Count',
    description: 'Given n x n directed adjacency matrix (0/1, with self-loops optional), compute transitive closure M* (including self-loops i==j) and return total 1s in M*.',
    examples: [
      { input: 'adj = [[0,1,0],[0,0,1],[0,0,0]]', output: '6' },
      { input: 'adj = [[0,1],[1,0]]', output: '4' },
      { input: 'adj = [[0,0],[0,0]]', output: '2' },
    ],
    constraints: ['1 <= n <= 50'],
  },
  {
    id: 'gdm-6', order: 6, slug: 'mc-gdm-equiv-relation', title: 'Equivalence Relation Verifier (Matrix R)', difficulty: 'Easy',
    moduleId: 'gate-dm-sets-posets', iterationTag: 'Reflexive + Symmetric + Transitive Triple Check',
    description: 'Return true iff n x n binary relation matrix R represents a valid equivalence relation.',
    examples: [
      { input: 'mat = [[1,1,0],[1,1,0],[0,0,1]]', output: 'true' },
      { input: 'mat = [[1,1,0],[1,1,1],[0,1,1]]', output: 'false' },
      { input: 'mat = [[0,1],[1,0]]', output: 'false' },
    ],
    constraints: ['1 <= n <= 50'],
  },
  {
    id: 'gdm-7', order: 7, slug: 'mc-gdm-poset-minimal', title: 'Poset Minimal Elements Counter', difficulty: 'Easy',
    moduleId: 'gate-dm-sets-posets', iterationTag: 'No Distinct Strictly Smaller Preceding Element',
    description: 'Given n x n partial-order matrix leq[a][b] == 1 meaning a <= b, count how many elements m have no distinct element x != m with x <= m.',
    examples: [
      { input: 'leq = [[1,1,1],[0,1,0],[0,0,1]]', output: '1' },
      { input: 'leq = [[1,0,1],[0,1,1],[0,0,1]]', output: '2' },
      { input: 'leq = [[1,0],[0,1]]', output: '2' },
    ],
    constraints: ['1 <= n <= 50'],
  },
  {
    id: 'gdm-8', order: 8, slug: 'mc-gdm-incl-excl-div', title: 'Inclusion-Exclusion Divisibility Count in [1..N]', difficulty: 'Medium',
    moduleId: 'gate-dm-sets-posets', iterationTag: '2^k Bitmask LCM Inclusion-Exclusion',
    description: 'Return count of integers in [1, n] divisible by at least one prime/integer in divisors (length <= 12).',
    examples: [
      { input: 'n = 12, divisors = [2,3]', output: '8' },
      { input: 'n = 20, divisors = [2,3,5]', output: '14' },
      { input: 'n = 10, divisors = [7]', output: '1' },
    ],
    constraints: ['1 <= divisors.length <= 12'],
  },
  {
    id: 'gdm-9', order: 9, slug: 'mc-gdm-graph-greedy-color', title: 'Graph Chromatic Upper Bound (Welsh-Powell Greedy)', difficulty: 'Medium',
    moduleId: 'gate-dm-sets-posets', iterationTag: 'Greedy Smallest Unused Color 0..n-1 Assignment',
    description: 'Color vertices 0..n-1 sequentially in index order using smallest unused non-negative color among already colored neighbors. Return total distinct colors used.',
    examples: [
      { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: '3' },
      { input: 'n = 4, edges = [[0,1],[1,2],[2,3],[3,0]]', output: '2' },
      { input: 'n = 4, edges = []', output: '1' },
    ],
    constraints: ['1 <= n <= 500'],
  },
  {
    id: 'gdm-10', order: 10, slug: 'mc-gdm-stirling-second', title: 'Stirling Numbers of Second Kind S(n, k) Mod 10^9+7', difficulty: 'Medium',
    moduleId: 'gate-dm-sets-posets', iterationTag: 'Set Partitions DP S(n, k) = k*S(n-1, k) + S(n-1, k-1)',
    description: 'Count ways to partition n labeled elements into k unlabeled non-empty subsets modulo 1000000007.',
    examples: [
      { input: 'n = 3, k = 2', output: '3' },
      { input: 'n = 4, k = 2', output: '7' },
      { input: 'n = 4, k = 4', output: '1' },
    ],
    constraints: ['0 <= k <= n <= 500'],
  },
];

export const GATE_DISCRETE_MATH_COURSE: MicroCourse = {
  id: 'gate-discrete-math',
  slug: 'gate-discrete-mathematics',
  title: 'GATE 05 · Discrete Math & Graph Theory',
  subtitle: '10 GATE Discrete Math problems: SCCs, Cut Vertices, Warshall, Eulerian, Equivalence/Posets & Inclusion-Exclusion.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_DM_PROBLEMS.length,
  modules: GATE_DM_MODULES,
  problems: GATE_DM_PROBLEMS,
};

// =========================================================================
// SUBJECT 6: Theory of Computation (TOC) (10 Problems)
// =========================================================================
export const GATE_TOC_MODULES: CourseModule[] = [
  {
    id: 'gate-toc-fa-regex',
    order: 1,
    title: 'Finite Automata, DFA Minimization & Regular Languages',
    iterationFocus: 'Transition simulation, mod-K divisibility DFA, Myhill-Nerode Hopcroft minimization & regex matching',
    problemCount: 5,
  },
  {
    id: 'gate-toc-cfg-tm',
    order: 2,
    title: 'CFG (CYK), PDA Context-Free & Turing Machines',
    iterationFocus: 'CNF CYK table DP, wcw^R / balanced PDA checks, a^n b^n c^n CSL & unary TM step counts',
    problemCount: 5,
  },
];

export const GATE_TOC_PROBLEMS: CourseProblem[] = [
  {
    id: 'gtoc-1', order: 1, slug: 'mc-gtoc-dfa-accept', title: 'Deterministic Finite Automaton (DFA) Simulator', difficulty: 'Easy',
    moduleId: 'gate-toc-fa-regex', iterationTag: '0/1 Transition Table Walk From State 0',
    description: 'Given trans[s][b] (next state on binary char b in {0,1}), acceptingStates list, and binary string s, return true iff DFA ends in an accepting state.',
    examples: [
      { input: 'trans = [[0,1],[0,1]], acceptingStates = [1], s = "101"', output: 'true' },
      { input: 'trans = [[0,1],[0,1]], acceptingStates = [1], s = "110"', output: 'false' },
      { input: 'trans = [[1,0],[1,0]], acceptingStates = [0], s = ""', output: 'true' },
    ],
    constraints: ['s consists only of "0" and "1"'],
  },
  {
    id: 'gtoc-2', order: 2, slug: 'mc-gtoc-div-by-k-dfa', title: 'Binary String Divisible by K (Mod-K DFA)', difficulty: 'Easy',
    moduleId: 'gate-toc-fa-regex', iterationTag: 'state = (2 * state + bit) % k',
    description: 'Simulate a mod-k DFA on non-empty binary string s (most significant bit first) and return true iff value(s) % k == 0.',
    examples: [
      { input: 's = "110", k = 3', output: 'true' },
      { input: 's = "1010", k = 5', output: 'true' },
      { input: 's = "111", k = 3', output: 'false' },
    ],
    constraints: ['1 <= k <= 1000', '1 <= s.length <= 10^4'],
  },
  {
    id: 'gtoc-3', order: 3, slug: 'mc-gtoc-minimize-dfa', title: 'Minimal DFA Equivalence Classes Count', difficulty: 'Hard',
    moduleId: 'gate-toc-fa-regex', iterationTag: 'Myhill-Nerode Partition Refinement Over Reachable States',
    description: 'Given complete binary DFA trans[s][0..1] (start=0) and accepting boolean array (0/1), discard unreachable states from 0, minimize indistinguishable pairs, and return minimal DFA state count.',
    examples: [
      { input: 'trans = [[1,2],[1,2],[1,2]], isAccept = [0,1,1]', output: '2' },
      { input: 'trans = [[0,1],[1,0]], isAccept = [1,0]', output: '2' },
      { input: 'trans = [[0,0],[1,1]], isAccept = [1,0]', output: '1' },
    ],
    constraints: ['1 <= n <= 50'],
  },
  {
    id: 'gtoc-4', order: 4, slug: 'mc-gtoc-nfa-epsilon-reach', title: 'Epsilon-NFA Reachable State Mask', difficulty: 'Medium',
    moduleId: 'gate-toc-fa-regex', iterationTag: 'BFS Epsilon-Closure + Symbol Step Bitmask',
    description: 'Given epsEdges [u, v] and binary edges aEdges / bEdges over states 0..n-1 starting at 0, process string w of "a"/"b" and return true iff any acceptingState is reachable.',
    examples: [
      { input: 'n = 3, epsEdges = [[0,1]], aEdges = [[1,2]], bEdges = [[2,2]], acceptStates = [2], w = "abb"', output: 'true' },
      { input: 'n = 2, epsEdges = [], aEdges = [[0,1]], bEdges = [], acceptStates = [1], w = "b"', output: 'false' },
      { input: 'n = 2, epsEdges = [[0,1]], aEdges = [], bEdges = [], acceptStates = [1], w = ""', output: 'true' },
    ],
    constraints: ['1 <= n <= 25'],
  },
  {
    id: 'gtoc-5', order: 5, slug: 'mc-gtoc-regex-wildcard', title: 'Regular Expression "." and "*" Acceptance', difficulty: 'Hard',
    moduleId: 'gate-toc-fa-regex', iterationTag: 'Kleene Star + Dot NFA/DP Match',
    description: 'Return true iff full string s matches regex p supporting "." (any char) and "*" (zero or more of preceding element).',
    examples: [
      { input: 's = "aab", p = "c*a*b"', output: 'true' },
      { input: 's = "mississippi", p = "mis*is*p*."', output: 'false' },
      { input: 's = "ab", p = ".*"', output: 'true' },
    ],
    constraints: ['1 <= p.length <= 20'],
  },
  {
    id: 'gtoc-6', order: 6, slug: 'mc-gtoc-pda-wcwr', title: 'DPDA Word Language L = { w c w^R }', difficulty: 'Easy',
    moduleId: 'gate-toc-cfg-tm', iterationTag: 'Push Until Center Marker "c" Then Pop & Match',
    description: 'Return true iff string s belongs to { w + "c" + reverse(w) | w in {a,b}* }.',
    examples: [
      { input: 's = "abcba"', output: 'true' },
      { input: 's = "c"', output: 'true' },
      { input: 's = "abab"', output: 'false' },
    ],
    constraints: ['0 <= s.length <= 10^4'],
  },
  {
    id: 'gtoc-7', order: 7, slug: 'mc-gtoc-anbncn-csl', title: 'Context-Sensitive Recognizer L = { a^n b^n c^n | n >= 1 }', difficulty: 'Easy',
    moduleId: 'gate-toc-cfg-tm', iterationTag: 'Ordered Block Count Invariant Verification',
    description: 'Return true iff s consists of equal counts n >= 1 of "a", followed by "b", followed by "c".',
    examples: [
      { input: 's = "aabbcc"', output: 'true' },
      { input: 's = "aabcc"', output: 'false' },
      { input: 's = ""', output: 'false' },
    ],
    constraints: ['0 <= s.length <= 10^4'],
  },
  {
    id: 'gtoc-8', order: 8, slug: 'mc-gtoc-cyk-membership', title: 'CYK Algorithm: CNF Grammar Membership Check', difficulty: 'Hard',
    moduleId: 'gate-toc-cfg-tm', iterationTag: 'Bottom-Up Triangular DP table[len][i] Bitmask',
    description: 'Given grammar rules of form "A->BC" or "A->a" (uppercase non-terminals A..Z as bit 0..25; start="S") and lowercase string w (non-empty), return true iff S =>* w.',
    examples: [
      { input: 'rules = ["S->AB","A->a","B->b"], w = "ab"', output: 'true' },
      { input: 'rules = ["S->AB","S->BB","A->a","B->b"], w = "bb"', output: 'true' },
      { input: 'rules = ["S->AB","A->a","B->b"], w = "ba"', output: 'false' },
    ],
    constraints: ['1 <= w.length <= 50'],
  },
  {
    id: 'gtoc-9', order: 9, slug: 'mc-gtoc-anbm-cfg-power', title: 'Recognize L = { a^m b^n c^k | m + k == n }', difficulty: 'Easy',
    moduleId: 'gate-toc-cfg-tm', iterationTag: 'Two-Phase PDA Stack Balance Check',
    description: 'Return true iff s = a^m b^n c^k with m, n, k >= 0 and m + k == n.',
    examples: [
      { input: 's = "aabbbc"', output: 'true' },
      { input: 's = "abcc"', output: 'false' },
      { input: 's = ""', output: 'true' },
    ],
    constraints: ['0 <= s.length <= 10^4'],
  },
  {
    id: 'gtoc-10', order: 10, slug: 'mc-gtoc-unary-tm-inc', title: 'Binary Increment Turing Machine Transition Steps', difficulty: 'Medium',
    moduleId: 'gate-toc-cfg-tm', iterationTag: 'Move Right to End, Propagate Carry Left Until Zero/Blank',
    description: 'Start at index 0 moving right across length-n binary tape until end (n steps), then scan left flipping "1"->"0" stopping on first "0" (flipped to "1") or before index 0 (carry). Return total head moves + flips? Simpler: return total tape cell visits from index 0 to right end and left back to halting position = 2*n + 1 - stopIdx (actually compute exact moves count where right scan is n steps + left carry steps!). Let tape start at 0, move right n times to blank cell n, step left: each cell checked takes 1 step until hitting a "0" (halt at that cell!) or index -1 (halt at -1 after crossing 0). Return total transitions executed.',
    examples: [
      { input: 'bits = "101"', output: '5' },
      { input: 'bits = "111"', output: '7' },
      { input: 'bits = "0"', output: '2' },
    ],
    constraints: ['1 <= bits.length <= 10^4'],
  },
];

export const GATE_TOC_COURSE: MicroCourse = {
  id: 'gate-toc',
  slug: 'gate-theory-of-computation',
  title: 'GATE 06 · Theory of Computation (TOC)',
  subtitle: '10 GATE TOC problems: DFA, Mod-K, Hopcroft Minimization, e-NFA, Regex, PDA, CYK CNF Membership & TM steps.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_TOC_PROBLEMS.length,
  modules: GATE_TOC_MODULES,
  problems: GATE_TOC_PROBLEMS,
};

// =========================================================================
// SUBJECT 7: Compiler Design (8 Problems)
// =========================================================================
export const GATE_CD_MODULES: CourseModule[] = [
  {
    id: 'gate-cd-parsing',
    order: 1,
    title: 'Lexical Scanning, Nullable, FIRST & LL(1) Analysis',
    iterationFocus: 'Left-recursion check, fixed-point nullable mask, FIRST bitmask & operator precedence/DAG',
    problemCount: 4,
  },
  {
    id: 'gate-cd-codegen',
    order: 2,
    title: 'Basic Blocks, Leaders & DAG Optimization',
    iterationFocus: 'Leader bitmask extraction, DAG common-subexpression value numbering & liveness counts',
    problemCount: 4,
  },
];

export const GATE_CD_PROBLEMS: CourseProblem[] = [
  {
    id: 'gcd-1', order: 1, slug: 'mc-gcd-left-recursion', title: 'Direct Left-Recursive Productions Counter', difficulty: 'Easy',
    moduleId: 'gate-cd-parsing', iterationTag: 'Check Production A -> A... Head Match',
    description: 'Given rules of form "LHS->RHS1|RHS2", count total alternative productions having immediate direct left recursion (first symbol of alt equals LHS).',
    examples: [
      { input: 'rules = ["E->E+T|T","T->T*F|F"]', output: '2' },
      { input: 'rules = ["S->aS|b"]', output: '0' },
      { input: 'rules = ["A->Ab|Ac|d"]', output: '2' },
    ],
    constraints: ['LHS is a single uppercase letter'],
  },
  {
    id: 'gcd-2', order: 2, slug: 'mc-gcd-nullable-count', title: 'Fixed-Point Nullable Non-Terminals Count', difficulty: 'Medium',
    moduleId: 'gate-cd-parsing', iterationTag: 'Iterative Worklist Propagation of "#"-Derivability',
    description: 'In rules "A->alpha" ("#" represents epsilon, uppercase A..Z non-terminals, lowercase terminals), count how many distinct non-terminals can derive epsilon.',
    examples: [
      { input: 'rules = ["S->AB","A->#","B->A"]', output: '3' },
      { input: 'rules = ["S->AB","A->a","B->#"]', output: '1' },
      { input: 'rules = ["S->a"]', output: '0' },
    ],
    constraints: ['1 <= rules.length <= 50'],
  },
  {
    id: 'gcd-3', order: 3, slug: 'mc-gcd-first-set-size', title: 'Compute |FIRST(Start)| Terminal Count (No Epsilon)', difficulty: 'Medium',
    moduleId: 'gate-cd-parsing', iterationTag: 'Fixed-Point FIRST(X) Propagation Across Non-Terminals',
    description: 'Given epsilon-free CFG rules "A->..." (lowercase a..z terminals, uppercase non-terminals; target query non-terminal q), compute distinct terminals in FIRST(q) sorted alphabetically.',
    examples: [
      { input: 'rules = ["S->AB","A->a","A->b","B->c"], query = "S"', output: '"ab"' },
      { input: 'rules = ["E->TE","E->+","T->i","T->("], query = "E"', output: '"(+i"' },
      { input: 'rules = ["A->x"], query = "B"', output: '""' },
    ],
    constraints: ['Epsilon-free productions'],
  },
  {
    id: 'gcd-4', order: 4, slug: 'mc-gcd-operator-eval', title: 'Operator-Precedence Expression Evaluator (+, -, *, /, ^)', difficulty: 'Medium',
    moduleId: 'gate-cd-parsing', iterationTag: 'Shunting-Yard Operator Stack (Right-Assoc ^, Left + - * /)',
    description: 'Evaluate arithmetic expression string of single/multi-digit non-negative ints and +,-,*,/ (left-assoc, trunc 0) and ^ (right-assoc power). Return exact integer result.',
    examples: [
      { input: 'expr = "2+3*4"', output: '14' },
      { input: 'expr = "2^3^2"', output: '512' },
      { input: 'expr = "(10-3)*2"', output: '14' },
    ],
    constraints: ['No spaces; valid integer expressions'],
  },
  {
    id: 'gcd-5', order: 5, slug: 'mc-gcd-basic-blocks-count', title: '3-Address Code Basic Block Leaders Counter', difficulty: 'Medium',
    moduleId: 'gate-cd-codegen', iterationTag: 'Rule: Stmt 0, Branch Target, Instruction After Jump',
    description: 'Given n three-address instructions (0..n-1) and jumpTargets[i] (-1 if normal instruction, or target index t >= 0 if statement i jumps to t, unconditionally/conditionally), count distinct basic block leaders.',
    examples: [
      { input: 'jumpTargets = [-1,4,-1,-1,-1,2]', output: '3' },
      { input: 'jumpTargets = [-1,-1,-1]', output: '1' },
      { input: 'jumpTargets = [0]', output: '1' },
    ],
    constraints: ['1 <= jumpTargets.length <= 1000'],
  },
  {
    id: 'gcd-6', order: 6, slug: 'mc-gcd-dag-cse-nodes', title: 'Expression DAG Common Subexpression Node Count', difficulty: 'Medium',
    moduleId: 'gate-cd-codegen', iterationTag: 'Value Numbering Hash (op, leftId, rightId)',
    description: 'Given 3-address statements "res=arg1+arg2" or "res=arg1*arg2" (over single-letter vars a..z, assuming SSA / no redefinition of arg vars, with + and * commutative!), count distinct operator nodes created in optimal Value-Numbered DAG.',
    examples: [
      { input: 'stmts = ["t1=a+b","t2=b+a","t3=t1*c"]', output: '2' },
      { input: 'stmts = ["t1=a+b","t2=c+d"]', output: '2' },
      { input: 'stmts = ["x=a*b"]', output: '1' },
    ],
    constraints: ['SSA form, only + and * commutative operators'],
  },
  {
    id: 'gcd-7', order: 7, slug: 'mc-gcd-ll1-disjoint', title: 'LL(1) Grammar Determinism Check (Epsilon-Free Prefix Sets)', difficulty: 'Medium',
    moduleId: 'gate-cd-parsing', iterationTag: 'Verify Pairwise Disjoint FIRST(alt1) & FIRST(alt2) per LHS',
    description: 'Given epsilon-free CFG rules "A->alpha", return true iff for every non-terminal A, all its alternative productions have pairwise disjoint FIRST sets.',
    examples: [
      { input: 'rules = ["S->aA","S->bB","A->c","B->d"]', output: 'true' },
      { input: 'rules = ["S->Ab","S->Ac","A->x"]', output: 'false' },
      { input: 'rules = ["S->x"]', output: 'true' },
    ],
    constraints: ['Epsilon-free CFG'],
  },
  {
    id: 'gcd-8', order: 8, slug: 'mc-gcd-lexer-token-count', title: 'Greedy Maximal-Munch Lexer Token Counter', difficulty: 'Easy',
    moduleId: 'gate-cd-codegen', iterationTag: 'Identify Keyword/Ident/Int/Op Maximal Munch Runs',
    description: 'Scan code string left-to-right skipping spaces, greedily matching maximal runs of [a-zA-Z_] letters (1 token), [0-9] digits (1 token), "==" / "!=" / "<=" / ">=" (1 two-char op token), or single char punctuation. Return total tokens.',
    examples: [
      { input: 'code = "int x==12;"', output: '5' },
      { input: 'code = "a + b<=100"', output: '5' },
      { input: 'code = "   "', output: '0' },
    ],
    constraints: ['0 <= code.length <= 10^4'],
  },
];

export const GATE_COMPILER_COURSE: MicroCourse = {
  id: 'gate-compiler-design',
  slug: 'gate-compiler-design',
  title: 'GATE 07 · Compiler Design',
  subtitle: '8 GATE Compiler Design problems: Left Recursion, Nullable, FIRST Sets, LL(1), Shunting-Yard, Leaders, DAG CSE & Lexer.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_CD_PROBLEMS.length,
  modules: GATE_CD_MODULES,
  problems: GATE_CD_PROBLEMS,
};

// =========================================================================
// SUBJECT 8: Operating Systems (12 Problems)
// =========================================================================
export const GATE_OS_MODULES: CourseModule[] = [
  {
    id: 'gate-os-cpu-deadlock',
    order: 1,
    title: 'CPU Scheduling, Process Trees & Banker’s Safety',
    iterationFocus: 'FCFS, SJF, Preemptive SRTF, Round Robin, fork() process tree count & Banker safety check',
    problemCount: 6,
  },
  {
    id: 'gate-os-memory-disk',
    order: 2,
    title: 'Virtual Memory Page Replacement & Disk Seek Scheduling',
    iterationFocus: 'FIFO, LRU, Optimal (Belady), Second-Chance Clock, SSTF & SCAN Elevator disk arm seek',
    problemCount: 6,
  },
];

export const GATE_OS_PROBLEMS: CourseProblem[] = [
  {
    id: 'gos-1', order: 1, slug: 'mc-gate-fcfs-total-wait', title: 'CPU Scheduling: FCFS Total Waiting Time', difficulty: 'Easy',
    moduleId: 'gate-os-cpu-deadlock', iterationTag: 'Sort by Arrival (Tie Index) + Idle Jump',
    description: 'Return total waiting time across all processes under First-Come First-Served.',
    examples: [
      { input: 'arrival = [0,1,2], burst = [4,3,1]', output: '8' },
      { input: 'arrival = [0,5,6], burst = [2,3,1]', output: '2' },
      { input: 'arrival = [2], burst = [5]', output: '0' },
    ],
    constraints: ['arrival.length == burst.length'],
  },
  {
    id: 'gos-2', order: 2, slug: 'mc-gate-sjf-nonpreempt', title: 'CPU Scheduling: Non-Preemptive SJF Total Turnaround', difficulty: 'Medium',
    moduleId: 'gate-os-cpu-deadlock', iterationTag: 'Ready Queue Shortest Burst First',
    description: 'Return sum of turnaround times (completion - arrival) under Non-Preemptive SJF.',
    examples: [
      { input: 'arrival = [0,2,4,5], burst = [7,4,1,4]', output: '32' },
      { input: 'arrival = [0,0,0], burst = [6,8,3]', output: '29' },
      { input: 'arrival = [3], burst = [4]', output: '4' },
    ],
    constraints: ['arrival.length == burst.length'],
  },
  {
    id: 'gos-3', order: 3, slug: 'mc-gos-srtf-total-wait', title: 'CPU Scheduling: Preemptive SRTF Total Waiting Time', difficulty: 'Hard',
    moduleId: 'gate-os-cpu-deadlock', iterationTag: '1-Unit Time Slice Shortest Remaining Time First',
    description: 'Simulate Preemptive Shortest Remaining Time First (tie-break smaller remaining, earlier arrival, smaller index) at 1-unit ticks. Return sum of waiting times.',
    examples: [
      { input: 'arrival = [0,1,2,4], burst = [5,3,4,1]', output: '11' },
      { input: 'arrival = [0,0,0], burst = [6,8,3]', output: '12' },
      { input: 'arrival = [2], burst = [4]', output: '0' },
    ],
    constraints: ['sum(burst) <= 5000'],
  },
  {
    id: 'gos-4', order: 4, slug: 'mc-gate-round-robin-order', title: 'CPU Scheduling: Round Robin Completion Times', difficulty: 'Hard',
    moduleId: 'gate-os-cpu-deadlock', iterationTag: 'Enforce Arrivals <= t Before Re-Queue',
    description: 'Simulate Round Robin with time quantum and return completion times array.',
    examples: [
      { input: 'arrival = [0,1,2], burst = [5,3,1], quantum = 2', output: '[9,8,5]' },
      { input: 'arrival = [0,0], burst = [4,4], quantum = 2', output: '[6,8]' },
      { input: 'arrival = [3], burst = [5], quantum = 2', output: '[8]' },
    ],
    constraints: ['1 <= quantum <= 100'],
  },
  {
    id: 'gos-5', order: 5, slug: 'mc-gate-bankers-safe', title: 'Deadlock Avoidance: Banker’s Safety Check', difficulty: 'Medium',
    moduleId: 'gate-os-cpu-deadlock', iterationTag: 'Need = Max - Alloc Greedy Work Loop',
    description: 'Return true iff a safe execution sequence exists across all processes.',
    examples: [
      { input: 'available = [3,3,2], maxNeed = [[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]], alloc = [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]]', output: 'true' },
      { input: 'available = [1,0], maxNeed = [[2,1],[1,2]], alloc = [[1,0],[0,1]]', output: 'false' },
      { input: 'available = [2], maxNeed = [[2]], alloc = [[0]]', output: 'true' },
    ],
    constraints: ['1 <= processes <= 50'],
  },
  {
    id: 'gos-6', order: 6, slug: 'mc-gos-fork-children-count', title: 'Process Creation: Conditional Fork() Tree Child Count', difficulty: 'Easy',
    moduleId: 'gate-os-cpu-deadlock', iterationTag: 'Evaluate Sequential "U" / "A" / "O" Fork Branches',
    description: 'Starting with 1 process, trace ops string left-to-right: "U" unconditionally calls fork() (doubles active processes); "A" mimics "fork() && fork()" (each active process spawns 2 additional processes, total x3); "O" mimics "fork() || fork()" (each active process becomes 3 total!). Actually simulate "1" (single fork -> 2x) vs "2" (triple fork? No: let ops[i] be exact GATE expression: "U"=fork(), "D"=fork()&&fork(), "R"=fork()||fork()). Every active process executes op[i]: U->x2, D->x3, R->x3. Return NEW child processes created = total - 1!',
    examples: [
      { input: 'ops = "UUU"', output: '7' },
      { input: 'ops = "UD"', output: '5' },
      { input: 'ops = ""', output: '0' },
    ],
    constraints: ['0 <= ops.length <= 20'],
  },
  {
    id: 'gos-7', order: 7, slug: 'mc-gate-fifo-page-faults', title: 'Virtual Memory: FIFO Page Fault Counter', difficulty: 'Easy',
    moduleId: 'gate-os-memory-disk', iterationTag: 'Circular Frame Queue Replacement',
    description: 'Count total page faults under FIFO replacement with given frame capacity.',
    examples: [
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1], capacity = 3', output: '15' },
      { input: 'pages = [1,2,3,4,1,2,5,1,2,3,4,5], capacity = 3', output: '9' },
      { input: 'pages = [1,1,1], capacity = 2', output: '1' },
    ],
    constraints: ['1 <= capacity <= 100'],
  },
  {
    id: 'gos-8', order: 8, slug: 'mc-gate-lru-page-faults', title: 'Virtual Memory: LRU Page Fault Counter', difficulty: 'Medium',
    moduleId: 'gate-os-memory-disk', iterationTag: 'Least Recently Used Frame Eviction',
    description: 'Count total page faults under LRU replacement.',
    examples: [
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1], capacity = 3', output: '12' },
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,3], capacity = 4', output: '6' },
      { input: 'pages = [1,2,1,2], capacity = 2', output: '2' },
    ],
    constraints: ['1 <= capacity <= 100'],
  },
  {
    id: 'gos-9', order: 9, slug: 'mc-gate-optimal-page-faults', title: 'Virtual Memory: Optimal (Belady) Page Faults', difficulty: 'Medium',
    moduleId: 'gate-os-memory-disk', iterationTag: 'Evict Farthest-Future Used Frame',
    description: 'Count minimum page faults using Optimal offline page replacement.',
    examples: [
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1], capacity = 3', output: '9' },
      { input: 'pages = [7,0,1,2,0,3,0,4,2,3,0,3,2,3], capacity = 4', output: '6' },
      { input: 'pages = [1,2,3,1,2,3], capacity = 2', output: '4' },
    ],
    constraints: ['1 <= capacity <= 100'],
  },
  {
    id: 'gos-10', order: 10, slug: 'mc-gos-clock-page-faults', title: 'Virtual Memory: Clock (Second-Chance) Page Faults', difficulty: 'Medium',
    moduleId: 'gate-os-memory-disk', iterationTag: 'Circular Pointer Scanning Reference Bit R=1 -> 0',
    description: 'Simulate Clock page replacement: hit sets frame ref=1; miss sweeps clock hand clearing ref=1->0 until finding ref=0 to replace, inserting new page with ref=1 and advancing hand.',
    examples: [
      { input: 'pages = [2,3,2,1,5,2,4,5,3,2,5,2], capacity = 3', output: '8' },
      { input: 'pages = [1,2,3,1,4,5], capacity = 3', output: '5' },
      { input: 'pages = [1,1], capacity = 1', output: '1' },
    ],
    constraints: ['1 <= capacity <= 100'],
  },
  {
    id: 'gos-11', order: 11, slug: 'mc-gate-sstf-disk-seek', title: 'Disk Scheduling: SSTF Total Head Movement', difficulty: 'Easy',
    moduleId: 'gate-os-memory-disk', iterationTag: 'Greedy Nearest Track Seek',
    description: 'Return total head seek distance under Shortest Seek Time First (tie-break smaller track).',
    examples: [
      { input: 'requests = [98,183,37,122,14,124,65,67], head = 53', output: '236' },
      { input: 'requests = [82,170,43,140,24,16,190], head = 50', output: '208' },
      { input: 'requests = [], head = 50', output: '0' },
    ],
    constraints: ['0 <= head, requests[i] <= 10^4'],
  },
  {
    id: 'gos-12', order: 12, slug: 'mc-gos-scan-disk-seek', title: 'Disk Scheduling: SCAN (Elevator) Total Seek Distance', difficulty: 'Easy',
    moduleId: 'gate-os-memory-disk', iterationTag: 'Move Up to Disk End (maxTrack) if Left Requests Exist, Else Only Upward Max',
    description: 'Simulate upward SCAN starting at head on tracks [0..diskSize-1]: move right to max(diskSize-1) ONLY if there are requests < head, then reverse left to smallest request; if all requests >= head, stop at largest request.',
    examples: [
      { input: 'requests = [98,183,37,122,14,124,65,67], head = 53, diskSize = 200', output: '331' },
      { input: 'requests = [60,80,100], head = 50, diskSize = 200', output: '50' },
      { input: 'requests = [], head = 50, diskSize = 200', output: '0' },
    ],
    constraints: ['0 <= head < diskSize'],
  },
];

export const GATE_OS_COURSE: MicroCourse = {
  id: 'gate-os',
  slug: 'gate-operating-systems',
  title: 'GATE 08 · Operating Systems',
  subtitle: '12 GATE OS problems: FCFS/SJF/SRTF/RR Scheduling, Fork Tree, Banker’s, FIFO/LRU/Optimal/Clock Paging & SSTF/SCAN Disk.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_OS_PROBLEMS.length,
  modules: GATE_OS_MODULES,
  problems: GATE_OS_PROBLEMS,
};

// =========================================================================
// SUBJECT 9: Database Management Systems (DBMS) (10 Problems)
// =========================================================================
export const GATE_DBMS_MODULES: CourseModule[] = [
  {
    id: 'gate-dbms-norm',
    order: 1,
    title: 'Functional Dependencies, Keys & Normal Forms (3NF/BCNF)',
    iterationFocus: 'FD closure X+, candidate key count, lossless-join test & BCNF/3NF violation detectors',
    problemCount: 5,
  },
  {
    id: 'gate-dbms-tx-index',
    order: 2,
    title: 'Transactions, Serializability, Recoverability & SQL/B+ Tree',
    iterationFocus: 'Conflict serializability precedence graph, cascadeless schedule, SQL join count & B+ height',
    problemCount: 5,
  },
];

export const GATE_DBMS_PROBLEMS: CourseProblem[] = [
  {
    id: 'gdbms-1', order: 1, slug: 'mc-gate-fd-closure-count', title: 'Attribute Closure Bitmask X+', difficulty: 'Medium',
    moduleId: 'gate-dbms-norm', iterationTag: 'Fixed-Point Closure (closure & lhs) == lhs',
    description: 'Given nAttrs (0..nAttrs-1 bitmasks), lhsMasks -> rhsMasks, and seedMask X, return X+ bitmask.',
    examples: [
      { input: 'nAttrs = 4, lhsMasks = [1,2,4], rhsMasks = [2,4,8], seedMask = 1', output: '15' },
      { input: 'nAttrs = 4, lhsMasks = [3,4], rhsMasks = [4,8], seedMask = 1', output: '1' },
      { input: 'nAttrs = 3, lhsMasks = [1], rhsMasks = [4], seedMask = 2', output: '2' },
    ],
    constraints: ['1 <= nAttrs <= 20'],
  },
  {
    id: 'gdbms-2', order: 2, slug: 'mc-gdbms-candidate-key-cnt', title: 'Count Total Minimal Candidate Keys of Relation', difficulty: 'Hard',
    moduleId: 'gate-dbms-norm', iterationTag: 'Subsets 1..2^n-1 Closure == ALL & Minimal Check',
    description: 'Given nAttrs (1 <= nAttrs <= 10) and FDs lhsMasks -> rhsMasks, return exact number of minimal candidate keys (bitmask subsets whose closure equals (1<<nAttrs)-1 and no proper subset does).',
    examples: [
      { input: 'nAttrs = 4, lhsMasks = [1,2,4,8], rhsMasks = [2,4,8,1]', output: '4' },
      { input: 'nAttrs = 4, lhsMasks = [1,2], rhsMasks = [2,12]', output: '1' },
      { input: 'nAttrs = 3, lhsMasks = [], rhsMasks = []', output: '1' },
    ],
    constraints: ['1 <= nAttrs <= 10'],
  },
  {
    id: 'gdbms-3', order: 3, slug: 'mc-gdbms-is-bcnf', title: 'Check Relation Is in Boyce-Codd Normal Form (BCNF)', difficulty: 'Medium',
    moduleId: 'gate-dbms-norm', iterationTag: 'For Every FD X -> Y: Y <= X or X+ == ALL',
    description: 'Return true iff every non-trivial FD (rhs & ~lhs != 0) has LHS closure equal to (1 << nAttrs) - 1 (superkey).',
    examples: [
      { input: 'nAttrs = 3, lhsMasks = [1], rhsMasks = [6]', output: 'true' },
      { input: 'nAttrs = 3, lhsMasks = [1,2], rhsMasks = [2,4]', output: 'false' },
      { input: 'nAttrs = 3, lhsMasks = [3,4], rhsMasks = [4,2]', output: 'false' },
    ],
    constraints: ['1 <= nAttrs <= 12'],
  },
  {
    id: 'gdbms-4', order: 4, slug: 'mc-gdbms-is-3nf', title: 'Check Relation Is in Third Normal Form (3NF)', difficulty: 'Hard',
    moduleId: 'gate-dbms-norm', iterationTag: 'Trivial OR LHS Superkey OR Every New RHS Attr Prime',
    description: 'Decompose RHS bits into individual attributes B in (rhs & ~lhs): return true iff for each such (lhs -> B), either lhs+ == ALL or B belongs to at least one candidate key (prime).',
    examples: [
      { input: 'nAttrs = 3, lhsMasks = [3,4], rhsMasks = [4,2]', output: 'true' },
      { input: 'nAttrs = 3, lhsMasks = [1,2], rhsMasks = [2,4]', output: 'false' },
      { input: 'nAttrs = 3, lhsMasks = [1], rhsMasks = [6]', output: 'true' },
    ],
    constraints: ['1 <= nAttrs <= 10'],
  },
  {
    id: 'gdbms-5', order: 5, slug: 'mc-gdbms-lossless-binary', title: 'Lossless Binary Decomposition Check (R1, R2)', difficulty: 'Easy',
    moduleId: 'gate-dbms-norm', iterationTag: '(R1 & R2)+ Covers R1 OR R2',
    description: 'Given relation R = (1<<nAttrs)-1 decomposed into sub-relation bitmasks r1 and r2 covering R (r1|r2 == R), return true iff decomposition is lossless under the FDs.',
    examples: [
      { input: 'nAttrs = 3, lhsMasks = [2], rhsMasks = [4], r1 = 3, r2 = 6', output: 'true' },
      { input: 'nAttrs = 3, lhsMasks = [1], rhsMasks = [2], r1 = 5, r2 = 6', output: 'false' },
      { input: 'nAttrs = 2, lhsMasks = [], rhsMasks = [], r1 = 1, r2 = 2', output: 'false' },
    ],
    constraints: ['1 <= nAttrs <= 16'],
  },
  {
    id: 'gdbms-6', order: 6, slug: 'mc-gate-conflict-serializable', title: 'Conflict Serializability Precedence Graph', difficulty: 'Medium',
    moduleId: 'gate-dbms-tx-index', iterationTag: 'DFS Cycle Check on W-R / R-W / W-W Edges',
    description: 'Return true iff the schedule is conflict serializable.',
    examples: [
      { input: 'txIds = [1,2,1], ops = ["R","W","W"], dataItems = [1,1,1]', output: 'false' },
      { input: 'txIds = [1,2,1], ops = ["R","R","W"], dataItems = [1,1,2]', output: 'true' },
      { input: 'txIds = [1,2,2,1], ops = ["W","R","W","W"], dataItems = [1,1,2,2]', output: 'false' },
    ],
    constraints: ['txIds.length == ops.length == dataItems.length'],
  },
  {
    id: 'gdbms-7', order: 7, slug: 'mc-gdbms-cascadeless', title: 'Cascadeless (ACA) Schedule Verifier', difficulty: 'Easy',
    moduleId: 'gate-dbms-tx-index', iterationTag: 'No Transaction Reads Value Written by Uncommitted Other Tx',
    description: 'Ops are "R", "W", or "C" (commit, dataItems[i]=0). Return true iff whenever Tj performs "R" on item x after Ti performed "W" on x (Ti != Tj), Ti has executed "C" BEFORE Tj’s "R".',
    examples: [
      { input: 'txIds = [1,1,2], ops = ["W","C","R"], dataItems = [1,0,1]', output: 'true' },
      { input: 'txIds = [1,2,1], ops = ["W","R","C"], dataItems = [1,1,0]', output: 'false' },
      { input: 'txIds = [1,2], ops = ["W","W"], dataItems = [1,1]', output: 'true' },
    ],
    constraints: ['0 <= ops.length <= 10^4'],
  },
  {
    id: 'gdbms-8', order: 8, slug: 'mc-gdbms-sql-equijoin-count', title: 'SQL Inner Equi-Join Result Cardinality', difficulty: 'Easy',
    moduleId: 'gate-dbms-tx-index', iterationTag: 'Hash-Join Sum(freqA[k] * freqB[k])',
    description: 'Given join-key integer columns colA and colB of tables A and B, return exact row count of SELECT * FROM A JOIN B ON A.k = B.k.',
    examples: [
      { input: 'colA = [1,1,2], colB = [1,1,3]', output: '4' },
      { input: 'colA = [1,2], colB = [3,4]', output: '0' },
      { input: 'colA = [5], colB = [5]', output: '1' },
    ],
    constraints: ['0 <= colA.length, colB.length <= 10^4'],
  },
  {
    id: 'gdbms-9', order: 9, slug: 'mc-gdbms-sql-groupby-having', title: 'SQL GROUP BY + COUNT(*) HAVING >= K Count', difficulty: 'Easy',
    moduleId: 'gate-dbms-tx-index', iterationTag: 'Return Count of Groups With Frequency >= K',
    description: 'Simulate SELECT COUNT(*) FROM (SELECT dept FROM T GROUP BY dept HAVING COUNT(*) >= minCnt). Return number of qualifying groups.',
    examples: [
      { input: 'depts = [10,20,10,30,10,20], minCnt = 2', output: '2' },
      { input: 'depts = [1,2,3], minCnt = 2', output: '0' },
      { input: 'depts = [5,5,5], minCnt = 1', output: '1' },
    ],
    constraints: ['minCnt >= 1'],
  },
  {
    id: 'gdbms-10', order: 10, slug: 'mc-gdbms-bplus-max-keys', title: 'B+ Tree Internal Node Max Search Capacity Check', difficulty: 'Easy',
    moduleId: 'gate-dbms-tx-index', iterationTag: 'Compute Minimum Leaf Pages Required ceil(numRecords / leafCap)',
    description: 'If a B+ tree leaf holds at most leafCap record pointers and an internal node holds at most order block pointers (order - 1 keys), return minimum leaf nodes needed to store numRecords (>= 1).',
    examples: [
      { input: 'numRecords = 100, leafCap = 10', output: '10' },
      { input: 'numRecords = 101, leafCap = 10', output: '11' },
      { input: 'numRecords = 0, leafCap = 8', output: '0' },
    ],
    constraints: ['leafCap >= 1'],
  },
];

export const GATE_DBMS_COURSE: MicroCourse = {
  id: 'gate-dbms',
  slug: 'gate-dbms',
  title: 'GATE 09 · Database Management Systems (DBMS)',
  subtitle: '10 GATE DBMS problems: FD Closure, Candidate Keys Count, BCNF, 3NF, Lossless Join, Serializability, ACA & SQL Joins.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_DBMS_PROBLEMS.length,
  modules: GATE_DBMS_MODULES,
  problems: GATE_DBMS_PROBLEMS,
};

// =========================================================================
// SUBJECT 10: Computer Networks (CN) (10 Problems)
// =========================================================================
export const GATE_CN_MODULES: CourseModule[] = [
  {
    id: 'gate-cn-link-net',
    order: 1,
    title: 'Error Control, Framing & IPv4 / CIDR Routing',
    iterationFocus: 'CRC mod-2 remainder, bit stuffing, single-bit Hamming syndrome, CIDR match & usable hosts',
    problemCount: 5,
  },
  {
    id: 'gate-cn-transport',
    order: 2,
    title: 'Sliding Window, TCP Congestion Control & QoS',
    iterationFocus: 'GBN transmitted frames with loss, SR seq-bits, TCP Reno cwnd evolution & token bucket',
    problemCount: 5,
  },
];

export const GATE_CN_PROBLEMS: CourseProblem[] = [
  {
    id: 'gcn-1', order: 1, slug: 'mc-gate-crc-remainder', title: 'CRC Modulo-2 Division Remainder Bits', difficulty: 'Medium',
    moduleId: 'gate-cn-link-net', iterationTag: 'GF(2) XOR Polynomial Long Division',
    description: 'Append genBits.length-1 zeros to dataBits and divide modulo-2 by genBits. Return remainder.',
    examples: [
      { input: 'dataBits = [1,0,0,1,0,0], genBits = [1,1,0,1]', output: '[0,0,1]' },
      { input: 'dataBits = [1,1,0,1,0,1,1,0,1,1], genBits = [1,0,0,1,1]', output: '[1,1,1,0]' },
      { input: 'dataBits = [1,0,1], genBits = [1,1]', output: '[0]' },
    ],
    constraints: ['genBits[0] == 1'],
  },
  {
    id: 'gcn-2', order: 2, slug: 'mc-gate-ipv4-longest-prefix', title: 'CIDR Longest Prefix Match (16-Bit Routing)', difficulty: 'Medium',
    moduleId: 'gate-cn-link-net', iterationTag: 'Top PrefixLen Bits Comparison',
    description: 'Return index i of longest matching CIDR prefix for destIp (-1 if none).',
    examples: [
      { input: 'prefixes = [49152,49152,51200], prefixLens = [2,4,8], destIp = 51455', output: '2' },
      { input: 'prefixes = [0,32768], prefixLens = [0,1], destIp = 40000', output: '1' },
      { input: 'prefixes = [32768], prefixLens = [1], destIp = 100', output: '-1' },
    ],
    constraints: ['0 <= destIp <= 65535'],
  },
  {
    id: 'gcn-3', order: 3, slug: 'mc-gcn-bit-stuffing-len', title: 'HDLC Bit-Stuffing Encoded Bitstring', difficulty: 'Easy',
    moduleId: 'gate-cn-link-net', iterationTag: 'Insert "0" After Every 5 Consecutive "1"s',
    description: 'Given payload bitstring bits ("0"/"1"), insert a stuffed "0" immediately after every 5 consecutive "1" bits and return stuffed bitstring.',
    examples: [
      { input: 'bits = "1111101"', output: '"11111001"' },
      { input: 'bits = "1111111111"', output: '"111110111110"' },
      { input: 'bits = "10101"', output: '"10101"' },
    ],
    constraints: ['0 <= bits.length <= 10^4'],
  },
  {
    id: 'gcn-4', order: 4, slug: 'mc-gcn-subnet-hosts', title: 'CIDR Usable Host Addresses in IPv4 Prefix /K', difficulty: 'Easy',
    moduleId: 'gate-cn-link-net', iterationTag: '2^(32-k) - 2 For k <= 30 (Standard Host Formula)',
    description: 'Given CIDR mask k (8 <= k <= 32), return usable host IP count: 0 if k >= 31, else (2^(32 - k)) - 2.',
    examples: [
      { input: 'prefixLen = 24', output: '254' },
      { input: 'prefixLen = 26', output: '62' },
      { input: 'prefixLen = 30', output: '2' },
    ],
    constraints: ['8 <= prefixLen <= 32'],
  },
  {
    id: 'gcn-5', order: 5, slug: 'mc-gcn-hamming-syndrome', title: '7-Bit Hamming Code Single-Error Position Fixer', difficulty: 'Medium',
    moduleId: 'gate-cn-link-net', iterationTag: 'Parity Checks at Bits 1, 2, 4 Identify 1-Based Error Pos',
    description: 'Given 7 received even-parity Hamming bits [b1, b2, b3, b4, b5, b6, b7] (1-indexed), compute syndrome p1 = b1^b3^b5^b7, p2 = b2^b3^b6^b7, p4 = b4^b5^b6^b7 -> errorPos = p1 + 2*p2 + 4*p4. Return 1-based corrupted bit index (0 if clean).',
    examples: [
      { input: 'bits = [1,0,1,1,0,1,0]', output: '0' },
      { input: 'bits = [1,0,0,1,0,1,0]', output: '3' },
      { input: 'bits = [1,0,1,1,0,1,1]', output: '7' },
    ],
    constraints: ['bits.length == 7', 'bits[i] in {0, 1}'],
  },
  {
    id: 'gcn-6', order: 6, slug: 'mc-gcn-gbn-periodic-loss', title: 'Go-Back-N Periodic Every-Kth Packet Loss Total Sends', difficulty: 'Medium',
    moduleId: 'gate-cn-transport', iterationTag: 'Every K-th Packet Sent Fails -> Resend Full Window W Remaining',
    description: 'Sender transmits totalFrames packets using Go-Back-N window size W. If EVERY k-th transmitted packet (1-indexed transmission count: k, 2k, 3k...) is dropped, return total frames transmitted including retransmissions (assume k >= 2 so progress is guaranteed, W <= totalFrames, drop causes resend of current window of min(W, remaining) from lost packet).',
    examples: [
      { input: 'totalFrames = 5, winSize = 2, dropEveryK = 3', output: '8' },
      { input: 'totalFrames = 4, winSize = 3, dropEveryK = 10', output: '4' },
      { input: 'totalFrames = 1, winSize = 1, dropEveryK = 2', output: '1' },
    ],
    constraints: ['1 <= totalFrames <= 1000', 'dropEveryK > winSize OR k >= 2'],
  },
  {
    id: 'gcn-7', order: 7, slug: 'mc-gcn-sr-seq-bits', title: 'Selective Repeat Minimum Sequence Number Bits', difficulty: 'Easy',
    moduleId: 'gate-cn-transport', iterationTag: 'ceil(log2(2 * winSize)) Required Distinct Seq Numbers',
    description: 'Return minimum sequence number bits needed to avoid wrap-around ambiguity in Selective Repeat with sender/receiver window size winSize.',
    examples: [
      { input: 'winSize = 4', output: '3' },
      { input: 'winSize = 1', output: '1' },
      { input: 'winSize = 5', output: '4' },
    ],
    constraints: ['1 <= winSize <= 10^6'],
  },
  {
    id: 'gcn-8', order: 8, slug: 'mc-gcn-tcp-reno-cwnd', title: 'TCP Reno cwnd Congestion Window Trace (In MSS)', difficulty: 'Hard',
    moduleId: 'gate-cn-transport', iterationTag: 'Slow Start (cwnd < ssthresh -> *2), Cong Avoid (+1), 3Dup (/2), Timeout (cwnd=1)',
    description: 'Start with cwnd=1, initial ssthresh. Process RTT events: "A" (full-window ACK: if cwnd < ssthresh -> cwnd = min(cwnd*2, ssthresh) Wait standard: if cwnd < ssthresh then cwnd*=2 else cwnd+=1), "D" (3-dup ACK: ssthresh=max(1, floor(cwnd/2)), cwnd=ssthresh), "T" (timeout: ssthresh=max(1, floor(cwnd/2)), cwnd=1). Return final cwnd.',
    examples: [
      { input: 'ssthresh = 8, events = "AAAA"', output: '9' },
      { input: 'ssthresh = 8, events = "AAAD"', output: '4' },
      { input: 'ssthresh = 8, events = "AAAT"', output: '1' },
    ],
    constraints: ['1 <= ssthresh <= 1000'],
  },
  {
    id: 'gcn-9', order: 9, slug: 'mc-gcn-token-bucket-drops', title: 'Token Bucket Policing Packet Drop Counter', difficulty: 'Easy',
    moduleId: 'gate-cn-transport', iterationTag: 'Simulate Discrete-Second Refill (min(cap, tokens + rate)) & Arrival Check',
    description: 'Initially bucket has capacity tokens. At each second t = 0..n-1: packets[t] tokens are consumed if packets[t] <= curTokens (else dropped!). Then before next second, add rate capped at capacity. Wait: start second 0 with full capacity; each second check packet size packets[t]: if <= tokens { tokens -= packets[t] } else drops++, then refill tokens = min(capacity, tokens + rate). Return drops.',
    examples: [
      { input: 'capacity = 10, rate = 3, packets = [8,5,4,4]', output: '1' },
      { input: 'capacity = 5, rate = 2, packets = [5,2,2]', output: '0' },
      { input: 'capacity = 4, rate = 1, packets = [6]', output: '1' },
    ],
    constraints: ['capacity, rate >= 1'],
  },
  {
    id: 'gcn-10', order: 10, slug: 'mc-gcn-classful-ipv4-char', title: 'IPv4 First-Octet Class Identifier (A/B/C/D/E)', difficulty: 'Easy',
    moduleId: 'gate-cn-link-net', iterationTag: 'Prefix Bit Threshold Ranges 0..127 / 128..191 / 192..223 / 224..239 / 240..255',
    description: 'Given first octet in [0, 255] of an IPv4 address, return its classful letter ("A", "B", "C", "D", or "E").',
    examples: [
      { input: 'firstOctet = 10', output: '"A"' },
      { input: 'firstOctet = 172', output: '"B"' },
      { input: 'firstOctet = 192', output: '"C"' },
    ],
    constraints: ['0 <= firstOctet <= 255'],
  },
];

export const GATE_CN_COURSE: MicroCourse = {
  id: 'gate-cn',
  slug: 'gate-computer-networks',
  title: 'GATE 10 · Computer Networks',
  subtitle: '10 GATE CN problems: CRC, Bit Stuffing, CIDR LPM & Subnet Hosts, 7-Bit Hamming, GBN/SR, TCP Reno cwnd & Token Bucket.',
  kind: 'series',
  programId: 'gate-cse-2027',
  subCourseId: 'gate-core',
  subCourseTitle: 'GATE CSE 2027 Subjects',
  totalProblems: GATE_CN_PROBLEMS.length,
  modules: GATE_CN_MODULES,
  problems: GATE_CN_PROBLEMS,
};
