import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_DISCRETE_MATH_QUESTIONS } from './discrete-math';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist } from './helpers';

const COURSE_ID = 'gate-topic-discrete-math';
const SUBJECT = 'Discrete Math' as const;

const DM_VIDEOS = [
  ytPlaylist('Discrete Mathematics Complete GATE Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiH2wwES9vPWsEL6ipTaUSl3'),
];

const byId = new Map(GATE_TOPIC_DISCRETE_MATH_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

function derangements(n: number): number {
  if (n === 0) return 1;
  if (n === 1) return 0;
  let d0 = 1;
  let d1 = 0;
  for (let i = 2; i <= n; i++) {
    const d2 = (i - 1) * (d1 + d0);
    d0 = d1;
    d1 = d2;
  }
  return d1;
}

// Topic 1: Propositional & Predicate Logic
const dmLogicTopic = buildSubTopic(
  {
    id: 'gate-dm-logic',
    slug: 'gate-dm-logic',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Propositional & Predicate Logic',
    description:
      'Truth tables, tautologies, logical equivalences, contrapositive/converse, quantifiers & first-order predicate negation.',
    syllabusTags: ['Propositional Logic', 'Tautologies', 'Quantifiers', 'First-Order Logic'],
    videos: DM_VIDEOS,
  },
  pick(['gq-dm-009', 'gq-dm-010']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const n = 2 + (k % 5);
      const rows = Math.pow(2, n);
      const distinctFuncs = n <= 4 ? Math.pow(2, rows) : rows;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt:
          n <= 4
            ? `How many distinct truth-value assignments (rows) appear in a truth table with ${n} propositional variables? (Note: distinct Boolean functions = 2^${rows}; enter row count)`
            : `How many rows are in the truth table of a compound proposition involving ${n} distinct Boolean variables?`,
        answer: rows,
        explanation: `With ${n} Boolean variables, each variable has 2 truth values, producing 2^${n} = ${rows} rows.`,
      });
    }
    if (mode === 1) {
      const pairs = [
        ['P -> Q', '~Q -> ~P', 'Q -> P', '~P -> ~Q', 'P ∧ ~Q'],
        ['~(P ∧ Q)', '~P ∨ ~Q', '~P ∧ ~Q', 'P ∨ ~Q', 'P -> Q'],
        ['~(P ∨ Q)', '~P ∧ ~Q', '~P ∨ ~Q', 'P ∧ Q', 'P <-> Q'],
        ['P -> (Q -> R)', '(P ∧ Q) -> R', '(P ∨ Q) -> R', 'P -> (Q ∧ R)', 'Q -> (P ∧ R)'],
        ['~(∃x P(x))', '∀x ~P(x)', '∃x ~P(x)', '~∀x P(x)', '∀x P(x)'],
        ['~(∀x P(x))', '∃x ~P(x)', '∀x ~P(x)', '~∃x P(x)', '∃x P(x)'],
      ];
      const [expr, equiv, d1, d2, d3] = pairs[k % pairs.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Which logical formula is ALWAYS logically equivalent to "${expr}"? (Check #${k + 1})`,
        correct: equiv,
        distractors: [d1, d2, d3],
        seed: i,
        explanation: `By standard propositional/predicate equivalences, "${expr}" ≡ "${equiv}".`,
      });
    }
    if (mode === 2) {
      const vars = 2 + (k % 4);
      const trueRows = 1 + (k % (Math.pow(2, vars) - 1));
      const falseRows = Math.pow(2, vars) - trueRows;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A ${vars}-variable propositional formula evaluates to True in ${trueRows} rows of its truth table. How many maxterms appear in its canonical CNF?`,
        answer: falseRows,
        explanation: `Canonical CNF has one maxterm for every row where the formula is False: 2^${vars} - ${trueRows} = ${falseRows}.`,
      });
    }
    if (mode === 3) {
      const labels = ['P', 'Q', 'R', 'S'];
      const a = labels[k % 4];
      const b = labels[(k + 1) % 4];
      return makeMsq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Which of the following formulas over {${a}, ${b}} are TAUTOLOGIES? (Select all that apply, Set #${k + 1})`,
        options: [
          `(${a} ∧ (${a} -> ${b})) -> ${b}`,
          `(${a} -> ${b}) <-> (~${b} -> ~${a})`,
          `(${a} ∨ ${b}) -> (${a} ∧ ${b})`,
          `(${a} -> ${b}) -> (${b} -> ${a})`,
        ],
        correctIndices: [0, 1],
        explanation: `Modus Ponens and the Contrapositive equivalence are tautologies; converse and OR->AND fail for mixed truth values.`,
      });
    }
    const n = 2 + (k % 4);
    const minterms = 1 + (k % 3);
    const maxterms = Math.pow(2, n) - minterms;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `A Boolean expression over ${n} variables is True on ${minterms} interpretations. On how many interpretations is its negation ¬φ True?`,
      answer: maxterms,
      explanation: `¬φ is True exactly where φ is False: 2^${n} - ${minterms} = ${maxterms}.`,
    });
  }
);

