import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_TOC_QUESTIONS } from './toc';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist } from './helpers';

const COURSE_ID = 'gate-topic-toc';
const SUBJECT = 'TOC' as const;

const TOC_VIDEOS = [
  ytPlaylist('Theory of Computation Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiFM9Lj5G9G_76adtyb4ef7i'),
  ytPlaylist('Theory of Computation / Automata (Neso Academy)', 'Neso Academy', 'PLBlnK6fEyqRgp46KUv4ZY69yXmpwKOIev'),
];

const byId = new Map(GATE_TOPIC_TOC_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: Finite Automata (DFA, NFA) & Regular Expressions
const tocDfaNfaTopic = buildSubTopic(
  {
    id: 'gate-toc-dfa-nfa',
    slug: 'gate-toc-dfa-nfa',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Finite Automata (DFA, NFA) & Regular Expressions',
    description:
      'Minimal DFA state counts (modulo-n, substring/suffix, length divisibility), NFA-to-DFA subset construction & regex identities.',
    syllabusTags: ['Minimal DFA', 'NFA to DFA', 'Regular Expressions', 'Mod-N DFA'],
    videos: TOC_VIDEOS,
  },
  pick(['gq-toc-002', 'gq-toc-004', 'gq-toc-009', 'gq-toc-014', 'gq-toc-015', 'gq-toc-016', 'gq-toc-019', 'gq-toc-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const m = 3 + (k % 15);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the minimum number of states in a DFA over Σ = {0, 1} accepting all binary strings (including ε as 0) divisible by ${m}?`,
        answer: m,
        explanation: `Remainders modulo ${m} are {0, 1, ..., ${m - 1}}, giving ${m} equivalence classes/states.`,
      });
    }
    if (mode === 1) {
      const len = 2 + (k % 6);
      const pattern = '1'.repeat(len);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the minimum number of states in a DFA over Σ = {0, 1} accepting all strings ending with "${pattern}" (length ${len})?`,
        answer: len + 1,
        explanation: `Tracking the longest matching prefix of "${pattern}" requires 0..${len} = ${len + 1} states.`,
      });
    }
    if (mode === 2) {
      const m = 2 + (k % 12);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the minimum number of states in a DFA accepting { w ∈ {a, b}* | |w| mod ${m} == 0 }?`,
        answer: m,
        explanation: `State tracks |w| mod ${m} ∈ {0, ..., ${m - 1}}, requiring ${m} states.`,
      });
    }
    if (mode === 3) {
      const len = 2 + (k % 6);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the minimum number of states in a complete DFA over {a, b} accepting all strings CONTAINING the substring "${'a'.repeat(len)}"?`,
        answer: len + 1,
        explanation: `0..${len - 1} matched prefix states plus 1 absorbing accepting sink = ${len + 1} states.`,
      });
    }
    const nfaStates = 2 + (k % 5);
    const maxDfa = 1 << nfaStates;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `In worst-case subset construction, an NFA with ${nfaStates} states can produce a DFA with at most how many states? (Case #${k + 1})`,
      answer: maxDfa,
      explanation: `Powerset of ${nfaStates} states has size 2^${nfaStates} = ${maxDfa}.`,
    });
  }
);

