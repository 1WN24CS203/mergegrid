export interface PlannerCourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  ltp: string;
  ciePattern: string;
  cie: number; // 0-50
  see: number; // 0-50
  isElective: boolean;
  included: boolean;
  examDate: string; // YYYY-MM-DD or ''
  attendedClasses: number;
  totalClasses: number;
  desc: string;
  resources: Array<{ label: string; url: string }>;
}

export interface PastSubjectGrade {
  code: string;
  name: string;
  credits: number;
  grade: 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'P' | 'F';
  gp: number;
}

export interface PastSemesterRecord {
  semester: number;
  sgpa: number;
  credits: number;
  completedAt?: string;
  subjects: PastSubjectGrade[];
}

export interface ClassSlot {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  startTime: string;
  endTime: string;
  subjectCode: string;
}

export interface PersonalBlock {
  id: string;
  day: 'Daily' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  startTime: string;
  endTime: string;
  label: string;
}

export type PrepWeightingMode = 'balanced' | 'exam-first' | 'credit-heavy' | 'cie-gap';

export interface GeneratedPrepSession {
  id: string;
  weekIndex: number; // 0 = Week 1, 1 = Week 2, ...
  date: string;
  dayName: string;
  slot: string;
  subjectCode: string;
  subjectName: string;
  priorityNote: string;
  done: boolean;
}

export interface AcademicProfileConfig {
  college: string;
  department: string;
  startYear: number;
  endYear: number;
  currentSem: number;
  targetCgpa: number;
  creditPattern: string; // Persisted across semesters (e.g. 'CIE 50 + SEE 50')
  semStartDate: string;
  semEndDate: string;
}

export interface GradeInfo {
  letter: 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'P' | 'F';
  gp: number;
  tier: 'high' | 'mid' | 'low';
}

export const GRADE_POINTS: Record<GradeInfo['letter'], number> = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  P: 4,
  F: 0,
};

export function getGradeForMarks(total: number): GradeInfo {
  if (total >= 90) return { letter: 'O', gp: 10, tier: 'high' };
  if (total >= 80) return { letter: 'A+', gp: 9, tier: 'high' };
  if (total >= 70) return { letter: 'A', gp: 8, tier: 'mid' };
  if (total >= 60) return { letter: 'B+', gp: 7, tier: 'mid' };
  if (total >= 55) return { letter: 'B', gp: 6, tier: 'mid' };
  if (total >= 50) return { letter: 'C', gp: 5, tier: 'low' };
  if (total >= 40) return { letter: 'P', gp: 4, tier: 'low' };
  return { letter: 'F', gp: 0, tier: 'low' };
}

export function computeSemesterStats(courses: PlannerCourse[]) {
  let totalCredits = 0;
  let totalCreditPoints = 0;
  for (const c of courses) {
    if (!c.included) continue;
    const total = Math.min(100, Math.max(0, (Number(c.cie) || 0) + (Number(c.see) || 0)));
    const { gp } = getGradeForMarks(total);
    const cr = Math.max(0, Number(c.credits) || 0);
    totalCredits += cr;
    totalCreditPoints += cr * gp;
  }
  const sgpa = totalCredits > 0 ? totalCreditPoints / totalCredits : 0;
  return { totalCredits, totalCreditPoints, sgpa };
}

export function computeCumulativeCgpa(
  pastSemesters: PastSemesterRecord[],
  currentSemSgpa: number,
  currentSemCredits: number
) {
  let prevCredits = 0;
  let prevWeightedPoints = 0;
  for (const s of pastSemesters) {
    const cr = Math.max(0, Number(s.credits) || 0);
    const sg = Math.min(10, Math.max(0, Number(s.sgpa) || 0));
    prevCredits += cr;
    prevWeightedPoints += cr * sg;
  }
  const prevCgpa = prevCredits > 0 ? prevWeightedPoints / prevCredits : 0;
  const combinedCredits = prevCredits + currentSemCredits;
  const projectedCgpa =
    combinedCredits > 0
      ? (prevWeightedPoints + currentSemSgpa * currentSemCredits) / combinedCredits
      : 0;

  return { prevCredits, prevWeightedPoints, prevCgpa, combinedCredits, projectedCgpa };
}

export function computeRequiredCurrentSgpa(
  targetCgpa: number,
  prevWeightedPoints: number,
  prevCredits: number,
  currentSemCredits: number
): number | null {
  if (currentSemCredits <= 0) return null;
  const totalCredits = prevCredits + currentSemCredits;
  return (targetCgpa * totalCredits - prevWeightedPoints) / currentSemCredits;
}