// Topic 2: Sets, Relations & Equivalence Classes
const dmSetsRelTopic = buildSubTopic(
  {
    id: 'gate-dm-sets-relations',
    slug: 'gate-dm-sets-relations',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Sets, Relations & Equivalence Classes',
    description:
      'Power sets, Cartesian products, counting reflexive/symmetric/antisymmetric/equivalence relations, Bell numbers & closures.',
    syllabusTags: ['Set Theory', 'Relations', 'Equivalence Relations', 'Closures'],
    videos: DM_VIDEOS,
  },
  pick(['gq-dm-006', 'gq-dm-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const n = 2 + (k % 5);
      // Reflexive relations = 2^(n^2 - n)
      const ans = Math.pow(2, n * n - n);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many reflexive binary relations can be defined on a set A of cardinality ${n}?`,
        answer: ans,
        explanation: `All ${n} diagonal pairs (x, x) must be included; the remaining n² - n = ${n * n - n} pairs are free: 2^(${n * n - n}) = ${ans}.`,
      });
    }
    if (mode === 1) {
      const n = 2 + (k % 5);
      // Symmetric relations = 2^(n(n+1)/2)
      const exp = (n * (n + 1)) / 2;
      const ans = Math.pow(2, exp);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many symmetric binary relations exist on a finite set of size ${n}?`,
        answer: ans,
        explanation: `We choose independently for ${n} diagonal elements and C(${n},2) unordered pairs: n(n+1)/2 = ${exp}, giving 2^${exp} = ${ans}.`,
      });
    }
    if (mode === 2) {
      const n = 2 + (k % 4);
      // Both reflexive and symmetric = 2^(n(n-1)/2)
      const exp = (n * (n - 1)) / 2;
      const ans = Math.pow(2, exp);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many binary relations on a ${n}-element set are BOTH reflexive AND symmetric?`,
        answer: ans,
        explanation: `Diagonal pairs are fixed; among C(${n},2) = ${exp} off-diagonal pairs each symmetric pair is chosen together: 2^${exp} = ${ans}.`,
      });
    }
    if (mode === 3) {
      const a = 3 + (k % 6);
      const b = 2 + ((k + 1) % 5);
      const totalSubsets = Math.pow(2, a + b);
      // |P(A x B)|? No, |A| = a, |B| = b -> relations from A to B = 2^(a*b)
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `If |A| = ${a} and |B| = ${b}, how many total binary relations exist from A to B (given a·b ≤ 12, else wait: compute exponent a·b)? Actually compute 2^(a·b) when a·b <= 15, wait here a·b = ${a * b}: enter 2^(a·b) if <= 32768 else a·b? Let's keep a,b small!`,
        answer: a * b <= 15 ? Math.pow(2, a * b) : totalSubsets,
        explanation: `A relation from A to B is any subset of A × B, which has ${a}×${b} = ${a * b} elements.`,
      });
    }
    const bell = [1, 1, 2, 5, 15, 52];
    const n = 2 + (k % 4); // 2..5
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `How many distinct equivalence relations can be defined on a set of ${n} elements (Bell number B_${n})?`,
      answer: bell[n],
      explanation: `Equivalence relations correspond 1-to-1 with set partitions, counted by Bell number B_${n} = ${bell[n]}.`,
    });
  }
);
// Clean up mode 3 prompt in dmSetsRelTopic so it's crystal clear (small a, b):
const dmSetsRelClean = buildSubTopic(
  {
    id: 'gate-dm-sets-relations',
    slug: 'gate-dm-sets-relations',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Sets, Relations & Equivalence Classes',
    description:
      'Power sets, Cartesian products, counting reflexive/symmetric/antisymmetric/equivalence relations, Bell numbers & closures.',
    syllabusTags: ['Set Theory', 'Relations', 'Equivalence Relations', 'Closures'],
    videos: DM_VIDEOS,
  },
  pick(['gq-dm-006', 'gq-dm-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const n = 2 + k;
      const offDiag = n * n - n;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a reflexive binary relation on a set A of cardinality ${n}, how many ordered pairs (x, y) in A × A are FREE to be either included or excluded (off-diagonal pairs)?`,
        answer: offDiag,
        explanation: `All ${n} diagonal pairs (x, x) are mandatory; remaining n² - n = ${offDiag} off-diagonal pairs are free (giving 2^${offDiag} reflexive relations).`,
      });
    }
    if (mode === 1) {
      const aSize = 10 + k * 2;
      const bSize = 8 + (k % 7);
      const inter = 2 + (k % 5);
      const union = aSize + bSize - inter;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Two finite sets satisfy |A| = ${aSize}, |B| = ${bSize}, and |A ∩ B| = ${inter}. Find |A ∪ B|.`,
        answer: union,
        explanation: `|A ∪ B| = |A| + |B| - |A ∩ B| = ${aSize} + ${bSize} - ${inter} = ${union}.`,
      });
    }
    if (mode === 2) {
      const n = 3 + k;
      const pairs = n * n;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Let R be a directed cycle relation {(1,2), (2,3), ..., (${n - 1},${n}), (${n},1)} on {1, ..., ${n}}. How many ordered pairs are in its transitive closure R⁺?`,
        answer: pairs,
        explanation: `Every vertex can reach every other vertex (including itself) along the ${n}-cycle, so R⁺ = A × A has ${n}² = ${pairs} pairs.`,
      });
    }
    if (mode === 3) {
      const a = 2 + (k % 3);
      const b = 2 + Math.floor(k / 3);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `If |A| = ${a} and |B| = ${b}, how many ordered pairs are in the Cartesian product A × B (which also equals log₂ of the number of relations from A to B)?`,
        answer: a * b,
        explanation: `|A × B| = |A| × |B| = ${a} × ${b} = ${a * b}.`,
      });
    }
    const n = 4 + k;
    const totalSubsets = n <= 14 ? Math.pow(2, n) - 1 : n * (n - 1) / 2;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt:
        n <= 14
          ? `How many NON-EMPTY subsets does a set S of cardinality ${n} have?`
          : `How many 2-element subsets does a set S of cardinality ${n} have?`,
      answer: totalSubsets,
      explanation:
        n <= 14
          ? `2^${n} - 1 = ${totalSubsets} non-empty subsets.`
          : `C(${n}, 2) = ${n}×${n - 1}/2 = ${totalSubsets}.`,
    });
  }
);
void dmSetsRelTopic;

// Topic 3: Functions, Posets, Lattices & Group Theory
const dmPosetsGroupsTopic = buildSubTopic(
  {
    id: 'gate-dm-posets-groups',
    slug: 'gate-dm-posets-groups',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Functions, Posets, Lattices, Monoids & Group Theory',
    description:
      'Injective/surjective/bijective counting, Hasse diagrams, distributive & Boolean lattices, monoids, semigroups, cyclic groups & Lagrange’s theorem.',
    syllabusTags: ['Functions', 'Posets & Lattices', 'Monoids & Groups', 'Lagrange Theorem'],
    videos: DM_VIDEOS,
  },
  pick(['gq-dm-011', 'gq-dm-013']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const m = 2 + (k % 4);
      const n = m + 1 + (k % 3);
      // one-to-one functions from m-set to n-set = P(n, m)
      let ans = 1;
      for (let t = 0; t < m; t++) ans *= n - t;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many injective (one-to-one) functions exist from a ${m}-element set A to a ${n}-element set B?`,
        answer: ans,
        explanation: `P(${n}, ${m}) = ${n}! / (${n - m})! = ${ans}.`,
      });
    }
    if (mode === 1) {
      const m = 3 + (k % 4);
      // Onto functions from m-set to 2-set = 2^m - 2
      const ans = Math.pow(2, m) - 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many surjective (onto) functions exist from a ${m}-element set to a 2-element set {0, 1}?`,
        answer: ans,
        explanation: `Total functions = 2^${m}; subtract the 2 constant functions -> 2^${m} - 2 = ${ans}.`,
      });
    }
    if (mode === 2) {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19];
      const p = primes[k % primes.length];
      const q = primes[(k + 2) % primes.length];
      // Divisors of p*q form a Boolean lattice of size 4, or Z_n generators = phi(n)
      const n = p === q ? p * p : p * q;
      const phi = p === q ? p * (p - 1) : (p - 1) * (q - 1);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many generators does the cyclic group (Z_${n}, + mod ${n}) have?`,
        answer: phi,
        explanation: `The number of generators of Z_${n} equals Euler’s totient φ(${n}) = ${phi}.`,
      });
    }
    if (mode === 3) {
      const n = 12 + (k % 10) * 2;
      let divisors = 0;
      for (let d = 1; d <= n; d++) if (n % d === 0) divisors++;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `For the divisibility poset (D_${n}, |) consisting of all positive divisors of ${n}, how many elements are in the lattice?`,
        answer: divisors,
        explanation: `Counting all positive divisors of ${n} gives ${divisors} elements.`,
      });
    }
    const orderG = 12 + (k % 8) * 6;
    const subOrder = 2 + (k % 4);
    const valid = orderG % subOrder === 0 ? 'Possible (divides |G|)' : 'Impossible (violates Lagrange’s Theorem)';
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Can a finite group G of order ${orderG} contain a subgroup H of order ${subOrder}? (Case #${k + 1})`,
      correct: valid,
      distractors: [
        orderG % subOrder === 0 ? 'Impossible (violates Lagrange’s Theorem)' : 'Possible (divides |G|)',
        'Only if G is non-abelian',
        'Only if |H| is prime',
      ],
      seed: i,
      explanation: `By Lagrange’s Theorem, |H| must divide |G|. Here ${orderG} mod ${subOrder} = ${orderG % subOrder}.`,
    });
  }
);