// Topic 2: Pumping Lemma, Myhill-Nerode & Regular Closures
const tocMyhillPumpingTopic = buildSubTopic(
  {
    id: 'gate-toc-myhill-pumping',
    slug: 'gate-toc-myhill-pumping',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Pumping Lemma, Myhill-Nerode & Regular Closures',
    description:
      'Myhill-Nerode indistinguishability equivalence classes, Pumping Lemma for regular languages, closure properties & finite-language regularity.',
    syllabusTags: ['Myhill-Nerode', 'Pumping Lemma', 'Regular Closures', 'Finite Languages'],
    videos: TOC_VIDEOS,
  },
  pick(['gq-toc-006', 'gq-toc-010']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Finite language of strings of length <= L over alphabet size 2 is ALWAYS regular with min DFA states? Or count of strings
      const L = 1 + (k % 6);
      const count = Math.pow(2, L + 1) - 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many strings of length ≤ ${L} (including ε) exist over alphabet Σ = {0, 1}? (Every finite language is Regular)`,
        answer: count,
        explanation: `1 + 2 + 4 + ... + 2^${L} = 2^(${L + 1}) - 1 = ${count}.`,
      });
    }
    if (mode === 1) {
      // Product DFA of M1 (states a) and M2 (states b) for intersection/union: at most a*b states
      const s1 = 2 + (k % 5);
      const s2 = 3 + ((k + 1) % 5);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `DFAs M₁ and M₂ have ${s1} and ${s2} states respectively. How many states does the standard product-construction DFA for L(M₁) ∩ L(M₂) have?`,
        answer: s1 * s2,
        explanation: `Product construction pairs Q₁ × Q₂, yielding ${s1} × ${s2} = ${s1 * s2} states.`,
      });
    }
    if (mode === 2) {
      const cases: [string, string, string[]][] = [
        ['{ a^n b^n | n ≥ 0 }', 'Context-Free (Not Regular)', ['Regular', 'Finite', 'Context-Sensitive only']],
        ['{ a^p | p is prime }', 'Not Regular (Not even Context-Free)', ['Regular', 'Deterministic Context-Free', 'Finite']],
        ['{ w ∈ {0,1}* | #0(w) ≡ #1(w) (mod 3) }', 'Regular', ['Non-Regular CFL', 'Undecidable', 'Context-Sensitive only']],
        ['{ a^n b^m | n, m ≥ 0, n + m ≤ 50 }', 'Regular (Finite language)', ['Non-Regular CFL', 'Turing-Recognizable only', 'Undecidable']],
      ];
      const [lang, ans, dist] = cases[k % cases.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Classify the language L = ${lang} in the Chomsky hierarchy (Check #${k + 1}):`,
        correct: ans,
        distractors: dist,
        seed: i,
        explanation: `${lang} is ${ans}.`,
      });
    }
    if (mode === 3) {
      // Equivalence classes of { w | |w| mod m = 1 } -> m classes
      const m = 3 + (k % 10);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many Myhill-Nerode equivalence classes does R_L induce on Σ* for L = { w ∈ {a, b}* | |w| ≡ 1 (mod ${m}) }?`,
        answer: m,
        explanation: `Strings of lengths congruent mod ${m} are indistinguishable, giving ${m} equivalence classes.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Under which operations is the class of Regular Languages ALWAYS closed? (Select all that apply, Set #${k + 1})`,
      options: ['Union and Intersection', 'Complementation', 'Kleene Star and Concatenation', 'Arbitrary Infinite Union'],
      correctIndices: [0, 1, 2],
      explanation: `Regular languages are closed under finite Boolean ops, concatenation, Kleene star, reversal, and homomorphism, NOT arbitrary infinite unions.`,
    });
  }
);

