export interface PlannerCourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  ltp: string;
  ciePattern: string;
  cie: number; // 0-50
  see: number; // 0-50
  desc: string;
  resources: Array<{ label: string; url: string }>;
}

export interface PastSemesterRecord {
  semester: number;
  sgpa: number;
  credits: number;
  completedAt?: string;
}

export interface SprintTaskSession {
  id: string;
  dayLabel: string;
  time: string;
  subjectCode: string;
  focus: string;
  tasks: string[];
  done: boolean;
}

export interface AcademicProfileConfig {
  college: string;
  department: string;
  startYear: number;
  endYear: number;
  currentSem: number;
  targetCgpa: number;
}

export interface GradeInfo {
  letter: 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'P' | 'F';
  gp: number;
  tier: 'high' | 'mid' | 'low';
}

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

  return {
    prevCredits,
    prevWeightedPoints,
    prevCgpa,
    combinedCredits,
    projectedCgpa,
  };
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

/**
 * Computes minimum SEE marks (0..50) needed per course to reach targetSgpa,
 * prioritizing higher-credit courses first when raising grade tiers.
 */
export function optimizeSeeForTargetSgpa(
  courses: PlannerCourse[],
  targetSgpa: number
): PlannerCourse[] {
  const clampedTarget = Math.min(10, Math.max(0, targetSgpa));
  // Start with a baseline pass/A-tier pass and iteratively raise high-credit courses until SGPA >= target
  const draft = courses.map((c) => {
    const baselineTotal = c.credits <= 2 ? 90 : 80;
    const see = Math.min(50, Math.max(20, baselineTotal - c.cie));
    return { ...c, see };
  });

  const thresholds = [40, 50, 55, 60, 70, 80, 90];
  let safety = 0;
  while (computeSemesterStats(draft).sgpa < clampedTarget && safety < 50) {
    safety++;
    // Pick the course with largest credit weight whose total can still reach the next grade tier with SEE <= 50
    let bestIdx = -1;
    let bestNextSee = 50;
    let bestScore = -1;

    for (let i = 0; i < draft.length; i++) {
      const c = draft[i];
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
    desc: 'OSI/TCP-IP, HTTP/DNS/SNMP, UDP/TCP, IPv4/IPv6 routing, CRC, DLC/MAC.',
    resources: [
      { label: 'Tanenbaum PDF', url: 'https://csc-knu.github.io/sys-prog/books/Andrew%20S.%20Tanenbaum%20-%20Computer%20Networks.pdf' },
      { label: 'NPTEL CN', url: 'https://onlinecourses.nptel.ac.in/noc22_cs19/preview' },
    ],
  },
  {
    id: 'CD',
    code: '23CS5PECPD',
    name: 'Compiler Design (Elective)',
    credits: 3,
    ltp: '3-0-0',
    ciePattern: '2 Internals (40) + AAT Lex/Yacc (10)',
    cie: 0,
    see: 40,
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
    desc: 'Research-paper implementation, working model reviews, and report.',
    resources: [],
  },
];

export const BMSCE_SEM5_SPRINT_PRESET: SprintTaskSession[] = [
  {
    id: 'd1s1',
    dayLabel: 'Day 1 · DEV & CD Sprint',
    time: '9:30 AM – 11:00 AM',
    subjectCode: 'DEV',
    focus: 'Unit 4: Visualizing Distributions',
    tasks: ['ECDF & Q-Q plots', 'Visualizing uncertainty & proportions', 'Multi-distribution plotting in Python'],
    done: false,
  },
  {
    id: 'd1s2',
    dayLabel: 'Day 1 · DEV & CD Sprint',
    time: '6:00 PM – 8:00 PM',
    subjectCode: 'CD',
    focus: 'Unit 4 & 5: ICG & Code Gen',
    tasks: ['Three-Address Code, Quadruples & Triples', 'DAGs and value numbering', 'Basic blocks, flow graphs & stack allocation'],
    done: false,
  },
  {
    id: 'd2s1',
    dayLabel: 'Day 2 · AI & OOM Sprint',
    time: '9:30 AM – 11:00 AM',
    subjectCode: 'AI',
    focus: 'Unit 4 & 5: FOL & Bayesian Nets',
    tasks: ['Unification, Forward/Backward Chaining & Resolution', 'Minimax & Alpha-Beta pruning', 'Bayes Rule & Bayesian Networks'],
    done: false,
  },
  {
    id: 'd2s2',
    dayLabel: 'Day 2 · AI & OOM Sprint',
    time: '6:00 PM – 8:00 PM',
    subjectCode: 'OOM',
    focus: 'Units 2, 3 & 5: UML & Patterns',
    tasks: ['Nested state diagrams & concurrency', 'Use case, sequence & activity diagrams', 'Forwarder-Receiver, Client-Dispatcher-Server, Pub-Sub'],
    done: false,
  },
  {
    id: 'd3s1',
    dayLabel: 'Day 3 · Labs, CN & Mini Project',
    time: '9:30 AM – 11:00 AM',
    subjectCode: 'CN',
    focus: 'Units 2–4: Transport, IP & DLL',
    tasks: ['TCP/UDP headers & congestion control', 'IPv4/IPv6 addressing & RIP routing', 'CRC polynomial division & MAC protocols'],
    done: false,
  },
  {
    id: 'd3s2',
    dayLabel: 'Day 3 · Labs, CN & Mini Project',
    time: '3:00 PM – 4:30 PM',
    subjectCode: 'BIS',
    focus: 'Bio-Inspired Python Algorithms',
    tasks: ['Dry run GA, PSO & ACO steps', 'Verify Cuckoo Search, GWO, PCA & GEA code'],
    done: false,
  },
  {
    id: 'd3s3',
    dayLabel: 'Day 3 · Labs, CN & Mini Project',
    time: '6:30 PM – 8:00 PM',
    subjectCode: 'CCO',
    focus: 'Competitive Coding Drills',
    tasks: ['Revise DP, Greedy, Backtracking, Topo Sort & MST', 'Practice fast I/O & edge-case checks'],
    done: false,
  },
];
