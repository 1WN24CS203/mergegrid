import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_COMPILER_QUESTIONS } from './compiler-design';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist } from './helpers';

const COURSE_ID = 'gate-topic-compiler-design';
const SUBJECT = 'Compiler Design' as const;

const CD_VIDEOS = [
  ytPlaylist('Compiler Design Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiEKtKSIHYusizkESC42diyc'),
];

const byId = new Map(GATE_TOPIC_COMPILER_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: Lexical Analysis & Finite Automata Tokenization
const cdLexicalTopic = buildSubTopic(
  {
    id: 'gate-cd-lexical',
    slug: 'gate-cd-lexical',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Lexical Analysis & Finite Automata Tokenization',
    description:
      'Maximal munch tokenization in C, regex-to-DFA token recognizers, lexical errors & symbol table interactions.',
    syllabusTags: ['Maximal Munch', 'Token Counting', 'Lexer', 'Regex to DFA'],
    videos: CD_VIDEOS,
  },
  pick(['gq-cd-001', 'gq-cd-006', 'gq-cd-018']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const exprs: [string, number, string][] = [
        ['int x = a+++b;', 7, 'int, x, =, a, ++, +, b, ; -> wait: int(1) x(2) =(3) a(4) ++(5) +(6) b(7) ;(8) => 8 tokens!'],
      ];
      void exprs;
      const nVars = 2 + (k % 5);
      const vars = Array.from({ length: nVars }, (_, idx) => `v${idx}`);
      // e.g. v0 + v1 + ... == 0; -> nVars identifiers + (nVars - 1) '+' + '==' + '0' + ';' = 2*nVars + 2 tokens
      const stmt = `${vars.join('+')}` + `==${k % 10};`;
      const tokens = nVars + (nVars - 1) + 3;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Using C maximal-munch lexical analysis (whitespace skipped), count the total number of tokens in:\n\`${stmt}\``,
        answer: tokens,
        explanation: `${nVars} identifiers + ${nVars - 1} '+' operators + '==' (1) + literal '${k % 10}' (1) + ';' (1) = ${tokens} tokens.`,
      });
    }
    if (mode === 1) {
      const nArgs = 1 + (k % 5);
      const args = Array.from({ length: nArgs }, (_, idx) => `a${idx}`).join(', ');
      // int fn(a0, a1) { return a0; } -> int(1) fn(2) ((3) [nArgs id + nArgs-1 ,](2nArgs-1) )(1) {(1) return(1) a0(1) ;(1) }(1)
      const stmt = `int fn(${args}) { return a0; }`;
      const tokens = 2 + 1 + (2 * nArgs - 1) + 1 + 1 + 1 + 1 + 1 + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Count the total number of C lexical tokens in:\n\`${stmt}\``,
        answer: tokens,
        explanation: `Tokens: int, fn, (, ${nArgs} identifiers, ${nArgs - 1} commas, ), {, return, a0, ;, } = ${tokens} tokens.`,
      });
    }
    if (mode === 2) {
      // C maximal munch on a+++++b or a+++b
      const ops = [
        ['x = a+++b;', 7, 'x, =, a, ++, +, b, ;'],
        ['y = a++ + ++b;', 7, 'y, =, a, ++, +, ++, b, ; -> wait: 8 tokens!'],
      ];
      void ops;
      const vName = ['p', 'q', 'r', 's', 't'][k % 5];
      const num = 10 + k;
      // if (p >= 10) p++; -> if ( p >= 10 ) p ++ ; => 9 tokens
      const code = `if (${vName} >= ${num}) ${vName}++;`;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many C lexical tokens are produced for \`${code}\`?`,
        answer: 9,
        explanation: `Tokens: if, (, ${vName}, >=, ${num}, ), ${vName}, ++, ; -> 9 tokens.`,
      });
    }
    if (mode === 3) {
      const phases: [string, string, string[]][] = [
        ['Stripping comments and whitespace', 'Lexical Analyzer (Scanner)', ['Syntax Analyzer', 'Code Generator', 'Linker']],
        ['Recognizing keywords, identifiers, and numeric literals via DFAs', 'Lexical Analyzer (Scanner)', ['Semantic Analyzer', 'LR Parser', 'Register Allocator']],
        ['Checking type compatibility between operands', 'Semantic Analyzer', ['Lexical Analyzer', 'Preprocessor', 'Assembler']],
        ['Constructing Parse Tree / Syntax Tree from token stream', 'Syntax Analyzer (Parser)', ['Lexical Analyzer', 'Intermediate Optimizer', 'Loader']],
      ];
      const [task, ans, dist] = phases[k % phases.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Which compiler phase is primarily responsible for: "${task}"? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `${ans} performs "${task}".`,
      });
    }
    const len = 3 + (k % 8);
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `By the Maximal Munch rule on input "${'='.repeat(len)}", what does a standard C lexer emit first? (Case #${k + 1})`,
      correct: '`==` (equality operator of length 2)',
      distractors: ['`=` (assignment operator)', '`===` (triple equals)', 'Lexical error immediately'],
      seed: i,
      explanation: `Maximal munch consumes the longest valid C token prefix, which is \`==\`.`,
    });
  }
);

