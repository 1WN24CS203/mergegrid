import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_DIGITAL_LOGIC_QUESTIONS } from './digital-logic';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist, ytVideo } from './helpers';

const COURSE_ID = 'gate-topic-digital-logic';
const SUBJECT = 'Digital Logic' as const;

const DL_VIDEOS = [
  ytPlaylist('Digital Electronics Complete Course (Neso Academy)', 'Neso Academy', 'PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm'),
  ytVideo('Digital Electronics Introduction (Neso Academy)', 'Neso Academy', 'M0mx8S05v60'),
];

const byId = new Map(GATE_TOPIC_DIGITAL_LOGIC_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

function popcount(n: number): number {
  let c = 0;
  let x = n;
  while (x > 0) {
    c += x & 1;
    x >>= 1;
  }
  return c;
}

// Topic 1: Number Systems, Complements & Error Codes
const dlNumberSystemsTopic = buildSubTopic(
  {
    id: 'gate-dl-number-systems',
    slug: 'gate-dl-number-systems',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Number Systems, Fixed & Floating Point & Error Codes',
    description:
      'Base conversions, 1s/2s complement signed range & overflow, fixed-point & IEEE-754 floating-point arithmetic, Gray code, Hamming distance & parity.',
    syllabusTags: ['Base Conversion', '2s Complement', 'Fixed & Floating-Point', 'IEEE-754', 'Gray & Hamming Code'],
    videos: DL_VIDEOS,
  },
  pick(['gq-dl-005', 'gq-dl-006', 'gq-dl-007', 'gq-dl-008', 'gq-dl-012', 'gq-dl-013', 'gq-dl-014', 'gq-dl-015', 'gq-dl-018', 'gq-dl-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const n = 5 + k * 3;
      const gray = n ^ (n >> 1);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Convert unsigned decimal integer ${n} into its standard Binary Reflected Gray Code decimal equivalent.`,
        answer: gray,
        explanation: `Gray(n) = n XOR (n >> 1) = ${n} XOR ${n >> 1} = ${gray}.`,
      });
    }
    if (mode === 1) {
      const a = 11 + k * 5;
      const b = 4 + k * 3;
      const dist = popcount(a ^ b);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the Hamming distance between the binary representations of decimal ${a} and ${b}?`,
        answer: dist,
        explanation: `${a} XOR ${b} = ${a ^ b} (binary ${(a ^ b).toString(2)}), which has ${dist} one-bits.`,
      });
    }
    if (mode === 2) {
      const bits = 6 + (k % 5); // 6..10
      const neg = -(1 + (k % 15));
      const unsigned = (1 << bits) + neg;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a ${bits}-bit 2's complement signed representation, what unsigned integer has the exact same bit pattern as signed value ${neg}?`,
        answer: unsigned,
        explanation: `Unsigned value = 2^${bits} + (${neg}) = ${1 << bits} - ${-neg} = ${unsigned}.`,
      });
    }
    if (mode === 3) {
      const n = 23 + k * 7;
      const ones = popcount(n);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many 1s appear in the unsigned binary representation of decimal ${n}?`,
        answer: ones,
        explanation: `${n} in binary is ${(n).toString(2)}, containing ${ones} set bits.`,
      });
    }
    const base = 6 + (k % 7); // 6..12
    const d1 = 1 + (k % (base - 1));
    const d0 = k % base;
    const dec = d1 * base + d0;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Convert the base-${base} number (${d1}${d0})_${base} into decimal (base 10).`,
      answer: dec,
      explanation: `(${d1}${d0})_${base} = ${d1}×${base} + ${d0} = ${dec}.`,
    });
  }
);

