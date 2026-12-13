import fs from 'node:fs/promises';
import path from 'node:path';
import { cookies } from 'next/headers';
import { createClient as createServerSupabase } from '@/lib/supabase/server';
import {
  canModerateCommunity,
  canReviewCourses,
  COMMUNITY_ROLE_META,
  FOUNDER_USERNAME,
  isFounderUsername,
  normalizeUsername,
  type CommunityMonitoringMetrics,
  type CommunityReportEntry,
  type CourseApprovalStatus,
  type CourseGovernanceRole,
  type GovernanceAuditEntry,
  type GovernanceRoleEntry,
  type LeadershipRole,
  type ReportCategory,
  type ReportStatus,
  type StoredMicroCourseSubmission,
} from './course-governance-types';

export {
  canModerateCommunity,
  canReviewCourses,
  COMMUNITY_ROLE_META,
  FOUNDER_USERNAME,
  isFounderUsername,
  normalizeUsername,
  type CommunityMonitoringMetrics,
  type CommunityReportEntry,
  type CourseApprovalStatus,
  type CourseGovernanceRole,
  type GovernanceAuditEntry,
  type GovernanceRoleEntry,
  type LeadershipRole,
  type ReportCategory,
  type ReportStatus,
  type StoredMicroCourseSubmission,
};

interface FallbackStoreData {
  roles: GovernanceRoleEntry[];
  courses: StoredMicroCourseSubmission[];
  reports: CommunityReportEntry[];
  auditLogs: GovernanceAuditEntry[];
}

export interface SessionActor {
  userId: string;
  displayName: string;
  username: string;
  email: string;
}

const DATA_DIR = path.join(process.cwd(), '.mergegrid-data');
const DATA_FILE = path.join(DATA_DIR, 'course-governance.json');

function computeTermStatus(termEnd?: string | null): {
  isTermExpired: boolean;
  daysRemaining: number | null;
} {
  if (!termEnd) return { isTermExpired: false, daysRemaining: null };
  const msLeft = new Date(termEnd).getTime() - Date.now();
  if (!Number.isFinite(msLeft)) return { isTermExpired: false, daysRemaining: null };
  const days = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
  return {
    isTermExpired: msLeft <= 0,
    daysRemaining: Math.max(0, days),
  };
}

function buildCanonicalFounderEntry(overrides?: Partial<GovernanceRoleEntry>): GovernanceRoleEntry {
  return {
    userId: overrides?.userId || `founder:${FOUNDER_USERNAME}`,
    role: 'founder',
    isLocked: true,
    appointedBy: null,
    displayName: overrides?.displayName || 'Prathyush Jain (Founder)',
    username: FOUNDER_USERNAME,
    termYear: 'Permanent',
    termStart: null,
    termEnd: null,
    isTermExpired: false,
    daysRemaining: null,
    claimedAt: overrides?.claimedAt || '2026-01-01T00:00:00.000Z',
  };
}

async function readFallbackStore(): Promise<FallbackStoreData> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<FallbackStoreData>;
    return {
      roles: Array.isArray(parsed.roles) ? parsed.roles : [],
      courses: Array.isArray(parsed.courses) ? parsed.courses : [],
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    };
  } catch {
    return { roles: [], courses: [], reports: [], auditLogs: [] };
  }
}

async function writeFallbackStore(data: FallbackStoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function isSupabaseConfigured(): boolean {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  return Boolean(url && !url.includes('placeholder'));
}

function isMissingTableError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    (typeof err.message === 'string' && err.message.includes('does not exist'))
  );
}

export async function recordAuditLog(params: {
  action: string;
  actor: SessionActor;
  targetLabel: string;
  details?: string;
}): Promise<void> {
  const entry: GovernanceAuditEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    action: params.action,
    actorId: params.actor.userId,
    actorName: `${params.actor.displayName} (@${params.actor.username})`,
    targetLabel: params.targetLabel,
    details: params.details || null,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured() && !params.actor.userId.startsWith('demo:')) {
    try {
      const supabase = await createServerSupabase();
      const { error } = await supabase.from('governance_audit_logs').insert({
        id: entry.id,
        action: entry.action,
        actor_id: entry.actorId,
        actor_name: entry.actorName,
        target_label: entry.targetLabel,
        details: entry.details,
      });
      if (!error) return;
    } catch {
      // Fall back to local audit log
    }
  }

  const fb = await readFallbackStore();
  fb.auditLogs.unshift(entry);
  fb.auditLogs = fb.auditLogs.slice(0, 100);
  await writeFallbackStore(fb);
}