// Topic 2: Syntax Analysis: LL(1), FIRST/FOLLOW & Left Recursion
const cdLl1Topic = buildSubTopic(
  {
    id: 'gate-cd-ll1-parsing',
    slug: 'gate-cd-ll1-parsing',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Syntax Analysis: LL(1), FIRST/FOLLOW & Left Recursion',
    description:
      'Eliminating direct & indirect left recursion, left factoring, FIRST & FOLLOW sets, LL(1) parsing table conflicts & operator precedence.',
    syllabusTags: ['LL(1)', 'FIRST & FOLLOW', 'Left Recursion', 'Left Factoring', 'Ambiguity'],
    videos: CD_VIDEOS,
  },
  pick(['gq-cd-002', 'gq-cd-003', 'gq-cd-005', 'gq-cd-007', 'gq-cd-014', 'gq-cd-015']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Operator precedence expression evaluation: a^b^c (right assoc) + d
      const a = 2;
      const b = 2 + (k % 2);
      const c = 2 + (k % 2);
      const d = 1 + (k % 15);
      const val = Math.pow(a, Math.pow(b, c)) + d;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate \`${a}^${b}^${c} + ${d}\` in a grammar where \`^\` has higher precedence than \`+\` and \`^\` is RIGHT-associative.`,
        answer: val,
        explanation: `${b}^${c} = ${Math.pow(b, c)}; ${a}^${Math.pow(b, c)} = ${Math.pow(a, Math.pow(b, c))}; + ${d} = ${val}.`,
      });
    }
    if (mode === 1) {
      // Count nullable non-terminals in chain A -> BC, B -> eps, C -> eps, D -> x
      const extraNonTerms = 1 + (k % 4);
      // S -> AB, A -> eps, B -> A, C1 -> x ...
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Grammar G has ${2 + extraNonTerms} non-terminals: S -> A B, A -> ε, B -> A, plus ${extraNonTerms} non-terminals X_i -> t_i (terminals only). How many nullable non-terminals exist in G?`,
        answer: 3,
        explanation: `A -> ε, B -> A ->* ε, and S -> AB ->* ε are the 3 nullable non-terminals.`,
      });
    }
    if (mode === 2) {
      const m = 1 + (k % 5);
      const n = 1 + ((k + 1) % 4);
      // A -> A α1 | ... | A αm | β1 | ... | βn => A -> β1 A' | ... | βn A', A' -> α1 A' | ... | αm A' | ε
      const totalProds = n + m + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Eliminating immediate left recursion from \`A -> ${Array.from({ length: m }, (_, idx) => `A α${idx + 1}`).join(' | ')} | ${Array.from({ length: n }, (_, idx) => `β${idx + 1}`).join(' | ')}\` creates how many total individual productions across A and A'?`,
        answer: totalProds,
        explanation: `A gets ${n} productions (β_j A'), and A' gets ${m} + 1 productions (α_i A' plus ε), totaling ${totalProds}.`,
      });
    }
    if (mode === 3) {
      const t = ['id', 'num', 'a', 'x'][k % 4];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Consider grammar S -> ${t} A | ${t} B; A -> c; B -> d. What makes this grammar fail to be LL(1), and how is it fixed? (Check #${k + 1})`,
        correct: `Common prefix "${t}" causes FIRST/FIRST conflict; apply Left Factoring`,
        distractors: [
          'Left recursion; apply right-recursive substitution',
          'Inherent ambiguity; impossible to parse deterministically',
          'Missing FOLLOW($); add ε-production',
        ],
        seed: i,
        explanation: `Both alternatives of S begin with terminal "${t}", causing an LL(1) table collision fixed by left factoring.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Which conditions are NECESSARY for a CFG to be LL(1)? (Select all that apply, Check #${k + 1})`,
      options: [
        'The grammar must NOT be left-recursive (direct or indirect)',
        'The grammar must be unambiguous',
        'For A -> α | β, FIRST(α) ∩ FIRST(β) = ∅',
        'The grammar must be in Chomsky Normal Form',
      ],
      correctIndices: [0, 1, 2],
      explanation: `LL(1) grammars are always unambiguous, free of left recursion, and have disjoint prediction sets; CNF is not required.`,
    });
  }
);

