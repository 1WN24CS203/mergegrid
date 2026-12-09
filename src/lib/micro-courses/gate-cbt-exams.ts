import { GATE_MOCK_1_QUESTIONS } from './gate-cbt-bank-1';
import { GATE_MOCK_2_QUESTIONS } from './gate-cbt-bank-2';
import type { GateCbtExam, GateCbtQuestion } from './gate-cbt-types';

export * from './gate-cbt-types';
export { GATE_MOCK_1_QUESTIONS, GATE_MOCK_2_QUESTIONS };

const ALL_POOL: GateCbtQuestion[] = [...GATE_MOCK_1_QUESTIONS, ...GATE_MOCK_2_QUESTIONS];

function buildSubjectSprint(
  id: string,
  title: string,
  subtitle: string,
  badge: string,
  subjects: GateCbtQuestion['subject'][]
): GateCbtExam {
  const matched = ALL_POOL.filter((q) => subjects.includes(q.subject));
  const totalMarks = matched.reduce((acc, q) => acc + q.marks, 0);
  return {
    id,
    title,
    subtitle,
    badge,
    durationMinutes: Math.max(25, Math.round(totalMarks * 1.4)),
    totalMarks,
    questions: matched,
  };
}

export const GATE_CBT_EXAMS: GateCbtExam[] = [
  {
    id: 'gate-cbt-full-mock-1',
    title: 'GATE CSE 2027 · Full-Length Mock Exam #1',
    subtitle: 'Authentic 65-Question / 100-Mark / 180-Min TCS iON CBT pattern (10 GA + 55 CS: MCQ, MSQ & NAT).',
    badge: 'FULL CBT · 65 Qs · 100M',
    durationMinutes: 180,
    totalMarks: 100,
    questions: GATE_MOCK_1_QUESTIONS,
  },
  {
    id: 'gate-cbt-full-mock-2',
    title: 'GATE CSE 2027 · Full-Length Mock Exam #2',
    subtitle: 'Second full 65-Question / 100-Mark / 180-Min GATE CBT paper with fresh OS, DBMS, CN, TOC, Compiler & Math questions.',
    badge: 'FULL CBT · 65 Qs · 100M',
    durationMinutes: 180,
    totalMarks: 100,
    questions: GATE_MOCK_2_QUESTIONS,
  },
  buildSubjectSprint(
    'gate-cbt-sprint-systems',
    'Subject CBT #1 · Systems (OS + DBMS + CN)',
    'Combined Operating Systems, Databases & Computer Networks CBT sprint with virtual keypad NATs & MSQs.',
    'SYSTEMS CBT',
    ['Operating Systems', 'DBMS', 'Computer Networks']
  ),
  buildSubjectSprint(
    'gate-cbt-sprint-theory-hw',
    'Subject CBT #2 · Theory, Compilers, DL & COA',
    'Mixed TOC, Compiler Design, Digital Logic & Computer Organization CBT sprint.',
    'THEORY & HW CBT',
    ['TOC', 'Compiler Design', 'Digital Logic', 'COA']
  ),
  buildSubjectSprint(
    'gate-cbt-sprint-algo-cds',
    'Subject CBT #3 · C, Data Structures & Algorithms',
    'C recursion traces, trees/heaps/hashing, DP, greedy & graph algorithms CBT sprint.',
    'ALGO & C/DS CBT',
    ['C & Data Structures', 'Algorithms']
  ),
  buildSubjectSprint(
    'gate-cbt-sprint-math-ga',
    'Subject CBT #4 · Engg Math, Discrete Math & GA',
    'Probability, Linear Algebra, Graph Theory, Combinatorics & General Aptitude CBT sprint.',
    'MATH & GA CBT',
    ['General Aptitude', 'Engineering Math', 'Discrete Math']
  ),
];
