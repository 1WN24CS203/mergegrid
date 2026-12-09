export type IterationTrackId =
  | 'linear-scans'
  | 'index-shift-mutation'
  | 'frequency-cyclic-index'
  | 'two-pointers'
  | 'sliding-window'
  | 'prefix-kadane-diff'
  | 'monotonic-binary-search'
  | 'nested-matrix-intervals';

export interface CourseProblem {
  id: string;
  order: number;
  slug: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  moduleId: IterationTrackId;
  iterationTag: string;
  description: string;
  examples: Array<{
    input: string;
    output: string;
    explanation?: string;
  }>;
  constraints: string[];
}

export interface CourseModule {
  id: IterationTrackId;
  order: number;
  title: string;
  iterationFocus: string;
  problemCount: number;
}

export interface MicroCourse {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  totalProblems: number;
  modules: CourseModule[];
  problems: CourseProblem[];
}