// Topic 2: Boolean Algebra & Logic Gates
const dlBooleanTopic = buildSubTopic(
  {
    id: 'gate-dl-boolean-gates',
    slug: 'gate-dl-boolean-gates',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Boolean Algebra & Logic Gates',
    description:
      'Boolean laws, De Morgan’s theorem, universal NAND/NOR implementations, self-dual functions & canonical SOP/POS forms.',
    syllabusTags: ['Boolean Algebra', 'Universal Gates', 'Self-Dual', 'SOP / POS'],
    videos: DL_VIDEOS,
  },
  pick(['gq-dl-001', 'gq-dl-002', 'gq-dl-009', 'gq-dl-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const n = 2 + (k % 3); // 2, 3, 4
      const rows = 1 << n;
      const mins = 1 + (k % (rows - 1));
      const maxs = rows - mins;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A ${n}-variable Boolean function f has ${mins} minterms in its canonical SOP form (Case #${k + 1}). How many maxterms does f have in canonical POS form?`,
        answer: maxs,
        explanation: `Total input combinations = 2^${n} = ${rows}. Maxterms = ${rows} - ${mins} = ${maxs}.`,
      });
    }
    if (mode === 1) {
      const n = 2 + (k % 3); // 2, 3, 4
      // Self-dual Boolean functions of n variables = 2^(2^(n-1))
      const exp = 1 << (n - 1);
      const ans = Math.pow(2, exp);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many self-dual Boolean functions exist on ${n} Boolean variables? (Variant #${k + 1})`,
        answer: ans,
        explanation: `For n variables, self-dual functions pair complementary rows -> 2^(2^(n-1)) = 2^${exp} = ${ans}.`,
      });
    }
    if (mode === 2) {
      const gates: [string, string, string[]][] = [
        ['2-input NOT', '1', ['2', '3', '4']],
        ['2-input AND', '2', ['1', '3', '4']],
        ['2-input OR', '3', ['1', '2', '4']],
        ['2-input XOR', '4', ['2', '3', '5']],
        ['2-input XNOR', '5', ['2', '3', '4']],
      ];
      const [gName, ans, dist] = gates[k % gates.length];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the MINIMUM number of 2-input NAND gates needed to realize a ${gName} gate? (Check #${k + 1})`,
        correct: ans,
        distractors: dist as string[],
        seed: i,
        explanation: `Minimal 2-input NAND realization of ${gName} requires ${ans} gate(s).`,
      });
    }
    if (mode === 3) {
      const x = k % 2;
      const y = (k >> 1) % 2;
      const z = (k >> 2) % 2;
      const f = (x ^ y ^ z);
      const val = (x === 0 && y === 0 && z === 0) ? 0 : f;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate the 3-input odd-parity (X ⊕ Y ⊕ Z) function when (X, Y, Z) = (${x}, ${y}, ${z}) [Trial #${k + 1}].`,
        answer: val,
        explanation: `${x} ⊕ ${y} ⊕ ${z} = ${val}.`,
      });
    }
    const n = 2 + (k % 2); // 2 or 3
    // Number of neutral (balanced) functions of n variables = C(2^n, 2^(n-1))
    const total = 1 << n;
    const half = total / 2;
    let c = 1;
    for (let t = 1; t <= half; t++) c = (c * (total - t + 1)) / t;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `How many ${n}-variable Boolean functions have an EQUAL number of 1s and 0s (${half} minterms) in their truth table? (Instance #${k + 1})`,
      answer: Math.round(c),
      explanation: `Choose ${half} minterms out of ${total} rows: C(${total}, ${half}) = ${Math.round(c)}.`,
    });
  }
);

// Topic 3: K-Maps & Minimization of Boolean Functions
const dlKmapTopic = buildSubTopic(
  {
    id: 'gate-dl-kmaps',
    slug: 'gate-dl-kmaps',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'K-Maps & Minimization of Boolean Functions',
    description:
      'Karnaugh map grouping, prime implicants, essential prime implicants (EPIs), don’t-care conditions & minimal SOP/POS.',
    syllabusTags: ['K-Maps', 'Prime Implicants', 'Essential PI', 'Don’t Cares', 'Minimization'],
    videos: DL_VIDEOS,
  },
  [],
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const vars = 3 + (k % 3); // 3, 4, 5
      const groupPow = 1 + (k % 3); // 2^1, 2^2, 2^3
      const lits = vars - groupPow;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a ${vars}-variable Karnaugh map, a prime implicant group covers ${1 << groupPow} adjacent 1-cells (Instance #${k + 1}). How many literals remain in the corresponding product term?`,
        answer: lits,
        explanation: `Covering 2^${groupPow} cells in a ${vars}-variable K-map eliminates ${groupPow} variables, leaving ${vars} - ${groupPow} = ${lits} literals.`,
      });
    }
    if (mode === 1) {
      const a = k % 4;
      const b = (a + 1) % 4;
      // 3-var K-map with minterms m(2a), m(2a+1) => 1 pair covering 2 cells => 1 EPI with 2 literals
      const m1 = 2 * a;
      const m2 = 2 * a + 1;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Consider 3-variable Boolean function f(A, B, C) = Σm(${m1}, ${m2}) (Variant #${k + 1}). How many literals are in its minimal SOP expression?`,
        answer: 2,
        explanation: `Minterms ${m1} and ${m2} differ only in LSB C, so they merge into a single 2-cell implicant with 2 literals.`,
      });
    }
    if (mode === 2) {
      // 4-var K-map opposite corners or full row
      const row = k % 4;
      const base = row * 4;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `For 4-variable function f(A, B, C, D) = Σm(${base}, ${base + 1}, ${base + 2}, ${base + 3}) [Case #${k + 1}], how many literals are in its minimized expression?`,
        answer: 2,
        explanation: `All 4 combinations of (C, D) appear with fixed (A, B), collapsing to a single quad of 2 literals.`,
      });
    }
    if (mode === 3) {
      // Disjoint minterms that cannot be grouped: e.g. in 3-var checkerboard m(0,3,5,6) has 4 isolated 1s => 4 EPIs
      const setA = k % 2 === 0 ? [0, 3, 5, 6] : [1, 2, 4, 7];
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `How many Essential Prime Implicants (EPIs) exist in the 3-variable function f(A, B, C) = Σm(${setA.join(', ')}) [Check #${k + 1}]?`,
        answer: 4,
        explanation: `The minterms {${setA.join(', ')}} form a parity checkerboard with no adjacent pairs, yielding 4 isolated 1-cell EPIs.`,
      });
    }
    const n = 3 + (k % 2);
    const maxCells = 1 << n;
    const dontCares = 2 + (k % 4);
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `In a ${n}-variable K-map (${maxCells} cells) with ${dontCares} don’t-care terms (d), how should don’t-cares be treated during SOP minimization? (Variant #${k + 1})`,
      correct: 'Include d-cells only if they help form larger power-of-2 groups covering 1-cells',
      distractors: [
        'Every d-cell must be covered by at least one prime implicant',
        'Treat all d-cells as 0s to reduce gate count',
        'Treat all d-cells as 1s regardless of adjacency',
      ],
      seed: i,
      explanation: `Don’t-care cells are optional: include them only when they enlarge an implicant that covers mandatory 1-cells.`,
    });
  }
);

