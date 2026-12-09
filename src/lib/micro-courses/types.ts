export type IterationTrackId =
  | 'linear-scans'
  | 'index-shift-mutation'
  | 'frequency-cyclic-index'
  | 'two-pointers'
  | 'sliding-window'
  | 'prefix-kadane-diff'
  | 'monotonic-binary-search'
  | 'nested-matrix-intervals'
  | 'linear-jump-exponential'
  | 'binary-search-bounds'
  | 'bitonic-peak-parity'
  | 'rotated-circular-search'
  | 'answer-space-binary-search-1'
  | 'answer-space-binary-search-2'
  | 'multi-array-order-search'
  | 'matrix-2d-search';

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