// Topic 3: Bottom-Up Parsing: LR(0), SLR(1), LALR(1), CLR(1)
const cdLrTopic = buildSubTopic(
  {
    id: 'gate-cd-lr-parsing',
    slug: 'gate-cd-lr-parsing',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Bottom-Up Parsing: LR(0), SLR(1), LALR(1), CLR(1)',
    description:
      'Shift-reduce & reduce-reduce conflicts, viable prefixes, LR(0) vs SLR(1) vs LALR(1) vs CLR(1) power & state counts.',
    syllabusTags: ['LR(0)', 'SLR(1)', 'LALR(1)', 'CLR(1)', 'Shift-Reduce Conflict'],
    videos: CD_VIDEOS,
  },
  pick(['gq-cd-004', 'gq-cd-010']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const pairs: [string, string, string[]][] = [
        ['Number of states in LALR(1) vs LR(0) DFA', 'Equal (same number of LR(0) cores)', ['CLR(1) states = LR(0) states', 'LALR(1) has strictly more states than CLR(1)', 'SLR(1) has more states than CLR(1)']],
        ['Grammar class hierarchy (strict inclusions)', 'LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1)', ['CLR(1) ⊂ LALR(1) ⊂ SLR(1) ⊂ LR(0)', 'LL(1) = SLR(1)', 'SLR(1) ⊂ LL(1) ⊂ LR(0)']],
        ['Type of conflict possible when merging CLR(1) states into LALR(1)', 'Reduce-Reduce (RR) conflict only', ['Shift-Reduce (SR) conflict only', 'Both SR and RR conflicts equally', 'Neither SR nor RR conflict']],
        ['Condition for SLR(1) to resolve an LR(0) shift-reduce item [A->α·, B->β·aγ]', 'a ∉ FOLLOW(A)', ['a ∈ FIRST(A)', 'a ∈ FOLLOW(A)', 'FOLLOW(A) = ∅']],
      ];
      const [topic, ans, dist] = pairs[k % pairs.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Regarding bottom-up LR parsers — "${topic}" (Case #${k + 1}):`,
        correct: ans,
        distractors: dist,
        seed: i,
        explanation: `${topic}: ${ans}.`,
      });
    }
    if (mode === 1) {
      // Handles in right-sentential form: if input length n and grammar S->aSb|ab, reductions = n/2
      const pairsCount = 2 + (k % 10);
      const strLen = 2 * pairsCount;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Using grammar \`S -> a S b | a b\`, how many reduce actions does an LR parser perform while parsing \`${'a'.repeat(pairsCount)}${'b'.repeat(pairsCount)}\` (length ${strLen})?`,
        answer: pairsCount,
        explanation: `Base reduction \`ab -> S\` (1) plus ${pairsCount - 1} reductions \`aSb -> S\` = ${pairsCount} reductions.`,
      });
    }
    if (mode === 2) {
      const lr0States = 8 + (k % 15);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `If the LR(0) canonical collection for a grammar has ${lr0States} states, how many states does its LALR(1) parsing DFA have?`,
        answer: lr0States,
        explanation: `LALR(1) merges CLR(1) states sharing the same LR(0) core, so |LALR(1)| = |LR(0)| = ${lr0States}.`,
      });
    }
    if (mode === 3) {
      const len = 3 + (k % 10);
      // Number of shifts for input of length len = len
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In bottom-up shift-reduce parsing of a valid token stream of ${len} terminals (excluding $), how many SHIFT actions are executed?`,
        answer: len,
        explanation: `Every terminal in the input stream is shifted onto the parser stack exactly once -> ${len} shifts.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Which statements about LL(1) and LR(1) grammars are TRUE? (Select all that apply, Set #${k + 1})`,
      options: [
        'Every LL(1) grammar is also LR(1) / CLR(1)',
        'CLR(1) can handle some left-recursive grammars that LL(1) cannot',
        'Every unambiguous CFG is LR(1)',
        'LR(k) parsers perform a rightmost derivation in reverse',
      ],
      correctIndices: [0, 1, 3],
      explanation: `LL(1) ⊂ LR(1), LR handles left recursion, and LR traces rightmost derivation in reverse; however some unambiguous grammars (like palindromes ww^R) are not deterministic LR(k).`,
    });
  }
);