export function optimizeSeeForTargetSgpa(
  courses: PlannerCourse[],
  targetSgpa: number
): PlannerCourse[] {
  const clampedTarget = Math.min(10, Math.max(0, targetSgpa));
  const draft = courses.map((c) => {
    if (!c.included) return c;
    const baselineTotal = c.credits <= 2 ? 90 : 80;
    const see = Math.min(50, Math.max(20, baselineTotal - c.cie));
    return { ...c, see };
  });

  const thresholds = [40, 50, 55, 60, 70, 80, 90];
  let safety = 0;
  while (computeSemesterStats(draft).sgpa < clampedTarget && safety < 60) {
    safety++;
    let bestIdx = -1;
    let bestNextSee = 50;
    let bestScore = -1;

    for (let i = 0; i < draft.length; i++) {
      const c = draft[i];
      if (!c.included) continue;
      const curTotal = c.cie + c.see;
      const nextThreshold = thresholds.find((t) => t > curTotal);
      if (!nextThreshold) continue;
      const neededSee = nextThreshold - c.cie;
      if (neededSee > 50) continue;
      const marginalGainPerMark = c.credits / Math.max(1, neededSee - c.see);
      if (marginalGainPerMark > bestScore) {
        bestScore = marginalGainPerMark;
        bestIdx = i;
        bestNextSee = neededSee;
      }
    }

    if (bestIdx === -1) break;
    draft[bestIdx] = { ...draft[bestIdx], see: Math.max(draft[bestIdx].see, bestNextSee) };
  }

  return draft;
}

export function parseGradeCardText(rawText: string): {
  subjects: PastSubjectGrade[];
  sgpa: number;
  credits: number;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const subjects: PastSubjectGrade[] = [];

  for (const line of lines) {
    const parts = line
      .split(/[,\t|;]+/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 4) {
      const code = parts[0].toUpperCase();
      const name = parts[1];
      const credits = Math.min(20, Math.max(1, Number(parts[2]) || 0));
      const rawGrade = parts[3].toUpperCase();
      let grade: GradeInfo['letter'] | null = null;
      if (rawGrade in GRADE_POINTS) {
        grade = rawGrade as GradeInfo['letter'];
      } else if (!Number.isNaN(Number(rawGrade))) {
        grade = getGradeForMarks(Number(rawGrade)).letter;
      }
      if (code && name && credits > 0 && grade) {
        subjects.push({
          code,
          name,
          credits,
          grade,
          gp: GRADE_POINTS[grade],
        });
      }
    }
  }

  const totalCredits = subjects.reduce((acc, s) => acc + s.credits, 0);
  const totalPoints = subjects.reduce((acc, s) => acc + s.credits * s.gp, 0);
  const sgpa = totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0;
  return { subjects, sgpa, credits: totalCredits };
}

export interface ScheduleGenerationOptions {
  weighting?: PrepWeightingMode;
  excludedDays?: string[]; // e.g. ['Sun']
  weekIndex?: number;      // 0 = Week 1, 1 = Week 2, etc.
}