export async function getSessionActor(): Promise<SessionActor | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.id) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('username, display_name')
          .eq('id', user.id)
          .maybeSingle();

        const meta = (user.user_metadata || {}) as Record<string, string>;
        const username =
          prof?.username ||
          meta.user_name ||
          meta.preferred_username ||
          (user.email ? user.email.split('@')[0] : `user_${user.id.slice(0, 6)}`);
        const displayName =
          prof?.display_name ||
          meta.full_name ||
          meta.name ||
          meta.display_name ||
          username;

        const actor: SessionActor = {
          userId: user.id,
          displayName,
          username,
          email: user.email || '',
        };

        // Ensure Founder (@prathyushjain_m_16) has their locked founder row synced seamlessly
        if (isFounderUsername(actor.username)) {
          await syncFounderRowIfNeeded(actor);
        }

        return actor;
      }
    } catch {
      // Fall through to demo cookie check
    }
  }

  try {
    const cookieStore = await cookies();
    const demoCookie = cookieStore.get('mergegrid_demo_session')?.value;
    if (demoCookie) {
      const cleanName = demoCookie.replace(/^demo_/, '').trim() || 'demo_member';
      return {
        userId: `demo:${demoCookie}`,
        displayName: isFounderUsername(cleanName) ? 'Prathyush Jain' : 'Demo Member',
        username: cleanName === demoCookie ? cleanName : `demo_${cleanName}`,
        email: '',
      };
    }
  } catch {
    // Ignore cookie errors
  }

  return null;
}

async function syncFounderRowIfNeeded(actor: SessionActor): Promise<void> {
  if (!isFounderUsername(actor.username)) return;
  if (isSupabaseConfigured() && !actor.userId.startsWith('demo:')) {
    try {
      const supabase = await createServerSupabase();
      const { error } = await supabase.from('course_governance_roles').upsert(
        {
          user_id: actor.userId,
          role: 'founder',
          is_locked: true,
          appointed_by: null,
          display_name: actor.displayName,
          username: FOUNDER_USERNAME,
          term_year: 'Permanent',
        },
        { onConflict: 'user_id' }
      );
      if (!error) return;
    } catch {
      // Fall through to fallback
    }
  }
}

function mapSupabaseRoleRow(row: {
  user_id: string;
  role: string;
  is_locked: boolean;
  appointed_by: string | null;
  display_name: string | null;
  username: string | null;
  term_year?: string | null;
  term_start?: string | null;
  term_end?: string | null;
  claimed_at?: string | null;
}): GovernanceRoleEntry {
  const normalizedRole = (row.role === 'main_head' ? 'founder' : row.role === 'head' ? 'annual_head' : row.role) as LeadershipRole;
  const term = computeTermStatus(row.term_end);
  return {
    userId: row.user_id,
    role: normalizedRole,
    isLocked: normalizedRole === 'founder' || Boolean(row.is_locked),
    appointedBy: row.appointed_by || null,
    displayName: row.display_name || 'Community Lead',
    username: row.username || 'lead',
    termYear: row.term_year || null,
    termStart: row.term_start || null,
    termEnd: row.term_end || null,
    isTermExpired: normalizedRole === 'annual_head' ? term.isTermExpired : false,
    daysRemaining: normalizedRole === 'annual_head' ? term.daysRemaining : null,
    claimedAt: row.claimed_at || new Date().toISOString(),
  };
}