// Topic 4: Combinational Circuits (MUX, Decoder, Adders)
const dlCombinationalTopic = buildSubTopic(
  {
    id: 'gate-dl-combinational',
    slug: 'gate-dl-combinational',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Combinational Circuits (MUX, Decoder, Adders)',
    description:
      'Multiplexer trees & function realization, decoders/demultiplexers, half/full adders, Carry-Look-Ahead adders & comparators.',
    syllabusTags: ['Multiplexers', 'Decoders', 'Full Adder', 'CLA Adder', 'Comparators'],
    videos: DL_VIDEOS,
  },
  pick(['gq-dl-003', 'gq-dl-011', 'gq-dl-016']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const sel = 2 + (k % 5); // 2..6
      const inputs = 1 << sel;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many select lines are required by a ${inputs}:1 Multiplexer? (Variant #${k + 1})`,
        answer: sel,
        explanation: `An N:1 MUX needs log_2(N) = log_2(${inputs}) = ${sel} select lines.`,
      });
    }
    if (mode === 1) {
      // Implementing N:1 MUX using 2:1 MUXes = N - 1
      const pow = 2 + (k % 5); // 4, 8, 16, 32, 64
      const N = 1 << pow;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the minimum number of 2:1 multiplexers required to implement a ${N}:1 multiplexer? (Set #${k + 1})`,
        answer: N - 1,
        explanation: `A binary MUX tree with ${N} leaves has ${N} - 1 = ${N - 1} internal 2:1 MUX nodes.`,
      });
    }
    if (mode === 2) {
      // Implementing 2^(2m):1 MUX using 4:1 MUXes = (4^m - 1) / 3
      const levels = 2 + (k % 3); // 2 -> 16:1 (5), 3 -> 64:1 (21), 4 -> 256:1 (85)
      const N = Math.pow(4, levels);
      const ans = (N - 1) / 3;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `What is the minimum number of 4:1 multiplexers needed to build a ${N}:1 multiplexer (without extra logic)? (Trial #${k + 1})`,
        answer: ans,
        explanation: `Using a 4-ary tree, total 4:1 MUXes = (${N} - 1) / (4 - 1) = ${ans}.`,
      });
    }
    if (mode === 3) {
      // n-bit Ripple Carry Adder propagation delay = n * t_carry
      const bits = 4 + (k % 6) * 4; // 4, 8, 12, 16, 20, 24
      const tc = 2 + (k % 5);
      const total = bits * tc;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a ${bits}-bit Ripple Carry Adder, each Full Adder takes ${tc} ns to produce Cout from Cin (and sum delay ≤ ${tc} ns). What is the worst-case addition delay in ns?`,
        answer: total,
        explanation: `Worst-case carry ripples across all ${bits} stages: ${bits} × ${tc} = ${total} ns.`,
      });
    }
    const n = 2 + (k % 4); // 2..5
    const outputs = 1 << n;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `How many output lines does a ${n}-to-${outputs} line binary decoder have (including active outputs)? (Case #${k + 1})`,
      answer: outputs,
      explanation: `An n-input binary decoder has 2^n = 2^${n} = ${outputs} output lines.`,
    });
  }
);

