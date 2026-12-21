import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_GA_QUESTIONS } from './ga';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist } from './helpers';

const COURSE_ID = 'gate-topic-ga';
const SUBJECT = 'General Aptitude' as const;

const GA_VIDEOS = [
  ytPlaylist('GATE General Aptitude Complete Playlist (PrepFusion)', 'PrepFusion', 'PLgF7lRh8Xb_WWuQ39i48DruAyzb_voYYD'),
];

function gcd(a: number, b: number): number {
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return Math.abs(a);
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

function modPow(base: number, exp: number, mod: number): number {
  let res = 1 % mod;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0) {
    if (e & 1) res = (res * b) % mod;
    b = (b * b) % mod;
    e >>= 1;
  }
  return res;
}

function fact(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let num = 1;
  let den = 1;
  for (let i = 1; i <= Math.min(r, n - r); i++) {
    num *= n - i + 1;
    den *= i;
  }
  return Math.round(num / den);
}

const byId = new Map(GATE_TOPIC_GA_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// ---------------------------------------------------------------------------
// Topic 1: Number System, Divisibility & Modular Arithmetic
// ---------------------------------------------------------------------------
const gaNumbersTopic = buildSubTopic(
  {
    id: 'gate-ga-numbers',
    slug: 'gate-ga-numbers',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Number System, Powers, Logarithms & Modular Arithmetic',
    description:
      'Remainders, Fermat/Euler modular powers, exponents & logarithms, unit digits, Legendre trailing zeros, divisibility & progressions.',
    syllabusTags: ['Modular Arithmetic', 'Exponents & Logarithms', 'Unit Digit', 'Trailing Zeros', 'Divisibility', 'AP / GP'],
    videos: GA_VIDEOS,
  },
  pick(['gq-ga-014', 'gq-ga-017', 'gq-ga-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const bases = [2, 3, 5, 7, 11, 13, 6, 9];
      const mods = [7, 9, 11, 13, 17, 19, 23];
      const base = bases[k % bases.length] + Math.floor(k / bases.length) * 2;
      const mod = mods[(k + 2) % mods.length];
      const exp = 15 + k * 7;
      const ans = modPow(base, exp, mod);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the remainder when ${base}^${exp} is divided by ${mod}?`,
        answer: ans,
        explanation: `Using modular exponentiation (binary squaring mod ${mod}), ${base}^${exp} ≡ ${ans} (mod ${mod}).`,
      });
    }
    if (mode === 1) {
      const base = 12 + k * 3 + (k % 4);
      const exp = 23 + k * 9;
      const ans = modPow(base, exp, 10);
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Find the units (last) digit of ${base}^${exp} in base 10.`,
        correct: String(ans),
        distractors: [String((ans + 2) % 10), String((ans + 5) % 10), String((ans + 7) % 10)],
        seed: i,
        explanation: `Only the units digit ${base % 10} affects the last digit. Its power cycle mod 10 at exponent ${exp} yields ${ans}.`,
      });
    }
    if (mode === 2) {
      const pairs: [number, number][] = [[2, 3], [2, 5], [3, 5], [3, 7], [4, 6], [5, 7]];
      const [a, b] = pairs[k % pairs.length];
      const N = 120 + k * 35;
      const divEither = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / lcm(a, b));
      const neither = N - divEither;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many integers from 1 to ${N} inclusive are divisible by NEITHER ${a} NOR ${b}?`,
        answer: neither,
        explanation: `By inclusion-exclusion, |A ∪ B| = ⌊${N}/${a}⌋ + ⌊${N}/${b}⌋ - ⌊${N}/${lcm(a, b)}⌋ = ${divEither}. Neither = ${N} - ${divEither} = ${neither}.`,
      });
    }
    if (mode === 3) {
      const n = 25 + k * 15;
      let zeros = 0;
      for (let p = 5; p <= n; p *= 5) zeros += Math.floor(n / p);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many trailing zeros appear at the end of ${n}! (factorial of ${n}) in base 10?`,
        answer: zeros,
        explanation: `By Legendre’s formula, trailing zeros = Σ ⌊${n}/5^m⌋ = ${zeros}.`,
      });
    }
    const a0 = 3 + (k % 7);
    const d = 4 + (k % 5);
    const terms = 8 + (k % 12);
    const sum = (terms * (2 * a0 + (terms - 1) * d)) / 2;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `An arithmetic progression starts at ${a0} with common difference ${d}. What is the sum of its first ${terms} terms?`,
      answer: sum,
      explanation: `S_n = (n/2)[2a + (n-1)d] = (${terms}/2)[${2 * a0} + ${(terms - 1) * d}] = ${sum}.`,
    });
  }
);