// Topic 4: Syntax-Directed Translation & Type Checking
const cdSdtTopic = buildSubTopic(
  {
    id: 'gate-cd-sdt',
    slug: 'gate-cd-sdt',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Syntax-Directed Translation & Type Checking',
    description:
      'Synthesized vs inherited attributes, S-attributed & L-attributed SDDs, topological evaluation order & postfix SDT actions.',
    syllabusTags: ['SDT', 'S-Attributed', 'L-Attributed', 'Synthesized vs Inherited', 'Type Checking'],
    videos: CD_VIDEOS,
  },
  pick(['gq-cd-013', 'gq-cd-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Evaluate SDT: E -> E1 + T { E.val = E1.val + T.val }, T -> T1 * F { T.val = T1.val * F.val }
      const a = 2 + (k % 5);
      const b = 3 + (k % 4);
      const c = 1 + (k % 6);
      const d = 2 + ((k + 1) % 5);
      const val = a * b + c * d;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Under standard arithmetic SDT rules where \`*\` binds tighter than \`+\`, what synthesized root value E.val is computed for \`${a}*${b}+${c}*${d}\`?`,
        answer: val,
        explanation: `${a}×${b} + ${c}×${d} = ${a * b} + ${c * d} = ${val}.`,
      });
    }
    if (mode === 1) {
      // Non-standard flipped precedence SDT (like GATE classic + binds tighter than *)
      const a = 2 + (k % 4);
      const b = 1 + (k % 5);
      const c = 2 + ((k + 1) % 4);
      const val = (a + b) * c;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `In a custom grammar where \`+\` has HIGHER precedence than \`*\` (i.e. E -> E * T | T; T -> T + F | F), what value is computed for \`${a} + ${b} * ${c}\`?`,
        answer: val,
        explanation: `Since \`+\` binds tighter than \`*\`, (${a} + ${b}) × ${c} = ${a + b} × ${c} = ${val}.`,
      });
    }
    if (mode === 2) {
      const attrs: [string, string, string[]][] = [
        ['S-attributed SDD', 'Only synthesized attributes, evaluable bottom-up during LR parsing', ['Only inherited attributes', 'Requires arbitrary circular dependencies', 'Can only be evaluated top-down']],
        ['L-attributed SDD', 'Synthesized attributes plus inherited attributes depending only on parent or left siblings', ['Allows inherited attributes from right siblings', 'Cannot use synthesized attributes', 'Never evaluable in a single DFS pass']],
      ];
      const [name, ans, dist] = attrs[k % attrs.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Which definition accurately describes an ${name}? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `${name}: ${ans}.`,
      });
    }
    if (mode === 3) {
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Which properties hold for S-attributed and L-attributed definitions? (Select all that apply, Set #${k + 1})`,
        options: [
          'Every S-attributed SDD is also L-attributed',
          'S-attributed SDDs can always be evaluated in a single post-order (bottom-up) pass',
          'L-attributed SDDs can be evaluated in a single depth-first left-to-right pass',
          'Every L-attributed SDD is S-attributed',
        ],
        correctIndices: [0, 1, 2],
        explanation: `S-attributed ⊂ L-attributed. S-attributed evaluates bottom-up (post-order); L-attributed evaluates in left-to-right DFS.`,
      });
    }
    // Binary-to-decimal SDT: B -> B1 0 { B.val = 2*B1.val }, B -> B1 1 { B.val = 2*B1.val + 1 }
    const binNum = 5 + (k % 25);
    const binStr = binNum.toString(2);
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Given binary SDT \`B -> B1 0 { B.val = 2*B1.val } | B1 1 { B.val = 2*B1.val + 1 } | 0 | 1\`, what B.val is synthesized for "${binStr}"?`,
      answer: binNum,
      explanation: `The SDT converts binary string "${binStr}" directly to its decimal value ${binNum}.`,
    });
  }
);

