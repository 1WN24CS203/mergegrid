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
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  subjectCode: string;
}

export interface PersonalBlock {
  id: string;
  day: 'Daily' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  startTime: string;
  endTime: string;
  label: string;
}

export interface GeneratedPrepSession {
  id: string;
  date: string; // YYYY-MM-DD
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
  semStartDate: string; // YYYY-MM-DD
  semEndDate: string;   // YYYY-MM-DD (Last exam date)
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

/**
 * Parses pasted/uploaded grade card CSV or plain text lines into PastSubjectGrade[] + SGPA/credits.
 * Supports formats like:
 *   23CS5PCAIN, Artificial Intelligence, 4, O
 *   23CS5PCAIN | Artificial Intelligence | 4 | A+
 *   23CS5PCAIN Artificial Intelligence 4 88
 */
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

/**
 * Generates a personalized study schedule from exact semester dates,
 * free hours after class + personal timetables, exam dates, and credit/CIE priority.
 */
export function generatePersonalizedPrepSchedule(
  courses: PlannerCourse[],
  semStartDate: string,
  semEndDate: string,
  classSlots: ClassSlot[],
  personalBlocks: PersonalBlock[],
  daysToGenerate = 7
): GeneratedPrepSession[] {
  const activeCourses = courses.filter((c) => c.included);
  if (activeCourses.length === 0) return [];

  const today = new Date();
  const start = semStartDate ? new Date(`${semStartDate}T00:00:00`) : today;
  const effectiveStart = start > today ? start : today;
  const end = semEndDate ? new Date(`${semEndDate}T23:59:59`) : new Date(effectiveStart.getTime() + 14 * 86400000);
  const totalDays = Math.max(1, Math.min(daysToGenerate, Math.ceil((end.getTime() - effectiveStart.getTime()) / 86400000) + 1));

  // Rank courses by nearest exam date, credit weight, and lowest CIE
  const ranked = [...activeCourses].sort((a, b) => {
    if (a.examDate && b.examDate && a.examDate !== b.examDate) {
      return a.examDate.localeCompare(b.examDate);
    }
    if (a.examDate && !b.examDate) return -1;
    if (!a.examDate && b.examDate) return 1;
    const scoreA = a.credits * 12 - a.cie;
    const scoreB = b.credits * 12 - b.cie;
    return scoreB - scoreA;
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
  let courseCursor = 0;

  for (let d = 0; d < totalDays; d++) {
    const dt = new Date(effectiveStart.getTime() + d * 86400000);
    const iso = dt.toISOString().slice(0, 10);
    const dayShort = dayNames[dt.getDay()];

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
        id: `prep-${iso}-${win.start}-${course.code}`,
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