// ---------------------------------------------------------------------------
// Topic 2: Percentages, Profit & Loss, Ratios & Mixtures
// ---------------------------------------------------------------------------
const gaPercentTopic = buildSubTopic(
  {
    id: 'gate-ga-percent-ratio',
    slug: 'gate-ga-percent-ratio',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Percentages, Profit & Loss, Ratios & Mixtures',
    description:
      'Successive percentage changes, markup & discount profit%, ratio adjustments, mixture replacement & compound interest.',
    syllabusTags: ['Percentages', 'Profit & Loss', 'Ratios', 'Mixtures', 'Compound Interest'],
    videos: GA_VIDEOS,
  },
  pick(['gq-ga-001', 'gq-ga-013', 'gq-ga-019']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const inc = 10 + (k % 8) * 5;
      const dec = 5 + ((k + 3) % 7) * 5;
      const net = Number((inc - dec - (inc * dec) / 100).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A price increases by ${inc}% and then decreases by ${dec}%. What is the net percentage change (negative for decrease)?`,
        answer: net,
        tolerance: 0.05,
        explanation: `Net % change = ${inc} - ${dec} - (${inc}×${dec})/100 = ${net}%.`,
      });
    }
    if (mode === 1) {
      const markup = 20 + (k % 7) * 10;
      const disc = 10 + (k % 5) * 5;
      const profit = Number((((100 + markup) * (100 - disc)) / 100 - 100).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A shopkeeper marks goods ${markup}% above cost price and offers a ${disc}% discount. Find the profit percentage.`,
        answer: profit,
        tolerance: 0.05,
        explanation: `Selling price per 100 CP = ${(100 + markup)} × ${(100 - disc) / 100} = ${100 + profit}. Profit = ${profit}%.`,
      });
    }
    if (mode === 2) {
      const r1 = 2 + (k % 4);
      const r2 = r1 + 1 + (k % 3);
      const mult = 4 + (k % 6);
      const a = r1 * mult;
      const b = r2 * mult;
      const add = 5 + (k % 5);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Two numbers are in the ratio ${r1} : ${r2}. Their sum is ${a + b}. If ${add} is added to both numbers, what is the new sum?`,
        answer: a + b + 2 * add,
        explanation: `Original numbers are ${a} and ${b}. Adding ${add} to each adds ${2 * add}, giving ${a + b + 2 * add}.`,
      });
    }
    if (mode === 3) {
      const P = (10 + (k % 10)) * 1000;
      const r = 5 + (k % 6) * 2;
      const diff = Number(((P * r * r) / 10000).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Find the difference (in Rs.) between compound interest (compounded annually) and simple interest on Rs. ${P} for 2 years at ${r}% p.a.`,
        answer: diff,
        tolerance: 0.05,
        explanation: `For 2 years, CI - SI = P × (r/100)^2 = ${P} × (${r}/100)^2 = ${diff}.`,
      });
    }
    const V = 40 + (k % 5) * 10;
    const x = 4 + (k % 4) * 2;
    const rem = Number((V * Math.pow((V - x) / V, 2)).toFixed(2));
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `A cask contains ${V} litres of pure milk. ${x} litres are drawn and replaced with water, and this process is repeated once more (2 times total). How many litres of milk remain?`,
      answer: rem,
      tolerance: 0.05,
      explanation: `Remaining milk = ${V} × (1 - ${x}/${V})^2 = ${rem} litres.`,
    });
  }
);