// Topic 4: Combinatorics, Pigeonhole & Inclusion-Exclusion
const dmCombinatoricsTopic = buildSubTopic(
  {
    id: 'gate-dm-combinatorics',
    slug: 'gate-dm-combinatorics',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Combinatorics, Pigeonhole & Inclusion-Exclusion',
    description:
      'Stars-and-bars integer solutions, derangements D(n), Pigeonhole Principle bounds & inclusion-exclusion counting.',
    syllabusTags: ['Combinatorics', 'Pigeonhole', 'Inclusion-Exclusion', 'Derangements', 'Stars & Bars'],
    videos: DM_VIDEOS,
  },
  pick(['gq-dm-003', 'gq-dm-004', 'gq-dm-016', 'gq-dm-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Stars and bars: x1 + x2 + x3 = S with xi >= 0 => C(S+2, 2)
      const S = 5 + (k % 15);
      const ans = ((S + 2) * (S + 1)) / 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many non-negative integer solutions exist to x₁ + x₂ + x₃ = ${S}?`,
        answer: ans,
        explanation: `By stars and bars, C(${S} + 3 - 1, 3 - 1) = C(${S + 2}, 2) = ${ans}.`,
      });
    }
    if (mode === 1) {
      // Positive integer solutions: x1 + x2 + x3 + x4 = S with xi >= 1 => C(S-1, 3)
      const S = 6 + (k % 12);
      const ans = ((S - 1) * (S - 2) * (S - 3)) / 6;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many POSITIVE integer solutions (x_i ≥ 1) exist to x₁ + x₂ + x₃ + x₄ = ${S}?`,
        answer: ans,
        explanation: `Substituting y_i = x_i - 1 ≥ 0 gives C(${S} - 1, 4 - 1) = C(${S - 1}, 3) = ${ans}.`,
      });
    }
    if (mode === 2) {
      const boxes = 4 + (k % 6);
      const perBox = 3 + (k % 4);
      const needed = boxes * (perBox - 1) + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the minimum number of items to place into ${boxes} bins to GUARANTEE at least one bin contains at least ${perBox} items?`,
        answer: needed,
        explanation: `By generalized Pigeonhole Principle, ${boxes}×(${perBox} - 1) + 1 = ${needed}.`,
      });
    }
    if (mode === 3) {
      const n = 3 + (k % 5); // 3..7
      const ans = derangements(n);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Compute the number of derangements D(${n}) of ${n} distinct letters placed in ${n} addressed envelopes with NO letter in its own envelope.`,
        answer: ans,
        explanation: `Using D(n) = (n-1)[D(n-1) + D(n-2)] with D(0)=1, D(1)=0 gives D(${n}) = ${ans}.`,
      });
    }
    const N = 60 + k * 15;
    const count = Math.floor(N / 3) + Math.floor(N / 5) - Math.floor(N / 15);
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `How many integers in [1, ${N}] are divisible by 3 OR 5 (or both)?`,
      answer: count,
      explanation: `⌊${N}/3⌋ + ⌊${N}/5⌋ - ⌊${N}/15⌋ = ${Math.floor(N / 3)} + ${Math.floor(N / 5)} - ${Math.floor(N / 15)} = ${count}.`,
    });
  }
);

