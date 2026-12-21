import type { GateCbtExam, GateCbtQuestion, GateSubTopic, GateTopicVideo } from '../gate-cbt-types';
import { ytPlaylist, ytVideo } from './helpers';
import { GA_SUBTOPICS } from './topics-ga';
import { ENGG_MATH_SUBTOPICS } from './topics-engg-math';
import { DISCRETE_MATH_SUBTOPICS } from './topics-discrete-math';
import { DIGITAL_LOGIC_SUBTOPICS } from './topics-digital-logic';
import { COA_SUBTOPICS } from './topics-coa';
import { CDS_SUBTOPICS } from './topics-cds';
import { ALGORITHMS_SUBTOPICS } from './topics-algorithms';
import { TOC_SUBTOPICS } from './topics-toc';
import { COMPILER_SUBTOPICS } from './topics-compiler-design';
import { OS_SUBTOPICS } from './topics-os';
import { DBMS_SUBTOPICS } from './topics-dbms';
import { CN_SUBTOPICS } from './topics-cn';

export * from './helpers';

export interface GateVerifiedMeta {
  sourceUrl: string;
  authorityTier: string;
  verifiedAt: string;
  customSubjectLabel?: string;
}

export interface GateTopicBank {
  id: string;
  slug: string;
  subject: GateCbtQuestion['subject'];
  title: string;
  description: string;
  videos: GateTopicVideo[];
  subTopics: GateSubTopic[];
  questions: GateCbtQuestion[];
  verifiedMeta?: GateVerifiedMeta;
}

function makeCourse(
  id: string,
  subject: GateCbtQuestion['subject'],
  title: string,
  description: string,
  videos: GateTopicVideo[],
  subTopics: GateSubTopic[]
): GateTopicBank {
  return {
    id,
    slug: id,
    subject,
    title,
    description,
    videos,
    subTopics,
    questions: subTopics.flatMap((t) => t.questions),
  };
}

export const GATE_TOPIC_BANKS: GateTopicBank[] = [
  makeCourse(
    'gate-topic-ga',
    'General Aptitude',
    'General Aptitude (Quant, Verbal & Logic)',
    '6 topics × 100+ GATE questions each: Number System & Logs, Percentages & Ratios, Speed/Work/Clocks, P&C/Probability, Verbal/Logic & Spatial/DI.',
    [
      ytPlaylist('GATE General Aptitude Complete Playlist (PrepFusion)', 'PrepFusion', 'PLgF7lRh8Xb_WWuQ39i48DruAyzb_voYYD'),
    ],
    GA_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-engg-math',
    'Engineering Math',
    'Engineering Mathematics',
    '5 topics × 100+ GATE questions each: Matrices & Determinants, Eigenvalues & Linear Systems, Limits & Calculus, Maxima/Integrals & Probability.',
    [
      ytVideo('Engineering Mathematics GATE Lecture (Dr. Gajendra Purohit)', 'Dr. Gajendra Purohit', 'Rms-kNWpaHE'),
      ytPlaylist('Discrete & Mathematical Foundations (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiH2wwES9vPWsEL6ipTaUSl3'),
    ],
    ENGG_MATH_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-discrete-math',
    'Discrete Math',
    'Discrete Mathematics & Graph Theory',
    '6 topics × 100+ GATE questions each: Logic, Sets & Relations, Posets & Groups, Combinatorics, Recurrences & Graph Theory.',
    [
      ytPlaylist('Discrete Mathematics Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiH2wwES9vPWsEL6ipTaUSl3'),
    ],
    DISCRETE_MATH_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-digital-logic',
    'Digital Logic',
    'Digital Logic',
    '5 topics × 100+ GATE questions each: Number Systems & Codes, Boolean Gates, K-Maps, Combinational (MUX/Adders) & Sequential Circuits.',
    [
      ytPlaylist('Digital Electronics Complete Course (Neso Academy)', 'Neso Academy', 'PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm'),
      ytVideo('Digital Electronics Introduction (Neso Academy)', 'Neso Academy', 'M0mx8S05v60'),
    ],
    DIGITAL_LOGIC_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-coa',
    'COA',
    'Computer Organization & Architecture',
    '5 topics × 100+ GATE questions each: ISA & Addressing, Control Unit & ALU, Pipelining & Hazards, Cache Memory & I/O/DMA.',
    [
      ytPlaylist('Computer Organization & Architecture (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiHMonh3G6QNKq53C6oNXGrX'),
    ],
    COA_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-c-ds',
    'C & Data Structures',
    'C Programming & Data Structures',
    '6 topics × 100+ GATE questions each: C Pointers & Arrays, Recursion, Stacks/Queues/LL, Binary Trees & BST, AVL & Heaps, Hashing & Graphs.',
    [
      ytPlaylist('Programming in C (Jenny’s Lectures)', 'Jenny’s Lectures', 'PLdo5W4Nhv31a8UcMN9-35ghv8qyFWD9_S'),
      ytPlaylist('Data Structures & Algorithms (Jenny’s Lectures)', 'Jenny’s Lectures', 'PLdo5W4Nhv31bbKJzrsKfMpo_grxuLl8LU'),
    ],
    CDS_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-algorithms',
    'Algorithms',
    'Design & Analysis of Algorithms',
    '6 topics × 100+ GATE questions each: Asymptotics & Master Theorem, Sorting & D&C, Greedy, Dynamic Programming, Graph Paths & NP-Completeness.',
    [
      ytPlaylist('Algorithms Complete Course (Abdul Bari)', 'Abdul Bari', 'PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O'),
      ytPlaylist('Design & Analysis of Algorithms (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiHcmS4i14bI0VrMbZTUvlTa'),
    ],
    ALGORITHMS_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-toc',
    'TOC',
    'Theory of Computation',
    '5 topics × 100+ GATE questions each: DFA/NFA & Regex, Pumping & Myhill-Nerode, CFG/CNF & PDA, CFL Closures & CYK, Turing Machines & Decidability.',
    [
      ytPlaylist('Theory of Computation (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiFM9Lj5G9G_76adtyb4ef7i'),
      ytPlaylist('Theory of Computation (Neso Academy)', 'Neso Academy', 'PLBlnK6fEyqRgp46KUv4ZY69yXmpwKOIev'),
    ],
    TOC_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-compiler-design',
    'Compiler Design',
    'Compiler Design',
    '6 topics × 100+ GATE questions each: Lexical Analysis, LL(1) & Left Recursion, LR/SLR/LALR/CLR Parsing, SDT, IR/Optimization & Runtime/Data-Flow Analysis.',
    [
      ytPlaylist('Compiler Design Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiEKtKSIHYusizkESC42diyc'),
    ],
    COMPILER_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-operating-systems',
    'Operating Systems',
    'Operating Systems',
    '7 topics × 100+ GATE questions each: Processes & fork(), CPU Scheduling, Semaphores, Deadlocks, Paging/TLB, Virtual Memory/Disk & File Systems/IPC.',
    [
      ytPlaylist('Operating System Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p'),
      ytPlaylist('Operating Systems Full Course (Neso Academy)', 'Neso Academy', 'PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O'),
    ],
    OS_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-dbms',
    'DBMS',
    'Database Management Systems',
    '6 topics × 100+ GATE questions each: ER & Relational Algebra, SQL & Joins, FDs & Candidate Keys, Normalization (BCNF/3NF), B/B+ Trees & Transactions.',
    [
      ytPlaylist('DBMS Complete GATE Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y'),
      ytPlaylist('SQL Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiHqU4HKL7-SITyuSIcD93id'),
    ],
    DBMS_SUBTOPICS
  ),
  makeCourse(
    'gate-topic-computer-networks',
    'Computer Networks',
    'Computer Networks',
    '6 topics × 100+ GATE questions each: Framing & Error Codes, CSMA/CD & ALOHA, IPv4/CIDR & Fragmentation, Routing, TCP/Congestion & Sliding Window.',
    [
      ytPlaylist('Computer Networks Complete Playlist (Gate Smashers)', 'Gate Smashers', 'PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_'),
      ytVideo('Introduction to Computer Networks (Neso Academy)', 'Neso Academy', 'VwN91x5i25g'),
    ],
    CN_SUBTOPICS
  ),
];