export async function listGovernanceRoles(): Promise<{
  roles: GovernanceRoleEntry[];
  founder: GovernanceRoleEntry;
  storage: 'supabase' | 'local';
}> {
  let storage: 'supabase' | 'local' = 'local';
  let rawRoles: GovernanceRoleEntry[] = [];
  let founderProfile: { id: string; display_name: string | null; username: string | null } | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const [{ data, error }, { data: fProf }] = await Promise.all([
        supabase
          .from('course_governance_roles')
          .select('user_id, role, is_locked, appointed_by, display_name, username, term_year, term_start, term_end, claimed_at'),
        supabase
          .from('profiles')
          .select('id, display_name, username')
          .ilike('username', FOUNDER_USERNAME)
          .maybeSingle(),
      ]);

      if (fProf) founderProfile = fProf;

      if (!error && Array.isArray(data)) {
        storage = 'supabase';
        rawRoles = data
          .filter((r) => r.role !== 'member')
          .map(mapSupabaseRoleRow);
      } else if (error && !isMissingTableError(error)) {
        throw error;
      }
    } catch {
      // Fallback below
    }
  }

  if (storage === 'local') {
    const fb = await readFallbackStore();
    rawRoles = fb.roles.map((r) => {
      if (r.role === 'annual_head') {
        const term = computeTermStatus(r.termEnd);
        return { ...r, isTermExpired: term.isTermExpired, daysRemaining: term.daysRemaining };
      }
      return r;
    });
  }

  const existingFounder = rawRoles.find(
    (r) => r.role === 'founder' || isFounderUsername(r.username)
  );

  const founder = buildCanonicalFounderEntry(
    existingFounder
      ? existingFounder
      : founderProfile
      ? {
          userId: founderProfile.id,
          displayName: founderProfile.display_name || 'Prathyush Jain',
        }
      : undefined
  );

  const withoutDuplicateFounder = rawRoles.filter(
    (r) => r.role !== 'founder' && !isFounderUsername(r.username)
  );

  return {
    roles: [founder, ...withoutDuplicateFounder],
    founder,
    storage,
  };
}

export async function getUserGovernanceRole(actorOrId: SessionActor | string | null): Promise<CourseGovernanceRole> {
  if (!actorOrId) return 'member';
  const userId = typeof actorOrId === 'string' ? actorOrId : actorOrId.userId;
  const username = typeof actorOrId === 'string' ? undefined : actorOrId.username;

  if (isFounderUsername(username)) {
    return 'founder';
  }

  const { roles } = await listGovernanceRoles();
  const matched = roles.find(
    (r) => r.userId === userId || (username && normalizeUsername(r.username) === normalizeUsername(username))
  );

  if (!matched) return 'member';
  if (matched.role === 'annual_head' && matched.isTermExpired) {
    return 'member';
  }
  return matched.role;
}

