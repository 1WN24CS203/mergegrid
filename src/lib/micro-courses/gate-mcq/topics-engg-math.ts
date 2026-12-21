import type { GateCbtQuestion, GateSubTopic } from '../gate-cbt-types';
import { GATE_TOPIC_ENGG_MATH_QUESTIONS } from './engg-math';
import { buildSubTopic, makeMcq, makeMsq, makeNat, ytPlaylist, ytVideo } from './helpers';

const COURSE_ID = 'gate-topic-engg-math';
const SUBJECT = 'Engineering Math' as const;

const EM_VIDEOS = [
  ytVideo('Engineering Mathematics GATE Lecture (Dr. Gajendra Purohit)', 'Dr. Gajendra Purohit', 'Rms-kNWpaHE'),
  ytPlaylist('Discrete & Mathematical Foundations (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiH2wwES9vPWsEL6ipTaUSl3'),
];

const byId = new Map(GATE_TOPIC_ENGG_MATH_QUESTIONS.map((q) => [q.id, q]));
const pick = (ids: string[]): GateCbtQuestion[] =>
  ids.map((id) => byId.get(id)).filter((q): q is GateCbtQuestion => Boolean(q));

// Topic 1: Linear Algebra: Matrices, Rank & Determinants
const emMatricesTopic = buildSubTopic(
  {
    id: 'gate-em-matrices-rank',
    slug: 'gate-em-matrices-rank',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 1,
    title: 'Linear Algebra: Matrices, Rank & Determinants',
    description:
      '2x2 and 3x3 determinants, matrix rank, trace, inverse properties, orthogonal/symmetric/skew-symmetric matrices.',
    syllabusTags: ['Determinants', 'Rank', 'Trace', 'Matrix Properties', 'Inverse'],
    videos: EM_VIDEOS,
  },
  pick(['gq-em-003', 'gq-em-008', 'gq-em-010', 'gq-em-011', 'gq-em-018']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const a = 2 + (k % 6);
      const b = 1 + (k % 5);
      const c = -3 + (k % 7);
      const d = 3 + ((k + 2) % 6);
      const det = a * d - b * c;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Compute the determinant of the 2×2 matrix [[${a}, ${b}], [${c}, ${d}]].`,
        answer: det,
        explanation: `det = (${a})(${d}) - (${b})(${c}) = ${a * d} - (${b * c}) = ${det}.`,
      });
    }
    if (mode === 1) {
      const a = 1 + (k % 4);
      const b = 2 + (k % 3);
      const c = 1 + ((k + 1) % 3);
      const p = 1 + (k % 3);
      const q = -1 - (k % 2);
      const det = a * p * q;
      // Upper-triangular matrix det = product of diagonal
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Compute the determinant of the upper-triangular 3×3 matrix [[${a}, ${b}, ${c}], [0, ${p}, ${b + c}], [0, 0, ${q}]].`,
        answer: det,
        explanation: `Determinant of a triangular matrix equals the product of its diagonal entries: ${a} × ${p} × (${q}) = ${det}.`,
      });
    }
    if (mode === 2) {
      const m = 2 + (k % 4);
      const detA = 2 + (k % 5);
      const n = 3 + (k % 2); // n x n matrix
      const ans = Math.pow(m, n) * detA;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Let A be a ${n}×${n} matrix with det(A) = ${detA}. What is det(${m}A)?`,
        answer: ans,
        explanation: `For an n×n matrix, det(kA) = k^n · det(A) = ${m}^${n} × ${detA} = ${ans}.`,
      });
    }
    if (mode === 3) {
      const r1 = 1 + (k % 3);
      const r2 = 2 + (k % 4);
      const mult = 2 + (k % 3);
      const m1 = r1 * mult;
      const m2 = r2 * mult;
      // Outer product u * v^T always has rank 1 when u,v != 0
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the rank of the 3×3 matrix [[${r1}, ${r2}, ${r1 + r2}], [${m1}, ${m2}, ${m1 + m2}], [${r1 * 3}, ${r2 * 3}, ${(r1 + r2) * 3}]]?`,
        answer: 1,
        explanation: `Every row is a non-zero scalar multiple of [${r1}, ${r2}, ${r1 + r2}], so the row space has dimension 1.`,
      });
    }
    const diag1 = 2 + (k % 5);
    const diag2 = -1 + (k % 4);
    const diag3 = 4 + (k % 3);
    const tr = diag1 + diag2 + diag3;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `Find the trace of A + A^T for A = [[${diag1}, 3, -1], [5, ${diag2}, 2], [0, 7, ${diag3}]].`,
      answer: 2 * tr,
      explanation: `Trace(A + A^T) = 2 · Trace(A) = 2 × (${diag1} + (${diag2}) + ${diag3}) = ${2 * tr}.`,
    });
  }
);