export function generatePersonalizedPrepSchedule(
  courses: PlannerCourse[],
  semStartDate: string,
  semEndDate: string,
  classSlots: ClassSlot[],
  personalBlocks: PersonalBlock[],
  options: ScheduleGenerationOptions = {}
): GeneratedPrepSession[] {
  const activeCourses = courses.filter((c) => c.included);
  if (activeCourses.length === 0) return [];

  const weighting = options.weighting ?? 'balanced';
  const excludedSet = new Set(options.excludedDays ?? []);
  const weekIndex = Math.max(0, options.weekIndex ?? 0);

  const today = new Date();
  const baseStart = semStartDate ? new Date(`${semStartDate}T00:00:00`) : today;
  const effectiveAnchor = baseStart > today ? baseStart : today;
  const weekStart = new Date(effectiveAnchor.getTime() + weekIndex * 7 * 86400000);
  const end = semEndDate
    ? new Date(`${semEndDate}T23:59:59`)
    : new Date(weekStart.getTime() + 13 * 86400000);

  // Rank courses based on user-selected weighting mode
  const ranked = [...activeCourses].sort((a, b) => {
    if (weighting === 'exam-first') {
      if (a.examDate && b.examDate && a.examDate !== b.examDate) return a.examDate.localeCompare(b.examDate);
      if (a.examDate && !b.examDate) return -1;
      if (!a.examDate && b.examDate) return 1;
      return b.credits - a.credits;
    }
    if (weighting === 'credit-heavy') {
      if (b.credits !== a.credits) return b.credits - a.credits;
      return a.cie - b.cie;
    }
    if (weighting === 'cie-gap') {
      if (a.cie !== b.cie) return a.cie - b.cie;
      return b.credits - a.credits;
    }
    // balanced
    if (a.examDate && b.examDate && a.examDate !== b.examDate) return a.examDate.localeCompare(b.examDate);
    return b.credits * 12 - b.cie - (a.credits * 12 - a.cie);
  });

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
  const candidateWindows = [
    { label: '07:00 – 08:30', start: '07:00', end: '08:30' },
    { label: '17:30 – 19:00', start: '17:30', end: '19:00' },
    { label: '20:00 – 21:30', start: '20:00', end: '21:30' },
  ];

  const overlaps = (aStart: string, aEnd: string, bStart: string, bEnd: string) =>
    aStart < bEnd && bStart < aEnd;

  const schedule: GeneratedPrepSession[] = [];
  let courseCursor = weekIndex * 3;

  for (let d = 0; d < 7; d++) {
    const dt = new Date(weekStart.getTime() + d * 86400000);
    if (semEndDate && dt > end) break;
    const dayShort = dayNames[dt.getDay()];
    if (excludedSet.has(dayShort)) continue;

    const iso = dt.toISOString().slice(0, 10);
    const busyClasses = classSlots.filter((cs) => cs.day === dayShort);
    const busyPersonal = personalBlocks.filter(
      (pb) => pb.day === 'Daily' || pb.day === dayShort
    );

    const freeWindows = candidateWindows.filter(
      (w) =>
        !busyClasses.some((c) => overlaps(w.start, w.end, c.startTime, c.endTime)) &&
        !busyPersonal.some((p) => overlaps(w.start, w.end, p.startTime, p.endTime))
    );

    const windowsToUse = freeWindows.length > 0 ? freeWindows.slice(0, 2) : [candidateWindows[2]];

    for (const win of windowsToUse) {
      const course = ranked[courseCursor % ranked.length];
      courseCursor++;
      schedule.push({
        id: `prep-w${weekIndex}-${iso}-${win.start}-${course.code}`,
        weekIndex,
        date: iso,
        dayName: dayShort,
        slot: win.label,
        subjectCode: course.code,
        subjectName: course.name,
        priorityNote: course.examDate
          ? `Exam ${course.examDate} · ${course.credits} cr`
          : `${course.credits} cr · CIE ${course.cie}/50`,
        done: false,
      });
    }
  }

  return schedule;
}