export async function assignCommunityRole(params: {
  actor: SessionActor;
  targetUserId: string;
  targetDisplayName: string;
  targetUsername: string;
  role: CourseGovernanceRole;
  termYear?: string;
}): Promise<{ ok: boolean; error?: string; entry?: GovernanceRoleEntry }> {
  const actorRole = await getUserGovernanceRole(params.actor);

  if (isFounderUsername(params.targetUsername) || params.role === 'founder') {
    return {
      ok: false,
      error: `Founder & Head is permanently anchored to @${FOUNDER_USERNAME} and cannot be reassigned or altered.`,
    };
  }

  if (params.targetUserId === params.actor.userId) {
    return { ok: false, error: 'You cannot alter your own leadership role here.' };
  }

  const isAppointingUpper = params.role === 'annual_head' || params.role === 'curriculum_head';
  if (isAppointingUpper && actorRole !== 'founder') {
    return {
      ok: false,
      error: `Only the Founder (@${FOUNDER_USERNAME}) can appoint or rotate the Annual Head and Curriculum Heads.`,
    };
  }

  if (actorRole !== 'founder' && actorRole !== 'annual_head') {
    return {
      ok: false,
      error: 'Only the Founder or active Annual Community Head can manage community roles.',
    };
  }

  const { roles, storage } = await listGovernanceRoles();
  const targetExisting = roles.find((r) => r.userId === params.targetUserId);
  if (targetExisting?.role === 'founder') {
    return { ok: false, error: 'The Founder role is permanently locked.' };
  }

  // Annual Head cannot modify Curriculum Heads or another Annual Head
  if (
    actorRole === 'annual_head' &&
    targetExisting &&
    (targetExisting.role === 'annual_head' || targetExisting.role === 'curriculum_head')
  ) {
    return { ok: false, error: 'Annual Head can only appoint or revoke Moderators and Mentors.' };
  }

  // Revoke role when assigning 'member'
  if (params.role === 'member') {
    if (storage === 'supabase' && !params.targetUserId.startsWith('demo:')) {
      const supabase = await createServerSupabase();
      const { error } = await supabase
        .from('course_governance_roles')
        .delete()
        .eq('user_id', params.targetUserId)
        .neq('role', 'founder');
      if (error) return { ok: false, error: error.message };
    } else {
      const fb = await readFallbackStore();
      fb.roles = fb.roles.filter((r) => r.userId !== params.targetUserId && r.role !== 'founder');
      await writeFallbackStore(fb);
    }

    await recordAuditLog({
      action: 'revoke_role',
      actor: params.actor,
      targetLabel: `${params.targetDisplayName} (@${params.targetUsername})`,
      details: `Removed ${targetExisting?.role || 'leadership'} role`,
    });
    return { ok: true };
  }

  const now = new Date();
  const oneYearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const defaultTermYear = `${now.getFullYear()}–${now.getFullYear() + 1}`;
  const isAnnual = params.role === 'annual_head';

  const newEntry: GovernanceRoleEntry = {
    userId: params.targetUserId,
    role: params.role,
    isLocked: false,
    appointedBy: params.actor.userId.startsWith('demo:') ? null : params.actor.userId,
    displayName: params.targetDisplayName,
    username: normalizeUsername(params.targetUsername) || params.targetUsername,
    termYear: isAnnual ? (params.termYear?.trim() || defaultTermYear) : null,
    termStart: isAnnual ? now.toISOString() : null,
    termEnd: isAnnual ? oneYearLater.toISOString() : null,
    isTermExpired: false,
    daysRemaining: isAnnual ? 365 : null,
    claimedAt: now.toISOString(),
  };

  if (storage === 'supabase' && !params.targetUserId.startsWith('demo:')) {
    const supabase = await createServerSupabase();
    if (isAnnual) {
      // Rotate out any previous annual_head cleanly before appointing the new one
      await supabase
        .from('course_governance_roles')
        .delete()
        .eq('role', 'annual_head');
    }

    const { error } = await supabase.from('course_governance_roles').upsert(
      {
        user_id: newEntry.userId,
        role: newEntry.role,
        is_locked: false,
        appointed_by: newEntry.appointedBy,
        display_name: newEntry.displayName,
        username: newEntry.username,
        term_year: newEntry.termYear,
        term_start: newEntry.termStart,
        term_end: newEntry.termEnd,
      },
      { onConflict: 'user_id' }
    );
    if (error) return { ok: false, error: error.message };
  } else {
    const fb = await readFallbackStore();
    fb.roles = fb.roles.filter(
      (r) =>
        r.userId !== newEntry.userId &&
        !(isAnnual && r.role === 'annual_head')
    );
    fb.roles.push(newEntry);
    await writeFallbackStore(fb);
  }

  await recordAuditLog({
    action: isAnnual ? 'rotate_annual_head' : 'appoint_role',
    actor: params.actor,
    targetLabel: `${newEntry.displayName} (@${newEntry.username})`,
    details: isAnnual
      ? `Appointed as Annual Community Head for term ${newEntry.termYear}`
      : `Appointed as ${COMMUNITY_ROLE_META[params.role].label}`,
  });

  return { ok: true, entry: newEntry };
}

export async function releaseGovernanceRoleOnAccountDelete(userId: string): Promise<void> {
  const fb = await readFallbackStore();
  const nextRoles = fb.roles.filter((r) => r.userId !== userId);
  if (nextRoles.length !== fb.roles.length) {
    fb.roles = nextRoles;
    await writeFallbackStore(fb);
  }
}

