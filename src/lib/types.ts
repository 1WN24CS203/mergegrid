export type UserRole = 'member' | 'project_lead' | 'contest_organizer' | 'moderator' | 'admin';

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  headline?: string | null;
  bio: string | null;
  college: string | null;
  identity_key?: string | null;
  identity_key_changed_at?: string | null;
  github_url: string | null;
  linkedin_url?: string | null;
  portfolio_url: string | null;
  skills: string[];
  role: UserRole;
  reputation_points: number;
  problems_solved: number;
  current_streak: number;
  longest_streak: number;
  is_flagged_for_ai?: boolean;
  ai_flags_count?: number;
  created_at: string;
  updated_at: string;
}

export interface TestOrganizer {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string;
  hasApprovedDismissal: boolean;
  votedAt?: string;
}

export interface ProctorIncident {
  id: string;
  contestId: string;
  contestTitle: string;
  candidateId: string;
  candidateName: string;
  timestamp: string;
  violationsSummary: string[];
  tabViolations: number;
  aiViolations: number;
  tapTapViolations: number;
  wasStoppedFromTest: boolean;
  requiredApprovalPercent: number; // default: 60%
  organizers: TestOrganizer[];
  isDismissed: boolean;
  dismissedAt?: string;
}

export interface UserAssessmentRecord {
  id: string;
  userId?: string;
  candidateName?: string;
  contestId: string;
  contestTitle: string;
  date: string;
  durationMinutes: number;
  questionsCount: number;
  maxScore: number; // questionsCount * 100
  baseScore: number;
  penaltyPoints: number;
  finalScore: number;
  scorePercentage: number;
  passedCases: number;
  totalCases: number;
  tabViolations: number;
  aiViolations: number;
  tapTapViolations: number;
  integrityScore?: number;
  integrityGrade?: 'Exemplary' | 'Good' | 'Flagged' | 'Compromised';
  status: 'completed' | 'flagged' | 'terminated_for_ai';
  wasStoppedFromTest: boolean;
  questionScores: Array<{
    problemId: string;
    title: string;
    difficulty: string;
    score: number;
    maxScore: number;
    passedCases: number;
    totalCases: number;
  }>;
  incidentId?: string;
}

export interface UserPreferences {
  user_id: string;
  theme: 'light' | 'dark' | 'system';
  email_notifications: boolean;
  show_college: boolean;
  show_email: boolean;
  created_at: string;
  updated_at: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export type SubmissionStatus =
  | 'queued'
  | 'running'
  | 'accepted'
  | 'wrong_answer'
  | 'compilation_error'
  | 'time_limit_exceeded'
  | 'runtime_error'
  | 'internal_error';

export type GoalCategory =
  | 'development'
  | 'dsa'
  | 'open_source'
  | 'projects'
  | 'career'
  | 'community';

export type GoalStatus = 'active' | 'completed' | 'abandoned';

export interface WeeklyGoal {
  id: string;
  user_id: string;
  title: string;
  category: GoalCategory;
  target_date: string;
  success_criteria: string | null;
  evidence_url: string | null;
  status: GoalStatus;
  retrospective: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}