// Topic 2: Eigenvalues, Eigenvectors & System of Linear Equations
const emEigenTopic = buildSubTopic(
  {
    id: 'gate-em-eigen-systems',
    slug: 'gate-em-eigen-systems',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 2,
    title: 'Eigenvalues, Eigenvectors, LU Decomposition & Linear Systems',
    description:
      'Characteristic equations, sum/product of eigenvalues, eigenvalues of A^k & A^-1, Cayley-Hamilton, LU decomposition, consistency & nullity.',
    syllabusTags: ['Eigenvalues', 'Eigenvectors', 'LU Decomposition', 'Linear Systems', 'Cayley-Hamilton', 'Nullity'],
    videos: EM_VIDEOS,
  },
  pick(['gq-em-001', 'gq-em-017', 'gq-em-020']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const l1 = 1 + (k % 4);
      const l2 = -2 - (k % 3);
      const l3 = 2 + ((k + 1) % 5);
      const prod = l1 * l2 * l3;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A 3×3 matrix A has eigenvalues ${l1}, ${l2}, and ${l3}. What is det(A)?`,
        answer: prod,
        explanation: `det(A) equals the product of eigenvalues: ${l1} × (${l2}) × ${l3} = ${prod}.`,
      });
    }
    if (mode === 1) {
      const l1 = 1 + (k % 3);
      const l2 = -1 - (k % 3);
      const l3 = 2 + (k % 4);
      const trSq = l1 * l1 + l2 * l2 + l3 * l3;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `A 3×3 matrix A has eigenvalues ${l1}, ${l2}, and ${l3}. Compute Trace(A²).`,
        answer: trSq,
        explanation: `Eigenvalues of A² are λ_i². Trace(A²) = ${l1}² + (${l2})² + ${l3}² = ${trSq}.`,
      });
    }
    if (mode === 2) {
      const a = 2 + (k % 5);
      const d = 3 + ((k + 1) % 5);
      const b = 1 + (k % 3);
      const c = b; // symmetric 2x2: sum of eigenvalues = a + d
      const sum = a + d;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Find the sum of the eigenvalues of the matrix [[${a}, ${b}], [${c}, ${d}]].`,
        answer: sum,
        explanation: `The sum of eigenvalues equals Trace(M) = ${a} + ${d} = ${sum}.`,
      });
    }
    if (mode === 3) {
      const n = 4 + (k % 5);
      const rank = 2 + (k % 3);
      const nullity = n - rank;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A homogeneous system Ax = 0 has ${n} unknowns and coefficient matrix rank ${rank}. What is the dimension of its solution space (nullity)?`,
        answer: nullity,
        explanation: `By Rank-Nullity Theorem, nullity = n - rank(A) = ${n} - ${rank} = ${nullity}.`,
      });
    }
    if (mode === 4) {
      const lam = 2 + (k % 4);
      const shift = 1 + (k % 3);
      const ans = lam * lam + shift * lam;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `If λ = ${lam} is an eigenvalue of matrix A, what is the corresponding eigenvalue of A² + ${shift}A?`,
        answer: ans,
        explanation: `For polynomial p(A) = A² + ${shift}A, eigenvalue is p(${lam}) = ${lam}² + ${shift}×${lam} = ${ans}.`,
      });
    }
    // LU decomposition unique U[1][1] = A[1][1] - L[1][0]*U[0][1]
    const u00 = 2 + (k % 4);
    const u01 = 4 + (k % 5);
    const a10 = u00 * (1 + (k % 3));
    const l10 = a10 / u00;
    const a11 = 10 + (k % 7);
    const u11 = a11 - l10 * u01;
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `In Doolittle LU decomposition (A = LU with diagonal L[i][i] = 1) of matrix A = [[${u00}, ${u01}], [${a10}, ${a11}]], find entry U[1][1] (0-indexed bottom-right pivot).`,
      answer: u11,
      explanation: `U[0][0]=${u00}, U[0][1]=${u01}; L[1][0]=${a10}/${u00}=${l10}; thus U[1][1] = ${a11} - ${l10}×${u01} = ${u11}.`,
    });
  }
);

// Topic 3: Calculus: Limits, Continuity & Differentiability
const emLimitsDiffTopic = buildSubTopic(
  {
    id: 'gate-em-limits-diff',
    slug: 'gate-em-limits-diff',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 3,
    title: 'Calculus: Limits, Continuity & Differentiability',
    description:
      'L’Hôpital rule, trigonometric/exponential limits, continuity conditions, Mean Value Theorems & partial derivatives.',
    syllabusTags: ['Limits', 'Continuity & Differentiability', 'L’Hôpital', 'Mean Value Theorem', 'Partial Derivatives'],
    videos: EM_VIDEOS,
  },
  pick(['gq-em-002']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const a = 2 + (k % 9);
      const b = 1 + ((k + 2) % 5);
      const val = Number((a / b).toFixed(3));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate lim_{x -> 0} sin(${a}x) / (${b}x) (rounded to 3 decimals).`,
        answer: val,
        tolerance: 0.01,
        explanation: `Using lim_{u->0} sin(u)/u = 1, the limit is ${a}/${b} = ${val}.`,
      });
    }
    if (mode === 1) {
      const a = 1 + (k % 7);
      const b = 1 + ((k + 1) % 6);
      // lim_{x->0} (e^{ax} - 1) / (bx) = a/b
      const val = Number((a / b).toFixed(3));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate lim_{x -> 0} (e^(${a}x) - 1) / (${b}x) (rounded to 3 decimals).`,
        answer: val,
        tolerance: 0.01,
        explanation: `By L’Hôpital’s rule, lim_{x->0} ${a}e^(${a}x) / ${b} = ${a}/${b} = ${val}.`,
      });
    }
    if (mode === 2) {
      const r = 2 + (k % 8);
      // lim_{x -> r} (x^2 - r^2) / (x - r) = 2r
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `For f(x) = (x² - ${r * r}) / (x - ${r}) when x ≠ ${r}, what value of f(${r}) makes f continuous at x = ${r}?`,
        answer: 2 * r,
        explanation: `Factoring (x - ${r})(x + ${r})/(x - ${r}) = x + ${r}, the limit as x -> ${r} is ${2 * r}.`,
      });
    }
    if (mode === 3) {
      const a = 1 + (k % 5);
      const b = 2 + (k % 6);
      const x0 = 1 + (k % 4);
      // f(x) = a*x^3 + b*x, f'(x0) = 3*a*x0^2 + b
      const deriv = 3 * a * x0 * x0 + b;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Find f'(${x0}) for f(x) = ${a}x³ + ${b}x.`,
        answer: deriv,
        explanation: `f'(x) = ${3 * a}x² + ${b}. Evaluating at x = ${x0} gives ${3 * a}×${x0 * x0} + ${b} = ${deriv}.`,
      });
    }
    const c = 1 + (k % 6);
    // LMVT on f(x) = x^2 on [0, 2c]: f'(x)=2x = (4c^2 - 0)/(2c) = 2c => x = c
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `For f(x) = x² on [0, ${2 * c}], find the point c guaranteed by Lagrange’s Mean Value Theorem.`,
      answer: c,
      explanation: `f'(c) = 2c = (${4 * c * c} - 0)/(${2 * c} - 0) = ${2 * c}, so c = ${c}.`,
    });
  }
);