// ---------------------------------------------------------------------------
// Topic 3: Time, Speed, Distance, Work & Clocks
// ---------------------------------------------------------------------------
const gaSpeedWorkTopic = buildSubTopic(
  {
    id: 'gate-ga-speed-work',
    slug: 'gate-ga-speed-work',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Time, Speed, Distance, Work & Clocks',
    description:
      'Average speed, relative motion & trains, pipes & cisterns, time & work efficiency, and analog clock hand angles.',
    syllabusTags: ['Speed & Distance', 'Trains', 'Time & Work', 'Pipes', 'Clocks'],
    videos: GA_VIDEOS,
  },
  pick(['gq-ga-003', 'gq-ga-007', 'gq-ga-011', 'gq-ga-018']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const v1 = 20 + (k % 6) * 10;
      const v2 = 30 + ((k + 2) % 6) * 10;
      const avg = Number(((2 * v1 * v2) / (v1 + v2)).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A vehicle travels from A to B at ${v1} km/h and returns from B to A along the same route at ${v2} km/h. What is its average speed (in km/h) for the round trip?`,
        answer: avg,
        tolerance: 0.05,
        explanation: `Harmonic mean = 2×${v1}×${v2}/(${v1}+${v2}) = ${avg} km/h.`,
      });
    }
    if (mode === 1) {
      const speedKmh = 36 + (k % 6) * 18;
      const speedMs = (speedKmh * 5) / 18;
      const len = 120 + (k % 5) * 30;
      const plat = 180 + (k % 4) * 60;
      const timeSec = Number(((len + plat) / speedMs).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A train ${len} m long runs at ${speedKmh} km/h. How many seconds does it take to completely cross a ${plat} m long platform?`,
        answer: timeSec,
        tolerance: 0.05,
        explanation: `Speed = ${speedKmh}×5/18 = ${speedMs} m/s. Time = (${len}+${plat})/${speedMs} = ${timeSec} s.`,
      });
    }
    if (mode === 2) {
      const a = 6 + (k % 6) * 2;
      const b = 10 + ((k + 3) % 7) * 2;
      const together = Number(((a * b) / (a + b)).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Worker A finishes a task in ${a} days and Worker B finishes it in ${b} days. Working together, in how many days will they complete the task?`,
        answer: together,
        tolerance: 0.05,
        explanation: `Combined rate = 1/${a} + 1/${b} = (${a + b})/(${a * b}). Days = ${a * b}/${a + b} = ${together}.`,
      });
    }
    if (mode === 3) {
      const hr = (k % 11) + 1;
      const min = ((k * 5) % 12) * 5;
      const diff = Math.abs(30 * hr - 5.5 * min);
      const smaller = Math.min(diff, 360 - diff);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the smaller angle (in degrees) between the hour hand and minute hand of an analog clock at ${hr}:${String(min).padStart(2, '0')}?`,
        answer: smaller,
        tolerance: 0.05,
        explanation: `|30×${hr} - 5.5×${min}| = ${diff}°. Smaller angle = min(${diff}, ${360 - diff}) = ${smaller}°.`,
      });
    }
    const boat = 12 + (k % 8) * 2;
    const stream = 2 + (k % 4);
    const dist = (boat + stream) * (2 + (k % 3));
    const totalTime = Number((dist / (boat + stream) + dist / (boat - stream)).toFixed(2));
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `A boat has still-water speed ${boat} km/h in a river flowing at ${stream} km/h. How many hours does a ${dist} km downstream + ${dist} km upstream round trip take?`,
      answer: totalTime,
      tolerance: 0.05,
      explanation: `Downstream = ${boat + stream} km/h, Upstream = ${boat - stream} km/h. Time = ${dist}/${boat + stream} + ${dist}/${boat - stream} = ${totalTime} h.`,
    });
  }
);