// Topic 3: Context-Free Grammars, CNF & Pushdown Automata
const tocCfgPdaTopic = buildSubTopic(
  {
    id: 'gate-toc-cfg-pda',
    slug: 'gate-toc-cfg-pda',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Context-Free Grammars, CNF & Pushdown Automata',
    description:
      'CFG derivations & parse tree ambiguity, Chomsky Normal Form (CNF) step counts (2n - 1), DPDA vs NPDA & DCFL vs CFL.',
    syllabusTags: ['CFG', 'Chomsky Normal Form', 'Ambiguity', 'Pushdown Automata', 'DPDA vs NPDA'],
    videos: TOC_VIDEOS,
  },
  pick(['gq-toc-013']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // CNF derivation length for string of length n >= 1 is 2n - 1 steps!
      const n = 2 + (k % 20);
      const steps = 2 * n - 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a Context-Free Grammar in Chomsky Normal Form (CNF), how many derivation steps are required to derive any string of length n = ${n}?`,
        answer: steps,
        explanation: `A CNF derivation tree has n - 1 binary internal productions (A -> BC) and n terminal productions (A -> a), totaling 2n - 1 = ${steps} steps.`,
      });
    }
    if (mode === 1) {
      // Reverse: if CNF derivation took S = 2n - 1 steps, find string length n
      const n = 3 + (k % 15);
      const steps = 2 * n - 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A string w is derived in ${steps} steps using a Chomsky Normal Form (CNF) grammar. What is the length |w|?`,
        answer: n,
        explanation: `2|w| - 1 = ${steps} => |w| = (${steps} + 1) / 2 = ${n}.`,
      });
    }
    if (mode === 2) {
      const langs: [string, string, string[]][] = [
        ['L = { a^n b^n | n ≥ 0 }', 'Deterministic Context-Free (DCFL)', ['Regular', 'Non-deterministic CFL only', 'Undecidable']],
        ['L = { w w^R | w ∈ {a, b}* }', 'Non-deterministic CFL (not DCFL)', ['Regular', 'DCFL', 'Finite']],
        ['L = { a^n b^m c^k | n = m or m = k }', 'Inherently Ambiguous CFL', ['Regular', 'DCFL', 'Not Context-Free']],
        ['L = { w c w^R | w ∈ {a, b}* }', 'Deterministic Context-Free (DCFL)', ['Regular', 'Not Context-Free', 'Non-deterministic CFL only']],
      ];
      const [lang, ans, dist] = langs[k % langs.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `What is the tightest accurate classification of ${lang}? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `${lang} belongs strictly to ${ans}.`,
      });
    }
    if (mode === 3) {
      // Binary parse tree with n terminals (leaves) in CNF has n - 1 internal binary nodes
      const n = 4 + (k % 18);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a CNF parse tree for a string of length ${n}, how many internal nodes apply binary non-terminal rules A -> BC?`,
        answer: n - 1,
        explanation: `A full binary tree with ${n} pre-terminal parents has ${n} - 1 = ${n - 1} binary rule applications.`,
      });
    }
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Which statements comparing DPDA and NPDA are TRUE? (Select all that apply, Variant #${k + 1})`,
      options: [
        'NPDA is strictly more powerful than DPDA',
        'Every Regular language is accepted by some DPDA',
        'DCFLs are closed under complementation',
        'NPDA acceptance by empty stack differs in power from acceptance by final state',
      ],
      correctIndices: [0, 1, 2],
      explanation: `NPDA > DPDA (e.g. ww^R); Regular ⊂ DCFL; DCFLs are closed under complement; empty-stack and final-state NPDA are equivalent in power.`,
    });
  }
);