// Topic 4: Maxima, Minima & Definite Integration
const emMaxMinIntegralTopic = buildSubTopic(
  {
    id: 'gate-em-maxima-integrals',
    slug: 'gate-em-maxima-integrals',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 4,
    title: 'Maxima, Minima & Definite Integration',
    description:
      'Local/global extrema, second-derivative test, definite & improper integrals, trapezoidal/Simpson numerical methods.',
    syllabusTags: ['Maxima & Minima', 'Definite Integrals', 'Improper Integrals', 'Numerical Methods'],
    videos: EM_VIDEOS,
  },
  pick(['gq-em-015', 'gq-em-016']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const a = 2 + (k % 8);
      // int_0^infty e^{-ax} dx = 1/a
      const val = Number((1 / a).toFixed(4));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate the improper integral ∫_0^∞ e^(-${a}x) dx (rounded to 3 decimals).`,
        answer: Number(val.toFixed(3)),
        tolerance: 0.01,
        explanation: `[-e^(-${a}x)/${a}]_0^∞ = 1/${a} ≈ ${val.toFixed(3)}.`,
      });
    }
    if (mode === 1) {
      const n = 2 + (k % 4);
      const b = 1 + (k % 3);
      // int_0^b n * x^(n-1) dx = b^n
      const val = Math.pow(b, n);
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Evaluate the definite integral ∫_0^${b} ${n}x^${n - 1} dx.`,
        answer: val,
        explanation: `[x^${n}]_0^${b} = ${b}^${n} = ${val}.`,
      });
    }
    if (mode === 2) {
      const h = 1 + (k % 4);
      const c = 2 + (k % 6);
      // f(x) = -(x - h)^2 + c -> global maximum = c
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `What is the global maximum value of f(x) = -x² + ${2 * h}x + ${c - h * h} over all real x?`,
        answer: c,
        explanation: `f(x) = -(x - ${h})² + ${c}. Since -(x - ${h})² ≤ 0, maximum is ${c} at x = ${h}.`,
      });
    }
    if (mode === 3) {
      const a = 1 + (k % 5);
      // int_{-a}^a (x^3 + 2x + 3) dx = 6a (odd terms cancel)
      const ans = 6 * a;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `Evaluate ∫_{-${a}}^{${a}} (x³ + 2x + 3) dx.`,
        answer: ans,
        explanation: `x³ + 2x is an odd function on symmetric interval [-${a}, ${a}] and integrates to 0. Remaining ∫_{-${a}}^{${a}} 3 dx = 3 × ${2 * a} = ${ans}.`,
      });
    }
    const orderMsg = k % 2 === 0 ? 'Newton-Raphson (simple root)' : 'Bisection Method';
    const expected = k % 2 === 0 ? '2 (Quadratic)' : '1 (Linear)';
    return makeMcq({
      id,
      subject: SUBJECT,
      marks: 1,
      prompt: `What is the order of convergence of the ${orderMsg} for f(x) = 0? (Variant #${k + 1})`,
      correct: expected,
      distractors:
        k % 2 === 0
          ? ['1 (Linear)', '1.618 (Superlinear)', '3 (Cubic)']
          : ['2 (Quadratic)', '1.618 (Superlinear)', '3 (Cubic)'],
      seed: i,
      explanation: `${orderMsg} has convergence order ${expected}.`,
    });
  }
);

