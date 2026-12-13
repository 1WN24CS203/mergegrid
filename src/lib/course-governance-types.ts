import type { GateSubTopic } from '@/lib/micro-courses/gate-cbt-types';
import type { VerificationCheckResult } from '@/app/api/courses/verify/route';

export const FOUNDER_USERNAME = 'prathyushjain_m_16';

export type CourseGovernanceRole =
  | 'founder'
  | 'annual_head'
  | 'curriculum_head'
  | 'community_mod'
  | 'community_mentor'
  | 'member';

export type LeadershipRole = Exclude<CourseGovernanceRole, 'member'>;

export type CourseApprovalStatus = 'pending_approval' | 'approved' | 'rejected';

export type ReportCategory =
  | 'broken_video'
  | 'question_error'
  | 'spam_or_fake_course'
  | 'community_conduct'
  | 'platform_bug';

export type ReportStatus = 'open' | 'in_review' | 'resolved' | 'dismissed';

export const COMMUNITY_ROLE_META: Record<
  CourseGovernanceRole,
  { label: string; shortLabel: string; duties: string }
> = {
  founder: {
    label: 'Founder & Main Head',
    shortLabel: 'Founder & Head',
    duties:
      'Permanent platform founder (@prathyushjain_m_16). Full authority over annual head rotation, council roles, course approvals & community safety.',
  },
  annual_head: {
    label: 'Annual Community Head (1-Year Term)',
    shortLabel: 'Annual Head',
    duties:
      'Appointed yearly head overseeing community monitoring, course approvals, moderator coordination & annual handover.',
  },
  curriculum_head: {
    label: 'Curriculum Reviewer (Subject Head)',
    shortLabel: 'Curriculum Head',
    duties:
      'Verifies syllabus coverage, YouTube lecture authenticity & MCQ/MSQ/NAT quality; approves or rejects micro-courses.',
  },
  community_mod: {
    label: 'Community Moderator',
    shortLabel: 'Moderator',
    duties:
      'Monitors community discussions, flagged reports, broken lecture alerts & conduct violations.',
  },
  community_mentor: {
    label: 'Community Mentor',
    shortLabel: 'Mentor',
    duties:
      'Guides learners across DSA & GATE tracks and escalates content or conduct issues to moderators.',
  },
  member: {
    label: 'Community Member',
    shortLabel: 'Member',
    duties:
      'Learns courses, submits verified micro-courses for review & reports quality or community issues.',
  },
};

export interface GovernanceRoleEntry {
  userId: string;
  role: LeadershipRole;
  isLocked: boolean;
  appointedBy: string | null;
  displayName: string;
  username: string;
  termYear?: string | null;
  termStart?: string | null;
  termEnd?: string | null;
  isTermExpired?: boolean;
  daysRemaining?: number | null;
  claimedAt: string;
}

export interface StoredMicroCourseSubmission {
  id: string;
  slug: string;
  programType: 'gate' | 'dsa';
  title: string;
  subjectLabel: string;
  description: string;
  sourceUrl: string;
  authorityTier: string;
  topics: GateSubTopic[];
  verificationChecks: VerificationCheckResult[];
  status: CourseApprovalStatus;
  submittedBy: string;
  submittedByName: string;
  reviewedBy?: string | null;
  reviewedByName?: string | null;
  reviewNote?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface CommunityReportEntry {
  id: string;
  category: ReportCategory;
  targetTitle: string;
  details: string;
  status: ReportStatus;
  reporterId: string;
  reporterName: string;
  resolvedBy?: string | null;
  resolvedByName?: string | null;
  resolutionNote?: string | null;
  createdAt: string;
  resolvedAt?: string | null;
}

export interface GovernanceAuditEntry {
  id: string;
  action: string;
  actorId: string;
  actorName: string;
  targetLabel: string;
  details?: string | null;
  createdAt: string;
}

export interface CommunityMonitoringMetrics {
  openReports: number;
  inReviewReports: number;
  resolvedReports: number;
  pendingCourses: number;
  approvedCourses: number;
  leadershipCount: number;
  totalMembers: number;
  recentIncidents: number;
}

export function normalizeUsername(value?: string | null): string {
  return (value || '').trim().replace(/^@/, '').toLowerCase();
}

export function isFounderUsername(username?: string | null): boolean {
  return normalizeUsername(username) === FOUNDER_USERNAME;
}

export function canReviewCourses(role: CourseGovernanceRole): boolean {
  return role === 'founder' || role === 'annual_head' || role === 'curriculum_head';
}

export function canModerateCommunity(role: CourseGovernanceRole): boolean {
  return (
    role === 'founder' ||
    role === 'annual_head' ||
    role === 'curriculum_head' ||
    role === 'community_mod'
  );
}