// Topic 4: CFL Closure Properties & CYK Membership
const tocCflCyKTopic = buildSubTopic(
  {
    id: 'gate-toc-cfl-cyk',
    slug: 'gate-toc-cfl-cyk',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'CFL Closure Properties & CYK Membership',
    description:
      'CFL & DCFL closure under union/intersection/complement/regular-intersection, CYK O(n^3) DP table cells & Greibach Normal Form.',
    syllabusTags: ['CFL Closures', 'DCFL Closures', 'CYK Algorithm', 'GNF'],
    videos: TOC_VIDEOS,
  },
  pick(['gq-toc-001', 'gq-toc-003', 'gq-toc-007', 'gq-toc-012', 'gq-toc-018']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // CYK upper-triangular table cells for length n = n(n+1)/2
      const n = 3 + (k % 18);
      const cells = (n * (n + 1)) / 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In the CYK parsing algorithm (with a CNF grammar) for an input string of length n = ${n}, how many table entries dp[i][j] (1 ≤ i ≤ j ≤ ${n}) are computed?`,
        answer: cells,
        explanation: `Upper-triangular CYK table has n(n+1)/2 = ${n}×${n + 1}/2 = ${cells} cells.`,
      });
    }
    if (mode === 1) {
      // Pairwise closure of L1 and L2
      const pairs: [string, string, string, string, string[]][] = [
        ['CFL', 'Regular', 'Intersection (L₁ ∩ L₂)', 'Always CFL', ['Always Regular', 'Always DCFL', 'Not guaranteed CFL']],
        ['DCFL', 'Regular', 'Intersection (L₁ ∩ L₂)', 'Always DCFL', ['Always Regular', 'Only Non-deterministic CFL', 'Not guaranteed CFL']],
        ['CFL', 'CFL', 'Intersection (L₁ ∩ L₂)', 'Not closed (need not be CFL)', ['Always CFL', 'Always DCFL', 'Always Regular']],
        ['CFL', 'CFL', 'Union (L₁ ∪ L₂)', 'Always CFL', ['Always DCFL', 'Always Regular', 'Not closed']],
        ['DCFL', 'DCFL', 'Union (L₁ ∪ L₂)', 'Not closed (need not be DCFL)', ['Always DCFL', 'Always Regular', 'Undecidable']],
      ];
      const [c1, c2, op, ans, dist] = pairs[k % pairs.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Let L₁ be ${c1} and L₂ be ${c2}. Under ${op}, the resulting language is: (Check #${k + 1})`,
        correct: ans,
        distractors: dist,
        seed: i,
        explanation: `By standard closure theorems, ${c1} and ${c2} under ${op} gives: ${ans}.`,
      });
    }
    if (mode === 2) {
      const n = 4 + (k % 12);
      // Number of split points k (i <= k < j) summed over CYK table = n(n^2 - 1)/6
      const splits = (n * (n * n - 1)) / 6;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many midpoint splits (i ≤ m < j) does the CYK dynamic programming loop evaluate across all substrings of length ≥ 2 for a string of length n = ${n}?`,
        answer: splits,
        explanation: `Σ_{L=2}^n (n - L + 1)(L - 1) = n(n² - 1)/6 = ${splits}.`,
      });
    }
    if (mode === 3) {
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Which operations leave the class of Context-Free Languages (CFLs) CLOSED? (Select all that apply, Set #${k + 1})`,
        options: ['Union', 'Concatenation and Kleene Star', 'Intersection with a Regular Language', 'Complementation'],
        correctIndices: [0, 1, 2],
        explanation: `CFLs are closed under union, concatenation, Kleene star, reversal, homomorphism, and regular intersection — NOT under complement or general intersection.`,
      });
    }
    const timeChoices: [string, string, string[]][] = [
      ['CYK membership algorithm for CNF grammar on string length n', 'O(n^3)', ['O(n)', 'O(n^2)', 'O(2^n)']],
      ['General Earley parser worst-case time on arbitrary CFG', 'O(n^3)', ['O(n)', 'O(n log n)', 'O(2^n)']],
      ['Deterministic LL(1) / LR(1) parser time on valid input of length n', 'O(n)', ['O(n^2)', 'O(n^3)', 'O(n log n)']],
    ];
    const [alg, ans, dist] = timeChoices[k % timeChoices.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `What is the worst-case time complexity (w.r.t. string length n) of ${alg}? (Trial #${k + 1})`,
      correct: ans,
      distractors: dist,
      seed: i,
      explanation: `${alg} runs in ${ans} time.`,
    });
  }
);