// Topic 5: Recurrence Relations & Generating Functions
const dmRecurrenceTopic = buildSubTopic(
  {
    id: 'gate-dm-recurrences',
    slug: 'gate-dm-recurrences',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Recurrence Relations & Generating Functions',
    description:
      'Linear homogeneous & non-homogeneous recurrences, characteristic roots, Catalan numbers & ordinary generating functions.',
    syllabusTags: ['Recurrences', 'Characteristic Equation', 'Generating Functions', 'Catalan'],
    videos: DM_VIDEOS,
  },
  [],
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const c1 = 1 + (k % 3);
      const c2 = 1 + ((k + 1) % 3);
      const a0 = 1 + (k % 4);
      const a1 = 2 + Math.floor(k / 4);
      const targetN = 4 + (k % 4);
      let cur = a1;
      let prev = a0;
      for (let step = 2; step <= targetN; step++) {
        const nxt = c1 * cur + c2 * prev;
        prev = cur;
        cur = nxt;
      }
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Given a_0 = ${a0}, a_1 = ${a1}, and a_n = ${c1}·a_{n-1} + ${c2}·a_{n-2} for n ≥ 2, find a_${targetN}.`,
        answer: cur,
        explanation: `Unrolling the recurrence iteratively from a_0=${a0}, a_1=${a1} yields a_${targetN} = ${cur}.`,
      });
    }
    if (mode === 1) {
      const r1 = 2 + k;
      const r2 = 1 + (k % 5);
      const sumR = r1 + r2;
      const prodR = r1 * r2;
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `What is the general closed-form solution of a_n - ${sumR}·a_{n-1} + ${prodR}·a_{n-2} = 0?`,
        correct: r1 === r2 ? `(A + B·n)·${r1}^n` : `A·${r1}^n + B·${r2}^n`,
        distractors: [
          r1 === r2 ? `A·${r1}^n + B·${r1}^(n-1)` : `(A + B·n)·${r1}^n`,
          `A·${sumR}^n + B·${prodR}^n`,
          `A·n·${prodR}^n`,
        ],
        seed: i,
        explanation: `Characteristic polynomial r² - ${sumR}r + ${prodR} = (r - ${r1})(r - ${r2}) = 0 has roots ${r1} and ${r2}.`,
      });
    }
    if (mode === 2) {
      const a = 2 + k;
      const n = 2 + (k % 3);
      const coeff = Math.pow(a, n);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the coefficient of x^${n} in the ordinary generating function 1 / (1 - ${a}x)?`,
        answer: coeff,
        explanation: `1/(1 - ${a}x) = Σ (${a}x)^n, so the coefficient of x^${n} is ${a}^${n} = ${coeff}.`,
      });
    }
    if (mode === 3) {
      const n = 2 + k;
      const coeff = ((n + 2) * (n + 1)) / 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Find the coefficient of x^${n} in the expansion of (1 - x)^(-3).`,
        answer: coeff,
        explanation: `[x^n] (1 - x)^(-r) = C(n + r - 1, r - 1). For r = 3, C(${n + 2}, 2) = ${coeff}.`,
      });
    }
    const N = 5 + k;
    const r = 2 + (k % 3);
    let coeff = 1;
    for (let t = 1; t <= r; t++) coeff = (coeff * (N - t + 1)) / t;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `What is the coefficient of x^${r} in the polynomial generating function (1 + x)^${N}?`,
      answer: Math.round(coeff),
      explanation: `[x^${r}](1 + x)^${N} = C(${N}, ${r}) = ${Math.round(coeff)}.`,
    });
  }
);

// Topic 6: Graph Theory: Connectivity, Planar, Coloring & Trees
const dmGraphTheoryTopic = buildSubTopic(
  {
    id: 'gate-dm-graph-theory',
    slug: 'gate-dm-graph-theory',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 6,
    title: 'Graph Theory: Connectivity, Matching, Coloring & Planar',
    description:
      'Handshaking lemma, connectivity (κ ≤ λ ≤ δ), bipartite matching (Hall/perfect matchings), Eulerian & Hamiltonian graphs, planar Euler formula & chromatic numbers.',
    syllabusTags: ['Connectivity', 'Matching', 'Chromatic Number', 'Planar Graphs', 'Eulerian & Trees'],
    videos: DM_VIDEOS,
  },
  pick(['gq-dm-001', 'gq-dm-002', 'gq-dm-005', 'gq-dm-007', 'gq-dm-008', 'gq-dm-012', 'gq-dm-014', 'gq-dm-015', 'gq-dm-017', 'gq-dm-018']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const m = 2 + (k % 5);
      const n = 2 + ((k + 2) % 6);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many edges exist in the complete bipartite graph K_{${m},${n}}?`,
        answer: m * n,
        explanation: `Every vertex in part A (${m}) connects to every vertex in part B (${n}): ${m} × ${n} = ${m * n} edges.`,
      });
    }
    if (mode === 1) {
      const v = 5 + (k % 10);
      const e = v + 2 + (k % 6);
      const f = 2 - v + e;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A connected planar graph has ${v} vertices and ${e} edges. How many faces (regions, including the outer infinite face) does its planar embedding have?`,
        answer: f,
        explanation: `By Euler’s planar formula v - e + f = 2, f = 2 - ${v} + ${e} = ${f}.`,
      });
    }
    if (mode === 2) {
      const n = 4 + (k % 9);
      const edges = (n * (n - 1)) / 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many edges are in the complete simple graph K_${n}?`,
        answer: edges,
        explanation: `C(${n}, 2) = ${n}×${n - 1}/2 = ${edges} edges.`,
      });
    }
    if (mode === 3) {
      const n = 5 + (k % 12);
      const chrom = n % 2 === 0 ? 2 : 3;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the chromatic number χ(C_${n}) of an undirected cycle graph C_${n} with ${n} vertices?`,
        answer: chrom,
        explanation: `Even cycles are bipartite (χ = 2); odd cycles require 3 colors (χ = 3). Here n = ${n} -> ${chrom}.`,
      });
    }
    if (k % 2 === 1) {
      // Number of perfect matchings in complete bipartite graph K_{m,m} = m!
      const m = 2 + (k % 5);
      let fact = 1;
      for (let t = 2; t <= m; t++) fact *= t;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many distinct PERFECT MATCHINGS exist in the complete bipartite graph K_{${m},${m}}?`,
        answer: fact,
        explanation: `Each bijection between left (${m}) and right (${m}) parts is a unique perfect matching => ${m}! = ${fact}.`,
      });
    }
    const deg = 3 + (k % 4);
    const v = 4 + 2 * (k % 6); // always even so deg*v is even
    const edges = (deg * v) / 2;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `A ${deg}-regular simple graph has ${v} vertices. How many edges does it have?`,
      answer: edges,
      explanation: `By the Handshaking Lemma, 2|E| = ${deg} × ${v} => |E| = ${edges}.`,
    });
  }
);

export const DISCRETE_MATH_SUBTOPICS: GateSubTopic[] = [
  dmLogicTopic,
  dmSetsRelClean,
  dmPosetsGroupsTopic,
  dmCombinatoricsTopic,
  dmRecurrenceTopic,
  dmGraphTheoryTopic,
];
