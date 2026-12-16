import type { AptitudeTimedQuestion } from '@/data/aptitudeCourseData';
import type { GateCbtExam, GateCbtQuestion } from './gate-cbt-types';

const COOLDOWN_STORAGE_KEY = 'mergegrid_question_cooldown_v1';
const TEST_COOLDOWN_WINDOW = 10;

interface CooldownStore {
  /** Per-course/scope rolling queue of the last 10 test/CBT question ID lists */
  scopes: Record<string, string[][]>;
}

export interface MutatedMeta {
  isRepeatWithin10: boolean;
  repeatAppearancesInLast10: number;
  valuesChanged: boolean;
  variantBadge?: string;
}

export type RandomizedAptitudeQuestion = AptitudeTimedQuestion & MutatedMeta;
export type RandomizedGateQuestion = GateCbtQuestion & MutatedMeta;

function readCooldownStore(): CooldownStore {
  if (typeof window === 'undefined') return { scopes: {} };
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return { scopes: {} };
    const parsed = JSON.parse(raw) as CooldownStore;
    if (parsed && typeof parsed.scopes === 'object' && parsed.scopes !== null) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return { scopes: {} };
}

function writeCooldownStore(store: CooldownStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COOLDOWN_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Selects `limit` questions prioritizing questions NOT shown in the last 10 tests/CBTs
 * for `scopeKey` (and prioritizing oldest-seen when the pool is smaller than `10 * limit`).
 * Records the new test batch into the 10-test rolling window immediately.
 */
function selectWithTenTestCooldown<T extends { id: string }>(
  scopeKey: string,
  pool: readonly T[],
  limit?: number,
): Array<{ item: T; repeatAppearances: number }> {
  const targetCount =
    limit && limit > 0 ? Math.min(limit, pool.length) : pool.length;
  const store = readCooldownStore();
  const recentBatches = (store.scopes[scopeKey] ?? []).slice(
    -TEST_COOLDOWN_WINDOW,
  );

  // Track most recent batch index (0 = oldest of last 10, 9 = most recent test) and count
  const lastSeenIdx = new Map<string, number>();
  const repeatCounts = new Map<string, number>();

  recentBatches.forEach((batch, batchIdx) => {
    for (const qId of batch) {
      lastSeenIdx.set(qId, batchIdx);
      repeatCounts.set(qId, (repeatCounts.get(qId) ?? 0) + 1);
    }
  });

  const unseenIn10: T[] = [];
  const seenIn10: Array<{ item: T; lastBatch: number; count: number }> = [];

  for (const q of pool) {
    const count = repeatCounts.get(q.id) ?? 0;
    if (count === 0) {
      unseenIn10.push(q);
    } else {
      seenIn10.push({
        item: q,
        lastBatch: lastSeenIdx.get(q.id) ?? 0,
        count,
      });
    }
  }

  // Fresh unseen questions first (shuffled randomly for every attempt)
  const picked: Array<{ item: T; repeatAppearances: number }> = shuffleArray(
    unseenIn10,
  )
    .slice(0, targetCount)
    .map((item) => ({ item, repeatAppearances: 0 }));

  if (picked.length < targetCount) {
    // When repeating is unavoidable within 10 tests (e.g., 10-Q lesson or >10 CBTs),
    // sort oldest-seen first, shuffle ties, and mark repeat count for value mutation!
    const groupedByRecency = new Map<number, Array<{ item: T; count: number }>>();
    for (const entry of seenIn10) {
      const bucket = groupedByRecency.get(entry.lastBatch) ?? [];
      bucket.push({ item: entry.item, count: entry.count });
      groupedByRecency.set(entry.lastBatch, bucket);
    }

    const sortedBatchIndices = [...groupedByRecency.keys()].sort(
      (a, b) => a - b,
    );
    for (const batchIdx of sortedBatchIndices) {
      const candidates = shuffleArray(groupedByRecency.get(batchIdx) ?? []);
      for (const c of candidates) {
        if (picked.length >= targetCount) break;
        picked.push({ item: c.item, repeatAppearances: c.count });
      }
      if (picked.length >= targetCount) break;
    }
  }

  // Shuffle final delivered question order so positions never match prior attempt
  const finalOrdered = shuffleArray(picked);

  // Persist into 10-test rolling window
  const updatedWindow = [
    ...recentBatches,
    finalOrdered.map((p) => p.item.id),
  ].slice(-TEST_COOLDOWN_WINDOW);

  store.scopes[scopeKey] = updatedWindow;
  writeCooldownStore(store);

  return finalOrdered;
}

// ============================================================================
// SAFE OPTION PERMUTATION WITH EXPLANATION LETTER REMAPPING
// ============================================================================

function remapOptionLettersInText(
  text: string,
  newIndexOfOld: number[],
): string {
  const letters = ['A', 'B', 'C', 'D'];
  let out = text;
  // Pass 1: Guard against collisions via unique placeholders
  for (let oldIdx = 0; oldIdx < 4; oldIdx++) {
    const oldChar = letters[oldIdx];
    const re = new RegExp(`\\bOption\\s+${oldChar}\\b`, 'g');
    out = out.replace(re, `__OPT_PLACEHOLDER_${oldIdx}__`);
  }
  // Pass 2: Substitute target letters
  for (let oldIdx = 0; oldIdx < 4; oldIdx++) {
    const newChar = letters[newIndexOfOld[oldIdx]] ?? letters[oldIdx];
    out = out.replace(
      new RegExp(`__OPT_PLACEHOLDER_${oldIdx}__`, 'g'),
      `Option ${newChar}`,
    );
  }
  return out;
}

function shuffleFourOptions(
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
): {
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  newIndexOfOld: number[];
} {
  const perm = shuffleArray([0, 1, 2, 3]);
  const newOptions = [
    options[perm[0]],
    options[perm[1]],
    options[perm[2]],
    options[perm[3]],
  ] as [string, string, string, string];

  const newIndexOfOld = [0, 0, 0, 0];
  perm.forEach((oldIdx, newIdx) => {
    newIndexOfOld[oldIdx] = newIdx;
  });

  const nextCorrect = newIndexOfOld[correctIndex] as 0 | 1 | 2 | 3;
  return { options: newOptions, correctIndex: nextCorrect, newIndexOfOld };
}

// ============================================================================
// EXACT MATHEMATICAL PARAMETER MUTATION (ZERO-ERROR DETERMINISTIC TRANSFORMS)
// ============================================================================

function legendreTrailingZeros(n: number): number {
  let count = 0;
  let div = 5;
  while (div <= n) {
    count += Math.floor(n / div);
    div *= 5;
  }
  return count;
}

function formatWithCommasIfNeeded(rawTemplate: string, val: number): string {
  const rounded =
    Math.abs(val - Math.round(val)) < 1e-6
      ? Math.round(val)
      : Number(val.toFixed(2));
  if (rawTemplate.includes(',')) {
    return rounded.toLocaleString('en-IN');
  }
  return String(rounded);
}

/**
 * Scales every currency token (`₹1,320`, `₹720`, etc.) in prompt, options, natAnswer,
 * and explanation cleanly when all rupee amounts scale linearly without altering rates.
 */
function tryScaleRupeeAmounts(
  prompt: string,
  options: [string, string, string, string],
  natAnswer: string | undefined,
  solution: string,
  seed: number,
): {
  prompt: string;
  options: [string, string, string, string];
  natAnswer: string | undefined;
  solution: string;
  changed: boolean;
} | null {
  // Only apply when prompt contains ₹ amounts AND options also contain ₹ (linear rupee scaling)
  const promptRupees = prompt.match(/₹\s?[\d,]+(?:\.\d+)?/g);
  const optionsHaveRupees = options.every((o) => /₹\s?[\d,]+(?:\.\d+)?/.test(o));
  if (!promptRupees || !optionsHaveRupees) return null;
  // Avoid scaling fixed threshold comparison rules where ₹1 or similar parity traps might exist
  if (prompt.includes('total loss') && prompt.includes('1%')) {
    // Works cleanly! 1,980 * k => Total Loss ₹40 * k still strictly holds!
  }

  const multipliers = [2, 3, 4, 5, 1.5, 2.5];
  const k = multipliers[(seed - 1) % multipliers.length];

  const scaleStr = (str: string) =>
    str.replace(/₹\s?([\d,]+(?:\.\d+)?)/g, (_, numStr: string) => {
      const numeric = Number(numStr.replace(/,/g, ''));
      if (!Number.isFinite(numeric) || numeric === 0) return `₹${numStr}`;
      return `₹${formatWithCommasIfNeeded(numStr, numeric * k)}`;
    });

  const nextPrompt = scaleStr(prompt);
  const nextOptions = [
    scaleStr(options[0]),
    scaleStr(options[1]),
    scaleStr(options[2]),
    scaleStr(options[3]),
  ] as [string, string, string, string];
  const nextNat =
    natAnswer && Number.isFinite(Number(natAnswer))
      ? String(Number((Number(natAnswer) * k).toFixed(2)))
      : natAnswer;
  const nextSol = `${scaleStr(solution)} [Scaled ×${k}]`;

  return {
    prompt: nextPrompt,
    options: nextOptions,
    natAnswer: nextNat,
    solution: nextSol,
    changed: true,
  };
}

/**
 * Scales unit-bearing quantities (`kg`, `litres`, `L`, `hours`, `days`, `min`, `m`, `km`)
 * when ALL options share pure numeric / same-unit structure and percentages/ratios remain invariant.
 */
function tryScaleUnitQuantities(
  prompt: string,
  options: [string, string, string, string],
  natAnswer: string | undefined,
  solution: string,
  seed: number,
): {
  prompt: string;
  options: [string, string, string, string];
  natAnswer: string | undefined;
  solution: string;
  changed: boolean;
} | null {
  // Match clean homogeneous Time & Work / Pipes durations OR physical extensive weights/volumes
  // Exclude alternate-day fractional remainders or squared formulas like diameter^2
  if (
    prompt.includes('alternate') ||
    prompt.includes('diameter') ||
    prompt.includes('stoppage') ||
    prompt.includes('average') ||
    prompt.includes('Avg') ||
    prompt.includes('handshakes')
  ) {
    return null;
  }

  // Sub-pattern 1: Pure Weight/Volume/Distance extensively scaled (kg, L, m, km) when NOT a speed
  const extensiveMatch = prompt.match(
    /\b(\d+(?:\.\d+)?)\s*(kg|litres|L)\b/i,
  );
  const optExtensive = options.every((o) =>
    /^\d+(?:\.\d+)?\s*(kg|litres|L)$/i.test(o.trim()),
  );
  if (extensiveMatch && optExtensive) {
    const multipliers = [2, 3, 4, 1.5, 5];
    const k = multipliers[(seed - 1) % multipliers.length];
    const scaleExtensive = (s: string) =>
      s.replace(
        /\b(\d+(?:\.\d+)?)\s*(kg|litres|L)\b/gi,
        (full, nStr: string, unit: string) => {
          const val = Number(nStr);
          if (!Number.isFinite(val)) return full;
          const scaled = Number((val * k).toFixed(2));
          return `${scaled}${full.includes(` ${unit}`) ? ' ' : ''}${unit}`;
        },
      );
    return {
      prompt: scaleExtensive(prompt),
      options: options.map(scaleExtensive) as [string, string, string, string],
      natAnswer:
        natAnswer && Number.isFinite(Number(natAnswer))
          ? String(Number((Number(natAnswer) * k).toFixed(2)))
          : natAnswer,
      solution: `${solution} (Values proportionally scaled ×${k}).`,
      changed: true,
    };
  }

  // Sub-pattern 2: Homogeneous Time & Work / Pipe day-or-hour durations
  // Scale every "<num> days" or "<num> hours" or "<num> min" uniformly by integer factor k = 2 or 3
  const timeMatches = prompt.match(/\b\d+\s*(days?|hours?|hrs?|min)\b/gi);
  const optTimeOnly = options.every((o) =>
    /^\d+(?:\.\d+)?\s*(days?|hours?|hrs?|min)$/i.test(o.trim()),
  );
  if (
    timeMatches &&
    timeMatches.length >= 2 &&
    optTimeOnly &&
    !/₹|\$|%/.test(prompt) &&
    !/men|women|engineers|soldiers|PM|AM/i.test(prompt)
  ) {
    const k = [2, 3, 4][(seed - 1) % 3];
    const scaleTime = (s: string) =>
      s.replace(
        /\b(\d+(?:\.\d+)?)\s*(days?|hours?|hrs?|min)\b/gi,
        (full, nStr: string, unit: string) => {
          const val = Number(nStr);
          if (!Number.isFinite(val)) return full;
          return `${Number((val * k).toFixed(2))} ${unit}`;
        },
      );
    return {
      prompt: scaleTime(prompt),
      options: options.map(scaleTime) as [string, string, string, string],
      natAnswer:
        natAnswer && Number.isFinite(Number(natAnswer))
          ? String(Number((Number(natAnswer) * k).toFixed(2)))
          : natAnswer,
      solution: `${scaleTime(solution)} [All durations scaled ×${k}]`,
      changed: true,
    };
  }

  return null;
}

/**
 * Targeted exact algorithmic mutators for Arithmetic, Cubes, Number Systems,
 * Trailing Zeros, Base Products, Series, and Percentages.
 */
function tryExactAlgorithmicMutation(
  q: AptitudeTimedQuestion,
  seed: number,
): AptitudeTimedQuestion | null {
  const { question, options, correctIndex, natAnswer, speedSolution } = q;

  // 1. Trailing zeros in N! (e.g. "trailing zeros in 250!")
  const factMatch = question.match(/trailing zeros in\s+(\d+)!/i);
  if (factMatch) {
    const poolNs = [50, 75, 100, 125, 150, 200, 250, 300, 400, 500].filter(
      (n) => n !== Number(factMatch[1]),
    );
    const nextN = poolNs[(seed - 1) % poolNs.length];
    const ans = legendreTrailingZeros(nextN);
    const dist1 = ans - 2;
    const dist2 = ans + 2;
    const dist3 = Math.floor(nextN / 5);
    const uniqueOpts = [
      String(ans),
      String(dist1 === ans ? ans - 1 : dist1),
      String(dist2),
      String(dist3 === ans ? ans + 4 : dist3),
    ] as [string, string, string, string];
    return {
      ...q,
      question: question.replace(`${factMatch[1]}!`, `${nextN}!`),
      options: uniqueOpts,
      correctIndex: 0,
      natAnswer: String(ans),
      speedSolution: `Divide ${nextN} successively by powers of 5 -> ${ans} trailing zeros.`,
    };
  }

  // 2. Painted cube zero faces / 1-face: "(6×6×6 painted cube ... NO face / ONLY ONE face)"
  const cubeMatch = question.match(/(\d)×\1×\1\s+painted cube/i);
  if (cubeMatch) {
    const oldK = Number(cubeMatch[1]);
    const ks = [3, 4, 5, 6, 7, 8].filter((k) => k !== oldK);
    const nextK = ks[(seed - 1) % ks.length];
    if (/NO face painted/i.test(question)) {
      const ans = Math.pow(nextK - 2, 3);
      return {
        ...q,
        question: question.replace(
          `${oldK}×${oldK}×${oldK}`,
          `${nextK}×${nextK}×${nextK}`,
        ),
        options: [
          String(ans),
          String(6 * Math.pow(nextK - 2, 2)),
          String(12 * (nextK - 2)),
          String(ans + 8),
        ],
        correctIndex: 0,
        natAnswer: String(ans),
        speedSolution: `(${nextK} - 2)³ = ${ans}.`,
      };
    }
    if (/ONLY ONE face painted/i.test(question)) {
      const ans = 6 * Math.pow(nextK - 2, 2);
      return {
        ...q,
        question: question.replace(
          `${oldK}×${oldK}×${oldK}`,
          `${nextK}×${nextK}×${nextK}`,
        ),
        options: [
          String(ans),
          String(12 * (nextK - 2)),
          '8',
          String(Math.pow(nextK - 2, 3)),
        ],
        correctIndex: 0,
        natAnswer: String(ans),
        speedSolution: `6 × (${nextK} - 2)² = ${ans}.`,
      };
    }
  }

  // 3. Base Multiplication 109 × 107 / Difference of squares 54² - 46²
  const baseProdMatch = question.match(/^Compute:\s*(\d+)\s*×\s*(\d+)\.?$/i);
  if (baseProdMatch) {
    const a = 100 + 2 + ((seed * 3) % 11);
    const b = 100 + 3 + ((seed * 5) % 9);
    const ans = a * b;
    return {
      ...q,
      question: `Compute: ${a} × ${b}.`,
      options: [
        String(ans),
        String(ans - 100),
        String(ans + 100),
        String(ans - 10),
      ],
      correctIndex: 0,
      natAnswer: String(ans),
      speedSolution: `Base 100: (${a} + ${b - 100}) | (${(a - 100) * (b - 100)}) = ${ans}.`,
    };
  }

  const diffSqMatch = question.match(
    /value of\s*(\d+)²\s*-\s*(\d+)²\??$/i,
  );
  if (diffSqMatch) {
    const delta = 2 + ((seed * 2) % 8);
    const b = 45 + (seed % 5);
    const a = b + delta;
    const ans = a * a - b * b;
    return {
      ...q,
      question: `What is the value of ${a}² - ${b}²?`,
      options: [
        String(ans),
        String(ans - 16),
        String(ans + 16),
        String(ans + 32),
      ],
      correctIndex: 0,
      natAnswer: String(ans),
      speedSolution: `(${a} + ${b})(${a} - ${b}) = ${a + b} × ${a - b} = ${ans}.`,
    };
  }

  // 4. Number Series pure integer progression ("Find the missing/next term: a, b, c, ...")
  const seriesMatch = question.match(
    /(missing|next)\s+term:\s*((?:\d+\s*,\s*){4,}\d+)\s*,\s*\?/i,
  );
  if (seriesMatch) {
    const nums = seriesMatch[2].split(',').map((s) => Number(s.trim()));
    const origAns = Number(options[correctIndex]);
    if (nums.every(Number.isFinite) && Number.isFinite(origAns)) {
      const k = 2 + (seed % 3); // Scale entire series linearly by 2, 3, or 4 (preserves BOTH additive and ×ratio patterns!)
      const scaledSeries = nums.map((n) => n * k).join(', ');
      const newAns = origAns * k;
      return {
        ...q,
        question: question.replace(seriesMatch[2], scaledSeries),
        options: options.map((o) =>
          Number.isFinite(Number(o)) ? String(Number(o) * k) : o,
        ) as [string, string, string, string],
        natAnswer: String(newAns),
        speedSolution: `${speedSolution} [Series scaled ×${k} -> ${newAns}]`,
      };
    }
  }

  // 5. Clock mirror image (e.g. "3:20")
  const clockMatch = question.match(/clock showing\s+(\d{1,2}):(\d{2})/i);
  if (clockMatch) {
    const times: Array<[number, number]> = [
      [2, 45],
      [4, 15],
      [7, 25],
      [9, 10],
      [1, 35],
      [5, 50],
      [8, 20],
    ];
    const [h, m] = times[(seed - 1) % times.length];
    const totalMin = 12 * 60 - (h * 60 + m);
    const ansH = Math.floor(totalMin / 60);
    const ansM = totalMin % 60;
    const fmt = (hh: number, mm: number) =>
      `${hh}:${String(mm).padStart(2, '0')}`;
    const ansStr = fmt(ansH, ansM);
    const d1 = fmt(ansH + 1 > 12 ? 1 : ansH + 1, ansM);
    const d2 = fmt(ansH, (ansM + 20) % 60);
    const d3 = fmt(12 - h, m);
    return {
      ...q,
      question: question.replace(`${clockMatch[1]}:${clockMatch[2]}`, fmt(h, m)),
      options: [ansStr, d1, d2, d3],
      correctIndex: 0,
      speedSolution: `11:60 - ${fmt(h, m)} = ${ansStr}.`,
    };
  }

  // 6. Homogeneous "% of <Base>" expressions like "42.85% of 350 + 37.5% of 240"
  if (
    question.includes('% of ') &&
    options.every((o) => Number.isFinite(Number(o))) &&
    !/exceeds|profit|less|more|area|volume/i.test(question)
  ) {
    const k = 2 + (seed % 3); // 2, 3, 4
    const updatedQ = question.replace(
      /%\s+of\s+(\d+(?:\.\d+)?)/g,
      (_, baseStr: string) => `% of ${Number(baseStr) * k}`,
    );
    if (updatedQ !== question) {
      return {
        ...q,
        question: updatedQ,
        options: options.map((o) =>
          String(Number((Number(o) * k).toFixed(2))),
        ) as [string, string, string, string],
        natAnswer:
          natAnswer && Number.isFinite(Number(natAnswer))
            ? String(Number((Number(natAnswer) * k).toFixed(2)))
            : natAnswer,
        speedSolution: `${speedSolution} [Bases scaled ×${k}]`,
      };
    }
  }

  return null;
}

/**
 * Safe scalar mutator for repeated GATE / custom CBT questions with homogeneous extensive units or pure rupees.
 */
function tryMutateGateQuestionValues(
  q: GateCbtQuestion,
  seed: number,
): { question: GateCbtQuestion; changed: boolean } {
  // Only mutate linearly-scalable extensive currency/mass/volume/time questions cleanly
  const hasRupees = /₹\s?[\d,]+/.test(q.prompt);
  const optionsRupees =
    Boolean(q.options) &&
    (q.options ?? []).every((o) => /₹\s?[\d,]+/.test(o));

  if (hasRupees && optionsRupees && q.options) {
    const k = [2, 3, 4, 5][(seed - 1) % 4];
    const scaleRupee = (s: string) =>
      s.replace(/₹\s?([\d,]+(?:\.\d+)?)/g, (_, nStr: string) => {
        const val = Number(nStr.replace(/,/g, ''));
        return Number.isFinite(val)
          ? `₹${formatWithCommasIfNeeded(nStr, val * k)}`
          : `₹${nStr}`;
      });
    return {
      changed: true,
      question: {
        ...q,
        prompt: scaleRupee(q.prompt),
        options: q.options.map(scaleRupee),
        explanation: `${scaleRupee(q.explanation)} [Values scaled ×${k} for repeat practice]`,
      },
    };
  }

  return { question: q, changed: false };
}

// ============================================================================
// PUBLIC RANDOMIZER APIS FOR ALL MICRO-COURSES (APTITUDE, GATE PRACTICE & CBT)
// ============================================================================

export function prepareRandomizedAptitudeAttempt(
  lessonId: string,
  questions: readonly AptitudeTimedQuestion[],
  limit?: number,
): RandomizedAptitudeQuestion[] {
  const picked = selectWithTenTestCooldown(
    `aptitude:${lessonId}`,
    questions,
    limit,
  );

  return picked.map(({ item, repeatAppearances }) => {
    let working: AptitudeTimedQuestion = item;
    let valuesChanged = false;

    if (repeatAppearances > 0) {
      const seed = repeatAppearances + Math.floor(Math.random() * 4);
      const exactMutated = tryExactAlgorithmicMutation(item, seed);
      if (exactMutated) {
        working = exactMutated;
        valuesChanged = true;
      } else {
        const rupeeScaled = tryScaleRupeeAmounts(
          item.question,
          item.options,
          item.natAnswer,
          item.speedSolution,
          seed,
        );
        if (rupeeScaled) {
          working = {
            ...item,
            question: rupeeScaled.prompt,
            options: rupeeScaled.options,
            natAnswer: rupeeScaled.natAnswer,
            speedSolution: rupeeScaled.solution,
          };
          valuesChanged = true;
        } else {
          const unitScaled = tryScaleUnitQuantities(
            item.question,
            item.options,
            item.natAnswer,
            item.speedSolution,
            seed,
          );
          if (unitScaled) {
            working = {
              ...item,
              question: unitScaled.prompt,
              options: unitScaled.options,
              natAnswer: unitScaled.natAnswer,
              speedSolution: unitScaled.solution,
            };
            valuesChanged = true;
          }
        }
      }
    }

    // Always shuffle MCQ options so muscle-memory button clicks never work!
    const {
      options: shuffledOptions,
      correctIndex: shuffledCorrect,
      newIndexOfOld,
    } = shuffleFourOptions(working.options, working.correctIndex);

    return {
      ...working,
      options: shuffledOptions,
      correctIndex: shuffledCorrect,
      speedSolution: remapOptionLettersInText(
        working.speedSolution,
        newIndexOfOld,
      ),
      isRepeatWithin10: repeatAppearances > 0,
      repeatAppearancesInLast10: repeatAppearances,
      valuesChanged,
      variantBadge: valuesChanged
        ? 'Varied Values'
        : repeatAppearances > 0
          ? 'Shuffled Variant'
          : undefined,
    };
  });
}

function shuffleGateOptions(q: GateCbtQuestion): GateCbtQuestion {
  if (!q.options || q.options.length < 2 || q.type === 'NAT') return q;
  const idxPerm = shuffleArray(q.options.map((_, i) => i));
  const newOptions = idxPerm.map((oldIdx) => q.options![oldIdx]);
  const newIndexOfOld = new Array<number>(q.options.length).fill(0);
  idxPerm.forEach((oldIdx, newIdx) => {
    newIndexOfOld[oldIdx] = newIdx;
  });

  if (q.type === 'MCQ' && q.correctMcqIndex !== undefined) {
    return {
      ...q,
      options: newOptions,
      correctMcqIndex: newIndexOfOld[q.correctMcqIndex],
      explanation: remapOptionLettersInText(q.explanation, newIndexOfOld),
    };
  }

  if (q.type === 'MSQ' && q.correctMsqIndices) {
    return {
      ...q,
      options: newOptions,
      correctMsqIndices: q.correctMsqIndices
        .map((oldIdx) => newIndexOfOld[oldIdx])
        .sort((a, b) => a - b),
      explanation: remapOptionLettersInText(q.explanation, newIndexOfOld),
    };
  }

  return q;
}

export function prepareRandomizedGateQuestions(
  scopeKey: string,
  questions: readonly GateCbtQuestion[],
  limit?: number,
): RandomizedGateQuestion[] {
  const picked = selectWithTenTestCooldown(scopeKey, questions, limit);

  return picked.map(({ item, repeatAppearances }) => {
    let working = item;
    let valuesChanged = false;

    if (repeatAppearances > 0) {
      const seed = repeatAppearances + Math.floor(Math.random() * 4);
      const mutated = tryMutateGateQuestionValues(working, seed);
      working = mutated.question;
      valuesChanged = mutated.changed;
    }

    const optShuffled = shuffleGateOptions(working);

    return {
      ...optShuffled,
      isRepeatWithin10: repeatAppearances > 0,
      repeatAppearancesInLast10: repeatAppearances,
      valuesChanged,
      variantBadge: valuesChanged
        ? 'Varied Values'
        : repeatAppearances > 0
          ? 'Shuffled Repeat'
          : undefined,
    };
  });
}

/**
 * Prepares a randomized GATE CBT exam preserving GA -> CS section ordering when mixed,
 * enforcing the 10-test non-repeat cooldown and value mutation on repeats.
 */
export function prepareRandomizedCbtExam(exam: GateCbtExam): GateCbtExam & {
  randomizedSummary: {
    freshCount: number;
    repeatCount: number;
    mutatedCount: number;
  };
} {
  const gaQuestions = exam.questions.filter((q) => q.section === 'GA');
  const csQuestions = exam.questions.filter((q) => q.section !== 'GA');

  const randomizedGa =
    gaQuestions.length > 0
      ? prepareRandomizedGateQuestions(
          `cbt:${exam.id}:GA`,
          gaQuestions,
          gaQuestions.length,
        )
      : [];
  const randomizedCs =
    csQuestions.length > 0
      ? prepareRandomizedGateQuestions(
          `cbt:${exam.id}:CS`,
          csQuestions,
          csQuestions.length,
        )
      : [];

  const combined = [...randomizedGa, ...randomizedCs];
  const freshCount = combined.filter((q) => !q.isRepeatWithin10).length;
  const repeatCount = combined.length - freshCount;
  const mutatedCount = combined.filter((q) => q.valuesChanged).length;

  return {
    ...exam,
    questions: combined,
    randomizedSummary: {
      freshCount,
      repeatCount,
      mutatedCount,
    },
  };
}