export const BMSCE_SEM5_CSE_PRESET: PlannerCourse[] = [
  {
    id: 'OOM',
    code: '23CS5PCOOM',
    name: 'Object Oriented Modelling',
    credits: 3,
    ltp: '2-0-1',
    ciePattern: 'Internals (20) + Quiz (5) + Lab (25)',
    cie: 0,
    see: 40,
    isElective: false,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'Class, State & Interaction Modeling, Domain/Application Analysis, Design Patterns.',
    resources: [
      { label: 'NPTEL OOAD', url: 'https://archive.nptel.ac.in/courses/106105/106105153/' },
      { label: 'Coursera OOD', url: 'https://www.coursera.org/learn/object-oriented-design' },
    ],
  },
  {
    id: 'DEV',
    code: '23CS5PCDEV',
    name: 'Data Exploration & Visualization',
    credits: 3,
    ltp: '2-1-0',
    ciePattern: 'Internals (40) + AAT (10)',
    cie: 0,
    see: 40,
    isElective: false,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'EDA steps, data transformation, descriptive stats, TSA, ECDF/Q-Q plots, Pandas.',
    resources: [
      { label: 'Coursera Viz', url: 'https://www.coursera.org/articles/data-visualization' },
      { label: 'edX Data Viz', url: 'https://www.edx.org/course/data-science-visualization' },
    ],
  },
  {
    id: 'AI',
    code: '23CS5PCAIN',
    name: 'Artificial Intelligence',
    credits: 4,
    ltp: '3-0-1',
    ciePattern: 'Internals (20) + Quiz (5) + Lab (25)',
    cie: 0,
    see: 40,
    isElective: false,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'Agents, informed search (A*), FOL inference, Alpha-Beta pruning, Bayesian Networks.',
    resources: [
      { label: 'NPTEL AI', url: 'https://nptel.ac.in/courses/106105/106105077/' },
      { label: 'Udacity KBAI', url: 'https://www.udacity.com/course/knowledge-based-ai-cognitive-systems--ud409' },
    ],
  },
  {
    id: 'CN',
    code: '25CS5PCCON',
    name: 'Computer Networks',
    credits: 4,
    ltp: '3-0-1',
    ciePattern: 'Internals (20) + Quiz (5) + Lab (25)',
    cie: 0,
    see: 40,
    isElective: false,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'OSI/TCP-IP, HTTP/DNS/SNMP, UDP/TCP, IPv4/IPv6 routing, CRC, DLC/MAC.',
    resources: [
      { label: 'Tanenbaum PDF', url: 'https://csc-knu.github.io/sys-prog/books/Andrew%20S.%20Tanenbaum%20-%20Computer%20Networks.pdf' },
      { label: 'NPTEL CN', url: 'https://onlinecourses.nptel.ac.in/noc22_cs19/preview' },
    ],
  },
  {
    id: 'CD',
    code: '23CS5PECPD',
    name: 'Compiler Design (Program Elective)',
    credits: 3,
    ltp: '3-0-0',
    ciePattern: '2 Internals (40) + AAT Lex/Yacc (10)',
    cie: 0,
    see: 40,
    isElective: true,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'Lexical & LR parsing, SDD/SDT, Three-Address Code, DAGs, code generation.',
    resources: [
      { label: 'Douglas Thain PDF', url: 'https://www3.nd.edu/~dthain/compilerbook/compilerbook.pdf' },
      { label: 'NPTEL CD', url: 'https://onlinecourses.nptel.ac.in/noc21_cs07/preview' },
    ],
  },
  {
    id: 'EVS',
    code: '23CV5HSEVS',
    name: 'Environmental Studies',
    credits: 1,
    ltp: '1-0-0',
    ciePattern: 'Avg of 2 CIEs (25M each) · SEE: 50M Pattern',
    cie: 0,
    see: 45,
    isElective: false,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'Ecosystems, natural & energy resources, pollution control, climate policy.',
    resources: [],
  },
  {
    id: 'BIS',
    code: '23CS5BSBIS',
    name: 'Bio Inspired Systems',
    credits: 1,
    ltp: '0-0-1',
    ciePattern: 'Cont. Eval (10) + Record (5) + Lab Test (35)',
    cie: 0,
    see: 45,
    isElective: false,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'Python implementations: GA, PSO, ACO, Cuckoo Search, Grey Wolf Optimizer.',
    resources: [
      { label: 'Udemy Bio-AI', url: 'https://www.udemy.com/course/bio-inspired-artificial-intelligence-algorithms-for-optimization/' },
    ],
  },
  {
    id: 'CCO',
    code: '23CS5AECCO',
    name: 'Competitive Coding',
    credits: 1,
    ltp: '0-0-1',
    ciePattern: 'Regular Lab (15) + Test (35)',
    cie: 0,
    see: 45,
    isElective: false,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'DSA problem solving, DP, Greedy, Backtracking, Graphs & MST.',
    resources: [
      { label: 'NPTEL CP', url: 'https://onlinecourses.nptel.ac.in/noc22_cs59/preview' },
    ],
  },
  {
    id: 'MP',
    code: '23CS5PWMIP',
    name: 'Mini Project',
    credits: 2,
    ltp: '0-0-2',
    ciePattern: '3 Reviews (100M scaled to 50)',
    cie: 0,
    see: 45,
    isElective: false,
    included: true,
    examDate: '',
    attendedClasses: 0,
    totalClasses: 0,
    desc: 'Research-paper implementation, working model reviews, and report.',
    resources: [],
  },
];

