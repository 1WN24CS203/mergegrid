export type GateQuestionType = 'MCQ' | 'MSQ' | 'NAT';
export type GateSectionId = 'GA' | 'CS';

export interface GateCbtQuestion {
  id: string;
  section: GateSectionId;
  subject:
    | 'General Aptitude'
    | 'Engineering Math'
    | 'Discrete Math'
    | 'Digital Logic'
    | 'COA'
    | 'C & Data Structures'
    | 'Algorithms'
    | 'TOC'
    | 'Compiler Design'
    | 'Operating Systems'
    | 'DBMS'
    | 'Computer Networks';
  type: GateQuestionType;
  marks: 1 | 2;
  prompt: string;
  codeSnippet?: string;
  options?: string[];
  correctMcqIndex?: number;
  correctMsqIndices?: number[];
  correctNatValue?: number;
  natTolerance?: number;
  explanation: string;
  topicId?: string;
  topicTitle?: string;
}

export interface GateTopicVideo {
  label: string;
  channel: string;
  youtubeUrl: string;
  embedUrl: string;
}

export interface GateSubTopic {
  id: string;
  slug: string;
  courseId: string;
  subject: GateCbtQuestion['subject'];
  order: number;
  title: string;
  description: string;
  syllabusTags: string[];
  videos: GateTopicVideo[];
  questions: GateCbtQuestion[];
}

export interface GateCbtExam {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  durationMinutes: number;
  totalMarks: number;
  questions: GateCbtQuestion[];
}

export interface GateCbtAttemptRecord {
  examId: string;
  examTitle: string;
  submittedAt: string;
  score: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  unattemptedCount: number;
  timeTakenSec: number;
}
