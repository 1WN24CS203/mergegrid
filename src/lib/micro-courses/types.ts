export type IterationTrackId = string;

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
  starterCode?: Record<string, string>;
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
  kind?: 'series' | 'challenge' | 'java-special';
  programId?: 'dsa-root-to-high' | 'gate-cse-2027';
  subCourseId?: 'data-structures' | 'gate-core';
  subCourseTitle?: string;
  topicsCovered?: string[];
  totalProblems: number;
  modules: CourseModule[];
  problems: CourseProblem[];
}