// ---------------------------------------------------------------------------
// Topic 4: Permutations, Combinations & Basic Probability
// ---------------------------------------------------------------------------
const gaPermProbTopic = buildSubTopic(
  {
    id: 'gate-ga-perm-prob',
    slug: 'gate-ga-perm-prob',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Permutations, Combinations & Basic Probability',
    description:
      'Selections, circular permutations, anagrams with repetition, polygon diagonals, dice/coin & conditional urn probabilities.',
    syllabusTags: ['Permutations', 'Combinations', 'Probability', 'Circular Seating', 'Counting'],
    videos: GA_VIDEOS,
  },
  pick(['gq-ga-006', 'gq-ga-008', 'gq-ga-016']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const n = 6 + k;
      const r = 2 + (k % 4);
      const ans = nCr(n, r);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In how many ways can a committee of ${r} members be chosen from ${n} distinct candidates?`,
        answer: ans,
        explanation: `C(${n}, ${r}) = ${n}! / (${r}! × ${n - r}!) = ${ans}.`,
      });
    }
    if (mode === 1) {
      const n = 5 + k;
      const r = 2 + (k % 2);
      const ans = r === 2 ? n * (n - 1) : n * (n - 1) * (n - 2);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In how many ways can ${r} distinct prizes (1st, 2nd${r === 3 ? ', 3rd' : ''}) be awarded among ${n} distinct participants (at most 1 prize per participant)?`,
        answer: ans,
        explanation: `P(${n}, ${r}) = ${ans}.`,
      });
    }
    if (mode === 2) {
      const n = 5 + k;
      const diags = (n * (n - 3)) / 2;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `How many diagonals does a convex polygon with ${n} sides have?`,
        answer: diags,
        explanation: `Number of diagonals = n(n-3)/2 = ${n}×${n - 3}/2 = ${diags}.`,
      });
    }
    if (mode === 3) {
      const red = 2 + k;
      const blue = 3 + (k % 5);
      const total = red + blue;
      const prob = Number(((nCr(red, 2) + nCr(blue, 2)) / nCr(total, 2)).toFixed(4));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `An urn has ${red} red and ${blue} blue balls. Two balls are drawn together at random. What is the probability (rounded to 3 decimals) that both are the same color?`,
        answer: Number(prob.toFixed(3)),
        tolerance: 0.01,
        explanation: `P = (C(${red},2) + C(${blue},2)) / C(${total},2) = (${nCr(red, 2)} + ${nCr(blue, 2)}) / ${nCr(total, 2)} ≈ ${prob.toFixed(3)}.`,
      });
    }
    const ones = 2 + k;
    const zeros = 2 + (k % 4);
    const ans = nCr(ones + zeros, ones);
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `How many distinct binary strings of length ${ones + zeros} contain EXACTLY ${ones} ones and ${zeros} zeros?`,
      answer: ans,
      explanation: `Choose ${ones} positions out of ${ones + zeros}: C(${ones + zeros}, ${ones}) = ${ans}.`,
    });
  }
);