export async function listSubmittedMicroCourses(): Promise<{
  courses: StoredMicroCourseSubmission[];
  storage: 'supabase' | 'local';
}> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const { data, error } = await supabase
        .from('custom_micro_courses')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        const mapped: StoredMicroCourseSubmission[] = data.map((row) => ({
          id: row.id,
          slug: row.slug,
          programType: row.program_type === 'dsa' ? 'dsa' : 'gate',
          title: row.title,
          subjectLabel: row.subject_label,
          description: row.description,
          sourceUrl: row.source_url,
          authorityTier: row.authority_tier,
          topics: Array.isArray(row.topics) ? row.topics : [],
          verificationChecks: Array.isArray(row.verification_checks) ? row.verification_checks : [],
          status: row.status,
          submittedBy: row.submitted_by || 'member',
          submittedByName: row.submitted_by_name || 'Contributor',
          reviewedBy: row.reviewed_by || null,
          reviewedByName: null,
          reviewNote: row.review_note || null,
          createdAt: row.created_at || new Date().toISOString(),
          reviewedAt: row.reviewed_at || null,
        }));
        return { courses: mapped, storage: 'supabase' };
      }
      if (error && !isMissingTableError(error)) {
        throw error;
      }
    } catch {
      // Fallback below
    }
  }

  const fb = await readFallbackStore();
  return { courses: fb.courses, storage: 'local' };
}