// Topic 5: Sequential Circuits (Flip-Flops, Counters & Registers)
const dlSequentialTopic = buildSubTopic(
  {
    id: 'gate-dl-sequential',
    slug: 'gate-dl-sequential',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Sequential Circuits (Flip-Flops, Counters & Registers)',
    description:
      'SR, JK, D & T flip-flops, excitation tables, ripple & synchronous MOD-N counters, shift registers & max clock frequency.',
    syllabusTags: ['Flip-Flops', 'MOD-N Counters', 'Shift Registers', 'Clock Frequency', 'FSM'],
    videos: DL_VIDEOS,
  },
  pick(['gq-dl-010', 'gq-dl-017']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const mod = 3 + k * 2;
      const ffs = Math.ceil(Math.log2(mod));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the MINIMUM number of flip-flops required to design a MOD-${mod} binary counter?`,
        answer: ffs,
        explanation: `We need 2^n ≥ ${mod}, so n = ⌈log_2(${mod})⌉ = ${ffs} flip-flops.`,
      });
    }
    if (mode === 1) {
      // Johnson counter with n flip-flops has 2n states; Ring counter has n states
      const n = 3 + (k % 8);
      const isJohnson = k % 2 === 0;
      const states = isJohnson ? 2 * n : n;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many distinct valid states exist in an ${n}-bit ${isJohnson ? 'Johnson (twisted ring)' : 'standard Ring'} counter? (Variant #${k + 1})`,
        answer: states,
        explanation: `${isJohnson ? `An n-bit Johnson counter cycles through 2n = ${2 * n} states.` : `An n-bit Ring counter cycles through n = ${n} states.`}`,
      });
    }
    if (mode === 2) {
      // Frequency division: MOD-N counter with input f_in gives f_out = f_in / N
      const mod = 4 + (k % 6) * 2;
      const fin = mod * (5 + (k % 8)); // MHz
      const fout = fin / mod;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A clock signal of ${fin} MHz is applied to a MOD-${mod} counter. What is the output frequency (in MHz) at the MSB?`,
        answer: fout,
        explanation: `A MOD-${mod} counter divides the input clock frequency by ${mod}: ${fin} / ${mod} = ${fout} MHz.`,
      });
    }
    if (mode === 3) {
      // Max clock frequency of synchronous circuit: T_min = t_cq + t_comb + t_setup
      const tcq = 2 + (k % 4);
      const tcomb = 5 + (k % 7);
      const tsetup = 1 + (k % 3);
      const tMin = tcq + tcomb + tsetup;
      const fMaxMhz = Number((1000 / tMin).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A synchronous sequential circuit has flip-flop t_cq = ${tcq} ns, combinational logic delay t_comb = ${tcomb} ns, and setup time t_setup = ${tsetup} ns (zero skew). Find max clock frequency in MHz (rounded to 2 decimals).`,
        answer: fMaxMhz,
        tolerance: 0.1,
        explanation: `T_min = ${tcq} + ${tcomb} + ${tsetup} = ${tMin} ns. f_max = 1000 / ${tMin} ≈ ${fMaxMhz} MHz.`,
      });
    }
    const ffs: [string, string, string[]][] = [
      ['JK with J=1, K=1', 'Toggle (Q_next = Q\')', ['Reset (0)', 'Set (1)', 'Hold (Q)']],
      ['JK with J=0, K=0', 'Hold (Q_next = Q)', ['Toggle (Q\')', 'Reset (0)', 'Set (1)']],
      ['D flip-flop with D=1', 'Set (Q_next = 1)', ['Hold (Q)', 'Toggle (Q\')', 'Invalid']],
      ['T flip-flop with T=1', 'Toggle (Q_next = Q\')', ['Hold (Q)', 'Reset (0)', 'Set (1)']],
    ];
    const [inp, ans, dist] = ffs[k % ffs.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `On an active clock edge, what next-state behavior occurs for a ${inp} flip-flop? (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `Characteristic table of ${inp} produces ${ans}.`,
    });
  }
);

export const DIGITAL_LOGIC_SUBTOPICS: GateSubTopic[] = [
  dlNumberSystemsTopic,
  dlBooleanTopic,
  dlKmapTopic,
  dlCombinationalTopic,
  dlSequentialTopic,
];