// Topic 5: Intermediate Code (3-Address), DAG & Code Optimization
const cdIrOptTopic = buildSubTopic(
  {
    id: 'gate-cd-ir-optimization',
    slug: 'gate-cd-ir-optimization',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Intermediate Code (3-Address), DAG & Code Optimization',
    description:
      'Three-address code, SSA form, basic block leader identification, DAG common subexpression elimination, constant propagation, liveness & peephole.',
    syllabusTags: ['3-Address Code', 'SSA', 'Basic Blocks', 'DAG & CSE', 'Constant Propagation', 'Peephole Opt'],
    videos: CD_VIDEOS,
  },
  pick(['gq-cd-008', 'gq-cd-009', 'gq-cd-011', 'gq-cd-012', 'gq-cd-016', 'gq-cd-017', 'gq-cd-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Leaders in 3-address IR: idx 0 is leader; jump target is leader; instruction right after jump is leader
      const n = 7 + (k % 6);
      const j1 = 1 + (k % 2); // conditional jump at idx j1 -> target t1
      const t1 = j1 + 3;
      const leaders = new Set<number>([0, t1, j1 + 1]);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A 3-address IR sequence has ${n} instructions indexed 0..${n - 1}. Instruction ${j1} is a conditional jump to instruction ${t1}, and no other jumps exist. How many basic blocks (leaders) partition this code?`,
        answer: leaders.size,
        explanation: `Leaders: 0 (first), ${j1 + 1} (follows jump at ${j1}), and ${t1} (jump target) => ${leaders.size} basic blocks.`,
      });
    }
    if (mode === 1) {
      // DAG nodes for (a + b) + (a + b) + c or similar
      const extraAdds = 1 + (k % 5);
      // t1 = a + b; t2 = b + a; plus extraAdds distinct additions t_i = a + c_i
      // Commutative '+' collapses t1 & t2 into 1 node; total '+' nodes = 1 + extraAdds
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Using commutative \`+\` Common Subexpression Elimination (CSE) in a DAG, \`t1 = a + b; t2 = b + a;\` followed by ${extraAdds} distinct additions \`a + c0 .. a + c${extraAdds - 1}\` requires how many total \`+\` operator nodes?`,
        answer: 1 + extraAdds,
        explanation: `t1 and t2 share 1 commutative '+' node; plus ${extraAdds} distinct additions = ${1 + extraAdds}.`,
      });
    }
    if (mode === 2) {
      // 3-address code instruction count for expression with N binary operators
      const ops = 3 + (k % 7);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Converting a parenthesized arithmetic expression containing ${ops} binary operators (no CSE) into minimal 3-address quadruples produces how many quadruple instructions?`,
        answer: ops,
        explanation: `Each binary operator emits one 3-address instruction (op, arg1, arg2, res) => ${ops} quadruples.`,
      });
    }
    if (mode === 3) {
      // Minimum registers for expression tree (Sethi-Ullman / Ershov number): balanced binary tree of height h has Ershov number h + 1? No, full binary tree of 2^h leaves needs h+1 registers!
      const h = 2 + (k % 4); // 2..5
      const leaves = 1 << h;
      const regs = h + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Using the Sethi-Ullman (Ershov) numbering algorithm on a complete binary expression tree with ${leaves} leaf operands (height ${h}), what is the MINIMUM number of CPU registers needed to evaluate it without spilling?`,
        answer: regs,
        explanation: `If both subtrees require r registers, parent needs r + 1. With ${leaves} = 2^${h} leaves (each needing 1 reg), root needs ${h} + 1 = ${regs} registers.`,
      });
    }
    const opts: [string, string, string[]][] = [
      ['Dead Code Elimination', 'Removing assignments to variables whose values are never read on any subsequent path', ['Replacing x*2 with x<<1', 'Moving loop-invariant code out of a loop', 'Merging identical basic blocks']],
      ['Strength Reduction', 'Replacing an expensive operation (like x * 2 or i * 4 in a loop) with a cheaper one (x << 1 or addition)', ['Deleting unreachable branches', 'Substituting constants at compile time', 'Allocating registers via graph coloring']],
      ['Loop-Invariant Code Motion', 'Hoisting computations whose operands do not change inside a loop to the loop preheader', ['Unrolling the loop body k times', 'Eliminating tail recursion', 'Fusing two consecutive loops']],
    ];
    const [opt, ans, dist] = opts[k % opts.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `What does the compiler optimization "${opt}" perform? (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${opt}: ${ans}.`,
    });
  }
);