// Topic 5: Turing Machines, Decidability & Rice’s Theorem
const tocTmDecidabilityTopic = buildSubTopic(
  {
    id: 'gate-toc-tm-decidability',
    slug: 'gate-toc-tm-decidability',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Turing Machines, Decidability & Rice’s Theorem',
    description:
      'TM configurations & halting, Recursive (decidable) vs Recursively Enumerable (RE), Rice’s Theorem, PCP & CFG undecidability.',
    syllabusTags: ['Turing Machines', 'Decidability', 'RE vs Recursive', 'Rice Theorem', 'PCP'],
    videos: TOC_VIDEOS,
  },
  pick(['gq-toc-005', 'gq-toc-008', 'gq-toc-011', 'gq-toc-017']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const items: [string, string, string[]][] = [
        ['Emptiness of DFA: Is L(M) = ∅?', 'Decidable', ['RE but not Decidable', 'Undecidable and not RE', 'NP-Complete']],
        ['Equivalence of two DFAs: Is L(M₁) = L(M₂)?', 'Decidable', ['Undecidable', 'RE but not Decidable', 'Co-RE only']],
        ['Emptiness of CFG: Is L(G) = ∅?', 'Decidable', ['Undecidable', 'RE but not Decidable', 'Co-RE only']],
        ['Equivalence of two CFGs: Is L(G₁) = L(G₂)?', 'Undecidable (Co-RE)', ['Decidable', 'In P', 'Regular']],
        ['Ambiguity of an arbitrary CFG G', 'Undecidable', ['Decidable in O(n^3)', 'In P', 'Decidable only for CNF']],
        ['Halting of TM M on input w: HALT_TM', 'Undecidable (RE, not co-RE)', ['Decidable', 'Neither RE nor co-RE', 'Co-RE only']],
        ['Emptiness of Turing Machine: Is L(M) = ∅?', 'Undecidable (Co-RE, not RE)', ['Decidable', 'RE and Decidable', 'In NP']],
        ['Post Correspondence Problem (PCP) over alphabet |Σ| ≥ 2', 'Undecidable (RE)', ['Decidable', 'In P', 'Regular']],
      ];
      const [prob, ans, dist] = items[k % items.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the decidability status of: "${prob}"? (Case #${k + 1})`,
        correct: ans,
        distractors: dist,
        seed: i,
        explanation: `"${prob}" is ${ans}.`,
      });
    }
    if (mode === 1) {
      // Binary increment TM scan moves on 111...1 (n ones): n moves right to blank + n carry moves left + 1 write = 2n+1 or n+1
      const n = 3 + (k % 12);
      const isAllOnes = k % 2 === 0;
      const flips = isAllOnes ? n + 1 : 1 + (k % 3);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: isAllOnes
          ? `A standard binary-increment Turing Machine scans right across "${'1'.repeat(n)}" (${n} ones) to the trailing blank, then scans left flipping 1s to 0s until placing a leading 1. How many total bit-writes occur?`
          : `A binary-increment Turing Machine adds 1 to the binary string "${'1'.repeat(n)}0" (ending in 0). How many bit-flips occur during the increment?`,
        answer: flips,
        explanation: isAllOnes
          ? `All ${n} ones flip to 0 and 1 blank becomes 1 => ${n + 1} bit-writes.`
          : `Since the LSB is 0, only that 0 flips to 1 => 1 bit-flip.`,
      });
    }
    if (mode === 2) {
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Which closure statements about Recursive (Decidable) and RE languages are TRUE? (Select all that apply, Set #${k + 1})`,
        options: [
          'If both L and its complement L\' are RE, then L is Decidable (Recursive)',
          'Recursive languages are closed under Complementation, Union, and Intersection',
          'RE languages are closed under Union and Intersection',
          'RE languages are closed under Complementation',
        ],
        correctIndices: [0, 1, 2],
        explanation: `L ∈ RE ∧ L' ∈ RE <=> L is Decidable. RE is NOT closed under complementation (e.g., HALT_TM).`,
      });
    }
    if (mode === 3) {
      const props: [string, boolean][] = [
        ['Does TM M accept at least 5 strings?', true],
        ['Is L(M) a Regular language?', true],
        ['Does TM M have fewer than 10 states?', false],
        ['Is L(M) empty (L(M) = ∅)?', true],
        ['Does TM M move its head left on the very first step on blank?', false],
      ];
      const [prop, isSemantic] = props[k % props.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Apply Rice’s Theorem to the problem: "${prop}" (Check #${k + 1})`,
        correct: isSemantic
          ? 'Undecidable (non-trivial semantic property of L(M))'
          : 'Decidable (syntactic property of TM encoding M, not of L(M))',
        distractors: [
          isSemantic
            ? 'Decidable (syntactic property of TM encoding M)'
            : 'Undecidable by Rice’s Theorem',
          'Always in P',
          'Neither syntactic nor decidable',
        ],
        seed: i,
        explanation: isSemantic
          ? `This asks about L(M) non-trivially, so Rice’s Theorem proves it is undecidable.`
          : `This inspects the TM transition table/encoding directly, so it is decidable.`,
      });
    }
    const tapeAlphabet = 3 + (k % 5);
    const states = 4 + (k % 6);
    const maxTransitions = states * tapeAlphabet;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `A deterministic single-tape Turing Machine has |Q| = ${states} non-halting states and |Γ| = ${tapeAlphabet} tape symbols. At most how many entries exist in its transition table δ?`,
      answer: maxTransitions,
      explanation: `δ: Q × Γ -> Q × Γ × {L, R} has |Q| × |Γ| = ${states} × ${tapeAlphabet} = ${maxTransitions} entries.`,
    });
  }
);

export const TOC_SUBTOPICS: GateSubTopic[] = [
  tocDfaNfaTopic,
  tocMyhillPumpingTopic,
  tocCfgPdaTopic,
  tocCflCyKTopic,
  tocTmDecidabilityTopic,
];
