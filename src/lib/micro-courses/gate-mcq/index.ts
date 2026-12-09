import type { GateCbtExam, GateCbtQuestion } from '../gate-cbt-types';
import { GATE_TOPIC_GA_QUESTIONS } from './ga';
import { GATE_TOPIC_ENGG_MATH_QUESTIONS } from './engg-math';
import { GATE_TOPIC_DISCRETE_MATH_QUESTIONS } from './discrete-math';
import { GATE_TOPIC_DIGITAL_LOGIC_QUESTIONS } from './digital-logic';
import { GATE_TOPIC_COA_QUESTIONS } from './coa';
import { GATE_TOPIC_CDS_QUESTIONS } from './c-ds';
import { GATE_TOPIC_ALGORITHMS_QUESTIONS } from './algorithms';
import { GATE_TOPIC_TOC_QUESTIONS } from './toc';
import { GATE_TOPIC_COMPILER_QUESTIONS } from './compiler-design';
import { GATE_TOPIC_OS_QUESTIONS } from './operating-systems';
import { GATE_TOPIC_DBMS_QUESTIONS } from './dbms';
import { GATE_TOPIC_CN_QUESTIONS } from './computer-networks';

export interface GateTopicBank {
  id: string;
  slug: string;
  subject: GateCbtQuestion['subject'];
  title: string;
  description: string;
  questions: GateCbtQuestion[];
}

export const GATE_TOPIC_BANKS: GateTopicBank[] = [
  {
    id: 'gate-topic-ga',
    slug: 'gate-topic-ga',
    subject: "General Aptitude",
    title: "General Aptitude (Quant, Verbal & Logic)",
    description: "100+ GATE General Aptitude questions: Percentages, Profit & Loss, Speed-Time, Ratios, Mixtures, Permutations, Probability, Clocks, Verbal & Logic.",
    questions: GATE_TOPIC_GA_QUESTIONS,
  },
  {
    id: 'gate-topic-engg-math',
    slug: 'gate-topic-engg-math',
    subject: "Engineering Math",
    title: "Engineering Mathematics",
    description: "100+ GATE Engg Math questions: Determinants, Rank, Eigenvalues, Trace, Limits, Derivatives, Integrals, Binomial, Poisson & Conditional Probability.",
    questions: GATE_TOPIC_ENGG_MATH_QUESTIONS,
  },
  {
    id: 'gate-topic-discrete-math',
    slug: 'gate-topic-discrete-math',
    subject: "Discrete Math",
    title: "Discrete Mathematics & Graph Theory",
    description: "100+ GATE Discrete Math questions: Propositional Logic, Sets, Relations, Posets, Inclusion-Exclusion, Pigeonhole, Recurrences & Graph Theory.",
    questions: GATE_TOPIC_DISCRETE_MATH_QUESTIONS,
  },
  {
    id: 'gate-topic-digital-logic',
    slug: 'gate-topic-digital-logic',
    subject: "Digital Logic",
    title: "Digital Logic",
    description: "100+ GATE Digital Logic questions: Base Conversions, Gray Code, Hamming Distance, 2s Complement, Booth’s Algorithm, MUX, Decoders & Counters.",
    questions: GATE_TOPIC_DIGITAL_LOGIC_QUESTIONS,
  },
  {
    id: 'gate-topic-coa',
    slug: 'gate-topic-coa',
    subject: "COA",
    title: "Computer Organization & Architecture",
    description: "100+ GATE COA questions: Cache Tag/Index/Offset, Cache Hit Simulation, TLB EMAT, Pipelines, Speedup, ISA Encoding & Addressing Modes.",
    questions: GATE_TOPIC_COA_QUESTIONS,
  },
  {
    id: 'gate-topic-c-ds',
    slug: 'gate-topic-c-ds',
    subject: "C & Data Structures",
    title: "C Programming & Data Structures",
    description: "100+ GATE C & DS questions: C Bitwise/Pointers, Recursion Traces, Postfix Eval, Stacks/Queues, Trees, AVL, Heaps & Hash Probing.",
    questions: GATE_TOPIC_CDS_QUESTIONS,
  },
  {
    id: 'gate-topic-algorithms',
    slug: 'gate-topic-algorithms',
    subject: "Algorithms",
    title: "Design & Analysis of Algorithms",
    description: "100+ GATE DAA questions: Asymptotics, Master Theorem, Inversions, Huffman, MCM, 0/1 Knapsack, LCS, Dijkstra, MST & NP-Completeness.",
    questions: GATE_TOPIC_ALGORITHMS_QUESTIONS,
  },
  {
    id: 'gate-topic-toc',
    slug: 'gate-topic-toc',
    subject: "TOC",
    title: "Theory of Computation",
    description: "100+ GATE TOC questions: Minimal DFAs, Regular Closures, Myhill-Nerode, Modulo Acceptors, CFG/CYK, PDA, Turing Machines & Decidability.",
    questions: GATE_TOPIC_TOC_QUESTIONS,
  },
  {
    id: 'gate-topic-compiler-design',
    slug: 'gate-topic-compiler-design',
    subject: "Compiler Design",
    title: "Compiler Design",
    description: "100+ GATE Compiler Design questions: Lexer Tokenization, Left Recursion, Operator Precedence, LL/LR Hierarchy, Basic Block Leaders & DAG CSE.",
    questions: GATE_TOPIC_COMPILER_QUESTIONS,
  },
  {
    id: 'gate-topic-operating-systems',
    slug: 'gate-topic-operating-systems',
    subject: "Operating Systems",
    title: "Operating Systems",
    description: "100+ GATE OS questions: fork() Trees, Semaphores, FCFS/SJF/SRTF/RR Scheduling, Banker’s Safety, FIFO/LRU Paging, Address Translation & Disk SCAN/SSTF.",
    questions: GATE_TOPIC_OS_QUESTIONS,
  },
  {
    id: 'gate-topic-dbms',
    slug: 'gate-topic-dbms',
    subject: "DBMS",
    title: "Database Management Systems",
    description: "100+ GATE DBMS questions: Joins, SQL GROUP BY/HAVING, B+ Tree Capacity, FD Closures, Candidate Keys, 2NF/3NF/BCNF & Conflict Serializability.",
    questions: GATE_TOPIC_DBMS_QUESTIONS,
  },
  {
    id: 'gate-topic-computer-networks',
    slug: 'gate-topic-computer-networks',
    subject: "Computer Networks",
    title: "Computer Networks",
    description: "100+ GATE CN questions: CIDR Subnets, IPv4 Fragmentation, Selective Repeat, Bit Stuffing, Token Bucket, TCP Congestion & Hamming Syndrome.",
    questions: GATE_TOPIC_CN_QUESTIONS,
  }
];

export const ALL_GATE_TOPIC_QUESTIONS: GateCbtQuestion[] = GATE_TOPIC_BANKS.flatMap((t) => t.questions);

export function buildTopicCbtExam(topic: GateTopicBank, limit?: number): GateCbtExam {
  const qs = limit ? topic.questions.slice(0, limit) : topic.questions;
  const totalMarks = qs.reduce((s, q) => s + q.marks, 0);
  return {
    id: `gate-cbt-${topic.slug}-${qs.length}`,
    title: `${topic.title} · CBT Practice Exam (${qs.length} Qs)`,
    subtitle: `Timed GATE CBT simulation strictly covering ${topic.subject} (${qs.length} MCQ/MSQ/NAT questions).`,
    badge: `${qs.length} Qs · ${totalMarks}M`,
    durationMinutes: Math.max(30, Math.round(qs.length * 2.5)),
    totalMarks,
    questions: qs,
  };
}