// ---------------------------------------------------------------------------
// Topic 5: Verbal Aptitude, Syllogisms, Spatial & Data Interpretation
// ---------------------------------------------------------------------------
const gaVerbalLogicTopic = buildSubTopic(
  {
    id: 'gate-ga-verbal-logic',
    slug: 'gate-ga-verbal-logic',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Verbal Aptitude, Comprehension & Logical Deduction',
    description:
      'Grammar (tenses, articles, prepositions, verb-noun agreement), vocabulary & idioms, reading comprehension, narrative sequencing, syllogisms & deduction/induction.',
    syllabusTags: ['Verbal Grammar', 'Vocabulary & Idioms', 'Reading Comprehension', 'Narrative Sequencing', 'Syllogisms & Logic'],
    videos: GA_VIDEOS,
  },
  pick(['gq-ga-002', 'gq-ga-004', 'gq-ga-005', 'gq-ga-009', 'gq-ga-010', 'gq-ga-012', 'gq-ga-015']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const triples: [number, number, number][] = [
        [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25],
      ];
      const [dx, dy, hyp] = triples[k % triples.length];
      const scale = 1 + Math.floor(k / triples.length);
      const north = dy * scale;
      const east = dx * scale;
      const ans = hyp * scale;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A person walks ${north} m North, turns right and walks ${east} m East. What is the shortest straight-line distance (in meters) from the starting point?`,
        answer: ans,
        explanation: `√(${north}² + ${east}²) = √(${north * north + east * east}) = ${ans} m.`,
      });
    }
    if (mode === 1) {
      const n = 3 + (k % 7);
      const zeroPainted = Math.pow(n - 2, 3);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A large solid cube is painted on all 6 faces and then cut into ${n}×${n}×${n} = ${n * n * n} identical smaller cubes. How many smaller cubes have ZERO faces painted?`,
        answer: zeroPainted,
        explanation: `Interior unpainted cubes form an (${n}-2)³ = ${n - 2}³ = ${zeroPainted} core.`,
      });
    }
    if (mode === 2) {
      const a = 2 + (k % 5);
      const b = 1 + (k % 4);
      const t1 = a;
      const t2 = t1 * 2 + b;
      const t3 = t2 * 2 + b;
      const t4 = t3 * 2 + b;
      const t5 = t4 * 2 + b;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Find the next term in the logical sequence: ${t1}, ${t2}, ${t3}, ${t4}, ?`,
        answer: t5,
        explanation: `Each term follows x_{n+1} = 2×x_n + ${b}. Next = 2×${t4} + ${b} = ${t5}.`,
      });
    }
    if (mode === 3) {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const startIdx = k % 7;
      const offset = 15 + k * 11;
      const ansDay = days[(startIdx + offset) % 7];
      return makeMcq({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `If today is ${days[startIdx]}, what day of the week will it be after ${offset} days?`,
        correct: ansDay,
        distractors: [
          days[(startIdx + offset + 1) % 7],
          days[(startIdx + offset + 2) % 7],
          days[(startIdx + offset + 5) % 7],
        ],
        seed: i,
        explanation: `${offset} mod 7 = ${offset % 7}. Advancing ${offset % 7} days from ${days[startIdx]} gives ${ansDay}.`,
      });
    }
    const sets: [string, string, string][] = [
      ['nodes', 'trees', 'graphs'],
      ['packets', 'frames', 'datagrams'],
      ['threads', 'processes', 'tasks'],
      ['tuples', 'relations', 'schemas'],
    ];
    const [A, B, C] = sets[k % sets.length];
    return makeMsq({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Statements (Variant #${k + 1}): All ${A} are ${B}. All ${B} are ${C}. Which conclusions NECESSARILY follow? (Select all that apply)`,
      options: [
        `All ${A} are ${C}`,
        `Some ${C} are ${A}`,
        `All ${C} are ${A}`,
        `No ${A} are ${C}`,
      ],
      correctIndices: [0, 1],
      explanation: `From A ⊆ B ⊆ C (with non-empty sets in GATE syllogisms), All ${A} are ${C} and Some ${C} are ${A} both necessarily follow.`,
    });
  }
);