export const BMSCE_CSE_SCHEME: Record<number, PlannerCourse[]> = {
  3: [
    { id: 'ds', code: '23CS3PCDSC', name: 'Data Structures & Applications', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Stacks, queues, linked lists, trees, graphs, hashing.', resources: [] },
    { id: 'ddco', code: '23CS3PCDCO', name: 'Digital Design & Computer Organization', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Combinational/sequential circuits, ALU, pipelining.', resources: [] },
    { id: 'os', code: '23CS3PCOPS', name: 'Operating Systems', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Processes, scheduling, synchronization, deadlocks, memory.', resources: [] },
    { id: 'oops', code: '23CS3PCOOP', name: 'Object Oriented Programming with Java', credits: 3, ltp: '2-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Classes, inheritance, interfaces, exceptions, collections.', resources: [] },
    { id: 'math3', code: '23MA3BSMAT', name: 'Discrete Mathematics & Statistics', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Logic, relations, graph theory, probability distributions.', resources: [] },
  ],
  4: [
    { id: 'ada', code: '23CS4PCADA', name: 'Analysis & Design of Algorithms', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Divide & conquer, greedy, DP, backtracking, NP-completeness.', resources: [] },
    { id: 'dbms', code: '23CS4PCDBM', name: 'Database Management Systems', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'ER modeling, relational algebra, SQL, normalization, transactions.', resources: [] },
    { id: 'mc', code: '23CS4PCMIC', name: 'Microcontrollers & Embedded Systems', credits: 3, ltp: '2-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'ARM architecture, interrupts, timers, interfacing.', resources: [] },
    { id: 'cp4', code: '23BS4AECPP', name: 'Competitive Programming Practice (C/C++)', credits: 1, ltp: '0-0-1', ciePattern: 'Lab (50) + SEE (50)', cie: 0, see: 45, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Pointers, structs, linked lists, OOP & STL drills.', resources: [] },
  ],
  5: BMSCE_SEM5_CSE_PRESET,
  6: [
    { id: 'ml6', code: '23CS6PCMLG', name: 'Machine Learning', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Supervised/unsupervised learning, SVMs, neural networks, evaluation.', resources: [] },
    { id: 'se6', code: '23CS6PCSEG', name: 'Software Engineering & Testing', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'SDLC, agile, testing strategies, CI/CD, metrics.', resources: [] },
    { id: 'cc6', code: '23CS6PECLC', name: 'Cloud Computing (Program Elective)', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: true, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Virtualization, containers, distributed storage, serverless.', resources: [] },
    { id: 'mp6', code: '23CS6PWMIP', name: 'Major Project Phase I', credits: 2, ltp: '0-0-2', ciePattern: 'Reviews (50) + Viva (50)', cie: 0, see: 45, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Problem formulation, literature survey, architecture prototype.', resources: [] },
  ],
};

export const GENERIC_20CR_TEMPLATE: PlannerCourse[] = [
  { id: 'gen-1', code: 'CORE-101', name: 'Core Subject I', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: '4-credit core theory + lab course.', resources: [] },
  { id: 'gen-2', code: 'CORE-102', name: 'Core Subject II', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: '4-credit core theory + lab course.', resources: [] },
  { id: 'gen-3', code: 'CORE-103', name: 'Core Subject III', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: '3-credit core theory course.', resources: [] },
  { id: 'gen-4', code: 'CORE-104', name: 'Core Subject IV', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: '3-credit core theory course.', resources: [] },
  { id: 'gen-5', code: 'ELEC-105', name: 'Program Elective', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: true, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: '3-credit department elective.', resources: [] },
  { id: 'gen-6', code: 'LAB-106', name: 'Integrated Lab / Mini Project', credits: 2, ltp: '0-0-2', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 45, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: '2-credit practical / project evaluation.', resources: [] },
  { id: 'gen-7', code: 'AEC-107', name: 'Ability Enhancement / Seminar', credits: 1, ltp: '0-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 45, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: '1-credit skill / enhancement lab.', resources: [] },
];

export const CURRICULUM_TEMPLATES: Array<{
  id: string;
  label: string;
  courses: PlannerCourse[];
}> = [
  { id: 'bmsce-cse-3', label: 'BMSCE CSE · Sem 3 (17 cr)', courses: BMSCE_CSE_SCHEME[3] },
  { id: 'bmsce-cse-4', label: 'BMSCE CSE · Sem 4 (12 cr)', courses: BMSCE_CSE_SCHEME[4] },
  { id: 'bmsce-cse-5', label: 'BMSCE CSE · Sem 5 (22 cr)', courses: BMSCE_CSE_SCHEME[5] },
  { id: 'bmsce-cse-6', label: 'BMSCE CSE · Sem 6 (12 cr)', courses: BMSCE_CSE_SCHEME[6] },
  { id: 'generic-20', label: 'Generic Engineering · 20 cr', courses: GENERIC_20CR_TEMPLATE },
];

export function getSchemeCoursesForSemester(
  college: string,
  department: string,
  sem: number,
  creditPattern?: string
): { found: boolean; label: string; courses: PlannerCourse[] } {
  const isBmsce = /bms|bmsce/i.test(college);
  const isCse = /\bcse\b|computer\s*science/i.test(department);

  if (isBmsce && isCse && BMSCE_CSE_SCHEME[sem]) {
    return {
      found: true,
      label: `BMSCE ${department.toUpperCase()} Semester ${sem} Scheme`,
      courses: BMSCE_CSE_SCHEME[sem].map((c) => ({
        ...c,
        ciePattern: creditPattern || c.ciePattern,
        cie: 0,
        see: c.credits <= 2 ? 45 : 40,
        examDate: '',
        attendedClasses: 0,
        totalClasses: 0,
      })),
    };
  }

  return {
    found: false,
    label: 'No exact pre-loaded scheme for this semester',
    courses: [],
  };
}