export async function saveSubmittedMicroCourse(
  submission: StoredMicroCourseSubmission
): Promise<{ ok: boolean; error?: string }> {
  const { storage } = await listSubmittedMicroCourses();
  if (storage === 'supabase') {
    const supabase = await createServerSupabase();
    const { error } = await supabase.from('custom_micro_courses').insert({
      id: submission.id,
      slug: submission.slug,
      program_type: submission.programType,
      title: submission.title,
      subject_label: submission.subjectLabel,
      description: submission.description,
      source_url: submission.sourceUrl,
      authority_tier: submission.authorityTier,
      topics: submission.topics,
      verification_checks: submission.verificationChecks,
      status: submission.status,
      submitted_by: submission.submittedBy.startsWith('demo:') ? null : submission.submittedBy,
      submitted_by_name: submission.submittedByName,
      reviewed_by:
        submission.reviewedBy && !submission.reviewedBy.startsWith('demo:')
          ? submission.reviewedBy
          : null,
      review_note: submission.reviewNote ?? null,
      reviewed_at: submission.reviewedAt ?? null,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const fb = await readFallbackStore();
  fb.courses.unshift(submission);
  await writeFallbackStore(fb);
  return { ok: true };
}

export async function reviewSubmittedMicroCourse(params: {
  courseId: string;
  reviewer: SessionActor;
  decision: 'approved' | 'rejected';
  reviewNote?: string;
}): Promise<{ ok: boolean; course?: StoredMicroCourseSubmission; error?: string }> {
  const role = await getUserGovernanceRole(params.reviewer);
  if (!canReviewCourses(role)) {
    return {
      ok: false,
      error: 'Only the Founder, Annual Head, or Curriculum Head can approve or reject micro-courses.',
    };
  }

  const { courses, storage } = await listSubmittedMicroCourses();
  const target = courses.find((c) => c.id === params.courseId);
  if (!target) {
    return { ok: false, error: 'Submitted micro-course not found.' };
  }

  const reviewedAt = new Date().toISOString();
  if (storage === 'supabase') {
    const supabase = await createServerSupabase();
    const { error } = await supabase
      .from('custom_micro_courses')
      .update({
        status: params.decision,
        reviewed_by: params.reviewer.userId.startsWith('demo:') ? null : params.reviewer.userId,
        review_note: params.reviewNote || null,
        reviewed_at: reviewedAt,
      })
      .eq('id', params.courseId);
    if (error) return { ok: false, error: error.message };
    await recordAuditLog({
      action: params.decision === 'approved' ? 'approve_course' : 'reject_course',
      actor: params.reviewer,
      targetLabel: target.title,
      details: params.reviewNote || `Marked ${params.decision}`,
    });
    return {
      ok: true,
      course: {
        ...target,
        status: params.decision,
        reviewedBy: params.reviewer.userId,
        reviewedByName: params.reviewer.displayName,
        reviewNote: params.reviewNote || null,
        reviewedAt,
      },
    };
  }

  const fb = await readFallbackStore();
  const idx = fb.courses.findIndex((c) => c.id === params.courseId);
  if (idx === -1) return { ok: false, error: 'Course not found.' };
  fb.courses[idx] = {
    ...fb.courses[idx],
    status: params.decision,
    reviewedBy: params.reviewer.userId,
    reviewedByName: params.reviewer.displayName,
    reviewNote: params.reviewNote || null,
    reviewedAt,
  };
  await writeFallbackStore(fb);

  await recordAuditLog({
    action: params.decision === 'approved' ? 'approve_course' : 'reject_course',
    actor: params.reviewer,
    targetLabel: target.title,
    details: params.reviewNote || `Marked ${params.decision}`,
  });

  return { ok: true, course: fb.courses[idx] };
}

export async function deleteSubmittedMicroCourse(params: {
  courseId: string;
  actor: SessionActor;
}): Promise<{ ok: boolean; error?: string }> {
  const role = await getUserGovernanceRole(params.actor);
  const { courses, storage } = await listSubmittedMicroCourses();
  const target = courses.find((c) => c.id === params.courseId);
  if (!target) return { ok: false, error: 'Course not found.' };

  const canDelete = canReviewCourses(role) || target.submittedBy === params.actor.userId;
  if (!canDelete) {
    return { ok: false, error: 'Unauthorized to remove this course.' };
  }

  if (storage === 'supabase') {
    const supabase = await createServerSupabase();
    const { error } = await supabase
      .from('custom_micro_courses')
      .delete()
      .eq('id', params.courseId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const fb = await readFallbackStore();
  fb.courses = fb.courses.filter((c) => c.id !== params.courseId);
  await writeFallbackStore(fb);
  return { ok: true };
}

export async function listCommunityReports(actor: SessionActor | null): Promise<CommunityReportEntry[]> {
  const role = await getUserGovernanceRole(actor);
  const isLeader = canModerateCommunity(role);
  let all: CommunityReportEntry[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const { data, error } = await supabase
        .from('community_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (!error && Array.isArray(data)) {
        all = data.map((row) => ({
          id: row.id,
          category: row.category,
          targetTitle: row.target_title,
          details: row.details,
          status: row.status,
          reporterId: row.reporter_id || 'member',
          reporterName: row.reporter_name || 'Member',
          resolvedBy: row.resolved_by || null,
          resolvedByName: row.resolved_by_name || null,
          resolutionNote: row.resolution_note || null,
          createdAt: row.created_at || new Date().toISOString(),
          resolvedAt: row.resolved_at || null,
        }));
        return isLeader ? all : all.filter((r) => actor && r.reporterId === actor.userId);
      }
    } catch {
      // Fallback below
    }
  }

  const fb = await readFallbackStore();
  all = fb.reports;
  return isLeader ? all : all.filter((r) => actor && r.reporterId === actor.userId);
}

export async function submitCommunityReport(params: {
  actor: SessionActor;
  category: ReportCategory;
  targetTitle: string;
  details: string;
}): Promise<{ ok: boolean; report?: CommunityReportEntry; error?: string }> {
  const entry: CommunityReportEntry = {
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category: params.category,
    targetTitle: params.targetTitle.trim().slice(0, 140),
    details: params.details.trim().slice(0, 1000),
    status: 'open',
    reporterId: params.actor.userId,
    reporterName: `${params.actor.displayName} (@${params.actor.username})`,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured() && !params.actor.userId.startsWith('demo:')) {
    try {
      const supabase = await createServerSupabase();
      const { error } = await supabase.from('community_reports').insert({
        id: entry.id,
        category: entry.category,
        target_title: entry.targetTitle,
        details: entry.details,
        status: entry.status,
        reporter_id: entry.reporterId,
        reporter_name: entry.reporterName,
      });
      if (!error) return { ok: true, report: entry };
      if (!isMissingTableError(error)) return { ok: false, error: error.message };
    } catch {
      // Fall back to local store
    }
  }

  const fb = await readFallbackStore();
  fb.reports.unshift(entry);
  await writeFallbackStore(fb);
  return { ok: true, report: entry };
}

export async function updateCommunityReportStatus(params: {
  actor: SessionActor;
  reportId: string;
  status: ReportStatus;
  resolutionNote?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const role = await getUserGovernanceRole(params.actor);
  if (!canModerateCommunity(role)) {
    return {
      ok: false,
      error: 'Only community leadership (Founder, Annual Head, Curriculum Head, or Moderator) can resolve reports.',
    };
  }

  const resolvedAt =
    params.status === 'resolved' || params.status === 'dismissed'
      ? new Date().toISOString()
      : null;

  if (isSupabaseConfigured() && !params.actor.userId.startsWith('demo:')) {
    try {
      const supabase = await createServerSupabase();
      const { error } = await supabase
        .from('community_reports')
        .update({
          status: params.status,
          resolved_by: params.actor.userId,
          resolved_by_name: `${params.actor.displayName} (@${params.actor.username})`,
          resolution_note: params.resolutionNote?.trim() || null,
          resolved_at: resolvedAt,
        })
        .eq('id', params.reportId);

      if (!error) {
        await recordAuditLog({
          action: `report_${params.status}`,
          actor: params.actor,
          targetLabel: params.reportId,
          details: params.resolutionNote || `Updated report status to ${params.status}`,
        });
        return { ok: true };
      }
      if (!isMissingTableError(error)) return { ok: false, error: error.message };
    } catch {
      // Fall back below
    }
  }

  const fb = await readFallbackStore();
  const idx = fb.reports.findIndex((r) => r.id === params.reportId);
  if (idx === -1) return { ok: false, error: 'Report not found.' };
  fb.reports[idx] = {
    ...fb.reports[idx],
    status: params.status,
    resolvedBy: params.actor.userId,
    resolvedByName: `${params.actor.displayName} (@${params.actor.username})`,
    resolutionNote: params.resolutionNote?.trim() || null,
    resolvedAt,
  };
  await writeFallbackStore(fb);

  await recordAuditLog({
    action: `report_${params.status}`,
    actor: params.actor,
    targetLabel: fb.reports[idx].targetTitle,
    details: params.resolutionNote || `Updated report status to ${params.status}`,
  });

  return { ok: true };
}

export async function listGovernanceAuditLogs(actor: SessionActor | null): Promise<GovernanceAuditEntry[]> {
  const role = await getUserGovernanceRole(actor);
  if (!canModerateCommunity(role)) return [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const { data, error } = await supabase
        .from('governance_audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(40);
      if (!error && Array.isArray(data)) {
        return data.map((row) => ({
          id: row.id,
          action: row.action,
          actorId: row.actor_id || 'system',
          actorName: row.actor_name || 'System',
          targetLabel: row.target_label || '',
          details: row.details || null,
          createdAt: row.created_at || new Date().toISOString(),
        }));
      }
    } catch {
      // Fall back
    }
  }

  const fb = await readFallbackStore();
  return fb.auditLogs;
}

export async function getCommunityMonitoringMetrics(): Promise<CommunityMonitoringMetrics> {
  const [{ roles }, { courses }] = await Promise.all([
    listGovernanceRoles(),
    listSubmittedMicroCourses(),
  ]);

  let openReports = 0;
  let inReviewReports = 0;
  let resolvedReports = 0;
  let totalMembers = 0;
  let recentIncidents = 0;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const [repRes, profRes, incRes] = await Promise.all([
        supabase.from('community_reports').select('status'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('proctor_incidents').select('id', { count: 'exact', head: true }),
      ]);
      if (Array.isArray(repRes.data)) {
        for (const r of repRes.data) {
          if (r.status === 'open') openReports++;
          else if (r.status === 'in_review') inReviewReports++;
          else resolvedReports++;
        }
      }
      totalMembers = profRes.count ?? 0;
      recentIncidents = incRes.count ?? 0;
    } catch {
      // Fall through
    }
  }

  if (openReports === 0 && inReviewReports === 0 && resolvedReports === 0) {
    const fb = await readFallbackStore();
    for (const r of fb.reports) {
      if (r.status === 'open') openReports++;
      else if (r.status === 'in_review') inReviewReports++;
      else resolvedReports++;
    }
  }

  return {
    openReports,
    inReviewReports,
    resolvedReports,
    pendingCourses: courses.filter((c) => c.status === 'pending_approval').length,
    approvedCourses: courses.filter((c) => c.status === 'approved').length,
    leadershipCount: roles.length,
    totalMembers,
    recentIncidents,
  };
}