// Topic 5: Probability Distributions, Bayes’ Theorem & Statistics
const emProbabilityTopic = buildSubTopic(
  {
    id: 'gate-em-probability-stats',
    slug: 'gate-em-probability-stats',
    courseId: COURSE_ID,
    subject: SUBJECT,
    order: 5,
    title: 'Probability Distributions, Bayes’ Theorem & Statistics',
    description:
      'Random variables, conditional probability, Bayes theorem, Binomial, Poisson, Uniform, Exponential & Normal distributions, mean, median, mode & standard deviation.',
    syllabusTags: ['Random Variables', 'Bayes Theorem', 'Binomial / Poisson / Normal / Exp', 'Mean, Median, Mode & SD', 'Expectation & Variance'],
    videos: EM_VIDEOS,
  },
  pick(['gq-em-004', 'gq-em-012', 'gq-em-013', 'gq-em-014']),
  (i, id) => {
    const mode = i % 5;
    const k = Math.floor(i / 5);
    if (mode === 0) {
      const n = 10 + (k % 12) * 2;
      const pNum = 1 + (k % 4);
      const pDen = 5;
      const p = pNum / pDen;
      const variance = Number((n * p * (1 - p)).toFixed(2));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A random variable X ~ Binomial(n = ${n}, p = ${p}). What is the variance Var(X)?`,
        answer: variance,
        tolerance: 0.02,
        explanation: `Var(X) = n·p·(1 - p) = ${n} × ${p} × ${(1 - p).toFixed(2)} = ${variance}.`,
      });
    }
    if (mode === 1) {
      const lam = 2 + (k % 8);
      // E[X^2] for Poisson(lam) = Var(X) + (E[X])^2 = lam + lam^2
      const ex2 = lam + lam * lam;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 2,
        prompt: `If X follows a Poisson distribution with parameter λ = ${lam}, what is E[X²]?`,
        answer: ex2,
        explanation: `For Poisson(λ), E[X] = λ and Var(X) = λ. Thus E[X²] = Var(X) + (E[X])² = ${lam} + ${lam * lam} = ${ex2}.`,
      });
    }
    if (mode === 2) {
      const a = 2 + (k % 5);
      const b = a + 4 + (k % 6);
      const varU = Number((((b - a) * (b - a)) / 12).toFixed(3));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `X is uniformly distributed on [${a}, ${b}]. Find Var(X) rounded to 3 decimal places.`,
        answer: varU,
        tolerance: 0.01,
        explanation: `For Uniform(a, b), Var(X) = (b - a)² / 12 = (${b - a})² / 12 ≈ ${varU}.`,
      });
    }
    if (mode === 3) {
      const pa = Number((0.3 + (k % 4) * 0.1).toFixed(2));
      const pb = Number((0.4 + (k % 3) * 0.1).toFixed(2));
      const pBoth = Number((pa * pb).toFixed(4));
      const pUnion = Number((pa + pb - pBoth).toFixed(3));
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `Independent events A and B have P(A) = ${pa} and P(B) = ${pb}. Compute P(A ∪ B) rounded to 3 decimals.`,
        answer: pUnion,
        tolerance: 0.01,
        explanation: `P(A ∩ B) = ${pa}×${pb} = ${pBoth}. P(A ∪ B) = ${pa} + ${pb} - ${pBoth} = ${pUnion}.`,
      });
    }
    const ex = 4 + (k % 6);
    const varX = 4 + (k % 4) * 5;
    const a = 2 + (k % 3);
    const b = 5 + (k % 4);
    const newVar = a * a * varX;
    if (k % 2 === 1) {
      const sd = Math.round(Math.sqrt(newVar) * 100) / 100;
      return makeNat({
        id,
        subject: SUBJECT,
        marks: 1,
        prompt: `A random variable Y has standard deviation σ_Y = ${Math.round(Math.sqrt(varX) * 100) / 100} (Var(Y) = ${varX}). What is the Standard Deviation of Z = ${a}Y + ${b} (to 2 decimals)?`,
        answer: sd,
        tolerance: 0.05,
        explanation: `SD(aY + b) = |a|·SD(Y) = ${a}×√${varX} = ${sd}.`,
      });
    }
    return makeNat({
      id,
      subject: SUBJECT,
      marks: 2,
      prompt: `Given E[X] = ${ex} and Var(X) = ${varX}, what is Var(${a}X + ${b})?`,
      answer: newVar,
      explanation: `Var(aX + b) = a²·Var(X) = ${a}² × ${varX} = ${newVar}.`,
    });
  }
);

export const ENGG_MATH_SUBTOPICS: GateSubTopic[] = [
  emMatricesTopic,
  emEigenTopic,
  emLimitsDiffTopic,
  emMaxMinIntegralTopic,
  emProbabilityTopic,
];