export const ALL_GATE_SUBTOPICS: GateSubTopic[] = GATE_TOPIC_BANKS.flatMap((c) => c.subTopics);

export const ALL_GATE_TOPIC_QUESTIONS: GateCbtQuestion[] = GATE_TOPIC_BANKS.flatMap((t) => t.questions);

import { prepareRandomizedGateQuestions } from '../question-randomizer';

export function buildTopicCbtExam(topic: GateTopicBank, limit?: number): GateCbtExam {
  const qs = prepareRandomizedGateQuestions(`gate-topic:${topic.slug}`, topic.questions, limit);
  const totalMarks = qs.reduce((s, q) => s + q.marks, 0);
  return {
    id: `gate-cbt-${topic.slug}-${qs.length}`,
    title: `${topic.title} · CBT Practice Exam (${qs.length} Qs)`,
    subtitle: `Randomized GATE CBT simulation covering ${topic.subject} (${qs.length} MCQ/MSQ/NAT questions, 10-test no-repeat rotation).`,
    badge: `${qs.length} Qs · ${totalMarks}M`,
    durationMinutes: Math.max(30, Math.round(qs.length * 2.5)),
    totalMarks,
    questions: qs,
  };
}

export function buildSubTopicCbtExam(subTopic: GateSubTopic, limit?: number): GateCbtExam {
  const qs = prepareRandomizedGateQuestions(`gate-subtopic:${subTopic.slug}`, subTopic.questions, limit);
  const totalMarks = qs.reduce((s, q) => s + q.marks, 0);
  return {
    id: `gate-cbt-${subTopic.slug}-${qs.length}`,
    title: `${subTopic.title} · Topic CBT (${qs.length} Qs)`,
    subtitle: `Randomized GATE CBT simulation strictly covering ${subTopic.title} in ${subTopic.subject} (10-test cooldown).`,
    badge: `${qs.length} Qs · ${totalMarks}M`,
    durationMinutes: Math.max(30, Math.round(qs.length * 2.5)),
    totalMarks,
    questions: qs,
  };
}