// ---------------------------------------------------------------------------
// Topic 6: Spatial Aptitude, Mensuration & Data Interpretation (Plots/Pie/Tables)
// ---------------------------------------------------------------------------
const gaSpatialDiTopic = buildSubTopic(
  {
    id: 'gate-ga-spatial-di',
    slug: 'gate-ga-spatial-di',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 6,
    title: 'Spatial Aptitude, Mensuration, Stats & Data Interpretation',
    description:
      'Data interpretation (bar graphs, pie charts, 2D/3D plots, maps & tables), mensuration & geometry, elementary statistics (mean/median/mode/SD), analogies & 2D/3D shape transformations (rotation, mirroring, paper folding).',
    syllabusTags: ['Data Interpretation', 'Bar / Pie / 2D-3D Plots', 'Mensuration & Geometry', 'Mean / Median / SD', 'Spatial Folding & Mirror', 'Analogy'],
    videos: GA_VIDEOS,
  },
  [],
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      // Pie Chart degree <-> percentage (3.6 deg = 1%)
      const pct = 5 + (k % 15) * 3;
      const deg = Number((pct * 3.6).toFixed(1));
      const budget = 360000;
      const sectorAmt = (pct / 100) * budget;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `In a pie chart representing an annual ₹3,60,000 budget table, R&D occupies ${deg}° central angle. How much money (in ₹) is allocated to R&D?`,
        answer: sectorAmt,
        explanation: `${deg}° / 3.6 = ${pct}%. ${pct}% of ₹3,60,000 = ₹${sectorAmt}.`,
      });
    }
    if (mode === 1) {
      // Mensuration & Geometry: sphere/cylinder surface & volume scaling or cone/rectangle
      const r = 3 + (k % 6);
      const h = 4 + (k % 5);
      const areaDeltaPct = 10 * (1 + (k % 4)); // 10, 20, 30, 40
      const radiusFactor = 1 + areaDeltaPct / 100;
      const volPctIncrease = Math.round((radiusFactor * radiusFactor - 1) * 100);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A solid right circular cylinder has base radius ${r} cm and height ${h} cm. If its radius increases by ${areaDeltaPct}% while height remains constant, by what percentage does its volume increase?`,
        answer: volPctIncrease,
        explanation: `V = πr²h ∝ r². Scaling r by ${radiusFactor} multiplies V by ${radiusFactor}² = ${(radiusFactor * radiusFactor).toFixed(2)} => +${volPctIncrease}%.`,
      });
    }
    if (mode === 2) {
      // Elementary Statistics: Mean, Median, Mode, Std Dev
      const base = 10 + (k % 8) * 2;
      const data = [base, base + 2, base + 4, base + 4, base + 10];
      const mean = Number(((data.reduce((a, b) => a + b, 0)) / 5).toFixed(1));
      const median = base + 4;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Consider the sample dataset [${data.join(', ')}]. Find the absolute difference |Mean - Median| (rounded to 1 decimal).`,
        answer: Number(Math.abs(mean - median).toFixed(1)),
        tolerance: 0.05,
        explanation: `Sorted data median = ${median}; Mean = ${mean}. |${mean} - ${median}| = ${Math.abs(mean - median).toFixed(1)}.`,
      });
    }
    if (mode === 3) {
      // Spatial paper folding & symmetry lines MSQ
      const folds = 2 + (k % 2); // 2 or 3 folds -> 4 or 8 layers
      const holes = 1 << folds;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A circular sheet of paper is folded cleanly in half ${folds} consecutive times into 2^${folds} equal overlapping layers, and 1 circular hole is punched strictly inside the interior (away from fold edges). How many holes appear when unfolded?`,
        answer: holes,
        explanation: `${folds} halving folds create 2^${folds} = ${holes} layers, producing ${holes} symmetric holes.`,
      });
    }
    // Analogy & 2D Transformation MCQ
    const analogies: [string, string, string[]][] = [
      ['ANEMOMETER : WIND SPEED :: HYGROMETER : ?', 'Relative Humidity', ['Atmospheric Pressure', 'Seismic Waves', 'Luminous Flux']],
      ['MIRROR (Vertical Axis) flips horizontal left/right, whereas WATER IMAGE flips:', 'Vertical Top / Bottom', ['Radial scaling by 2x', 'Clockwise 90° rotation only', 'Diagonal translation']],
      ['If a polygon undergoes uniform scaling by factor 3 in 2D, its enclosed area scales by:', '9× (3²)', ['3×', '6×', '27×']],
    ];
    const [q, ans, dist] = analogies[k % analogies.length];
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `${q} (Check #${k + 1})`,
      correct: ans,
      distractors: dist as string[],
      seed: i,
      explanation: `${q} -> ${ans}.`,
    });
  }
);

export const GA_SUBTOPICS: GateSubTopic[] = [
  gaNumbersTopic,
  gaPercentTopic,
  gaSpeedWorkTopic,
  gaPermProbTopic,
  gaVerbalLogicTopic,
  gaSpatialDiTopic,
];