// Topic 6: Runtime Environments & Data-Flow Analysis
const cdRuntimeDfaTopic = buildSubTopic(
  {
    id: 'gate-cd-runtime-dfa',
    slug: 'gate-cd-runtime-dfa',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 6,
    title: 'Runtime Environments & Data-Flow Analysis',
    description:
      'Activation records, stack/heap allocation, static vs dynamic scoping, parameter passing & data-flow analyses (liveness, reaching definitions, available expressions, constant propagation).',
    syllabusTags: [
      'Runtime Environments',
      'Activation Records',
      'Static vs Dynamic Scope',
      'Data Flow Analysis',
      'Liveness Analysis',
      'Reaching Definitions',
      'Constant Propagation',
    ],
    videos: CD_VIDEOS,
  },
  [],
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Static vs Dynamic scoping output trace
      const xGlobal = 5 + (k % 7);
      const xLocal = 20 + (k % 9);
      const isDynamic = k % 2 === 0;
      const ans = isDynamic ? xLocal : xGlobal;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `In a program where global \`x = ${xGlobal}\`, function \`f()\` prints \`x\`, and \`g()\` declares local \`x = ${xLocal}\` before calling \`f()\`. Under ${isDynamic ? 'DYNAMIC' : 'STATIC (lexical)'} scoping, what integer value is printed?`,
        answer: ans,
        explanation: `${isDynamic ? 'Dynamic scoping binds free variable x in f() to the most recent active stack frame (g), printing' : 'Static (lexical) scoping resolves free variable x in f() via its enclosing definition scope (global), printing'} ${ans}.`,
      });
    }
    if (mode === 1) {
      // Parameter passing: Call-by-Value vs Call-by-Reference aliasing (a = a + b inside swap/modify(x, x))
      const init = 4 + (k % 8);
      const delta = 3 + (k % 5);
      const isRefAlias = k % 2 === 0;
      const ans = isRefAlias ? (init + delta) * 2 : init;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Consider \`void p(int &a, int &b) { a += ${delta}; b *= 2; }\` called as \`p(x, x)\` where initially \`x = ${init}\`. Under ${isRefAlias ? 'Call-by-Reference (aliasing a and b to x)' : 'Call-by-Value (copies)'}, what is the final value of caller variable \`x\`?`,
        answer: ans,
        explanation: isRefAlias
          ? `Both a and b alias x: x becomes ${init} + ${delta} = ${init + delta}, then doubles to ${ans}.`
          : `Call-by-Value modifies local copies only, leaving caller x = ${init}.`,
      });
    }
    if (mode === 2) {
      // Liveness Analysis: IN[B] = USE[B] U (OUT[B] - DEF[B])
      const liveOutCount = 2 + (k % 4); // e.g., out vars subsets
      const c = 1 + (k % 5);
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In Backward Live-Variable Data-Flow Analysis for basic block B (` +
          `case #${k + 1}, live-out set size ${liveOutCount}), which transfer equation gives IN[B]? (constant offset ${c})`,
        correct: 'IN[B] = USE[B] ∪ (OUT[B] - DEF[B])',
        distractors: [
          'IN[B] = GEN[B] ∪ (OUT[B] - KILL[B])',
          'OUT[B] = USE[B] ∪ (IN[B] - DEF[B])',
          'IN[B] = ∩_{P ∈ pred(B)} OUT[P]',
        ],
        seed: i,
        explanation: `Liveness flows backward from uses to definitions: IN[B] = USE[B] ∪ (OUT[B] - DEF[B]), and OUT[B] = ⋃_{S ∈ succ(B)} IN[S].`,
      });
    }
    if (mode === 3) {
      // Data-flow direction & meet operator MSQ
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Which statements accurately describe standard Compiler Data-Flow Analyses? (Select all that apply, Set #${k + 1})`,
        options: [
          'Reaching Definitions and Available Expressions are FORWARD analyses',
          'Live Variable Analysis is a BACKWARD analysis',
          'Available Expressions uses INTERSECTION (must-analysis) as its confluence/meet operator',
          'Constant Propagation is strictly a backward analysis with union meet',
        ],
        correctIndices: [0, 1, 2],
        explanation: `Reaching Definitions (forward, ∪), Available Expressions (forward, ∩), Liveness (backward, ∪), Constant Propagation (forward may/must lattice).`,
      });
    }
    // Activation record size calculation
    const localsBytes = (2 + (k % 4)) * 4;
    const paramsBytes = (1 + (k % 3)) * 4;
    const ctrlBytes = 8; // return addr + saved frame ptr
    const depth = 3 + (k % 5);
    const frameSize = localsBytes + paramsBytes + ctrlBytes;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `A recursive function’s stack activation record holds ${paramsBytes} B parameters, ${ctrlBytes} B control/return links, and ${localsBytes} B local variables. How many bytes of runtime stack are consumed at recursion depth ${depth} (all ${depth} frames active)?`,
      answer: frameSize * depth,
      explanation: `Frame size = ${paramsBytes} + ${ctrlBytes} + ${localsBytes} = ${frameSize} B. Across ${depth} active frames => ${frameSize} × ${depth} = ${frameSize * depth} B.`,
    });
  }
);

export const COMPILER_SUBTOPICS: GateSubTopic[] = [
  cdLexicalTopic,
  cdLl1Topic,
  cdLrTopic,
  cdSdtTopic,
  cdIrOptTopic,
  cdRuntimeDfaTopic,
];
