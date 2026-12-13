import fs from 'node:fs/promises';
import path from 'node:path';
import { cookies } from 'next/headers';
import { createClient as createServerSupabase } from '@/lib/supabase/server';
import type { GateSubTopic } from '@/lib/micro-courses/gate-cbt-types';
import type { VerificationCheckResult } from '@/app/api/courses/verify/route';

export type CourseGovernanceRole = 'main_head' | 'head' | 'member';
export type CourseApprovalStatus = 'pending_approval' | 'approved' | 'rejected';

export interface GovernanceRoleEntry {
  userId: string;
  role: 'main_head' | 'head';
  isLocked: boolean;
  appointedBy: string | null;
  displayName: string;
  username: string;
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

interface FallbackStoreData {
  roles: GovernanceRoleEntry[];
  courses: StoredMicroCourseSubmission[];
}

export interface SessionActor {
  userId: string;
  displayName: string;
  username: string;
  email: string;
}

const DATA_DIR = path.join(process.cwd(), '.mergegrid-data');
const DATA_FILE = path.join(DATA_DIR, 'course-governance.json');

async function readFallbackStore(): Promise<FallbackStoreData> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<FallbackStoreData>;
    return {
      roles: Array.isArray(parsed.roles) ? parsed.roles : [],
      courses: Array.isArray(parsed.courses) ? parsed.courses : [],
    };
  } catch {
    return { roles: [], courses: [] };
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

        return {
          userId: user.id,
          displayName,
          username,
          email: user.email || '',
        };
      }
    } catch {
      // Fall through to demo cookie check
    }
  }

  try {
    const cookieStore = await cookies();
    const demoCookie = cookieStore.get('mergegrid_demo_session')?.value;
    if (demoCookie) {
      return {
        userId: `demo:${demoCookie}`,
        displayName: 'Demo Member',
        username: 'demo_member',
        email: '',
      };
    }
  } catch {
    // Ignore cookie errors
  }

  return null;
}

function isMissingTableError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    (typeof err.message === 'string' && err.message.includes('does not exist'))
  );
}

/**
 * Loads governance roles from Supabase when available, pruning stale main_head rows
 * whose profile was deleted (so a deleted user's replacement account can reclaim Main Head).
 */
export async function listGovernanceRoles(): Promise<{
  roles: GovernanceRoleEntry[];
  storage: 'supabase' | 'local';
}> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const { data, error } = await supabase
        .from('course_governance_roles')
        .select('user_id, role, is_locked, appointed_by, display_name, username, claimed_at');

      if (!error && Array.isArray(data)) {
        const mapped: GovernanceRoleEntry[] = [];
        for (const row of data) {
          if (row.role === 'main_head') {
            // Verify the profile still exists; if deleted, treat lock as released
            const { data: prof } = await supabase
              .from('profiles')
              .select('id')
              .eq('id', row.user_id)
              .maybeSingle();
            if (!prof) {
              await supabase.from('course_governance_roles').delete().eq('user_id', row.user_id);
              continue;
            }
          }
          mapped.push({
            userId: row.user_id,
            role: row.role,
            isLocked: Boolean(row.is_locked),
            appointedBy: row.appointed_by || null,
            displayName: row.display_name || 'Course Lead',
            username: row.username || 'lead',
            claimedAt: row.claimed_at || new Date().toISOString(),
          });
        }
        return { roles: mapped, storage: 'supabase' };
      }
      if (error && !isMissingTableError(error)) {
        throw error;
      }
    } catch {
      // Fallback below
    }
  }

  const fb = await readFallbackStore();
  // Also prune stale Supabase UUID main_head if its profile was deleted in Supabase
  if (isSupabaseConfigured() && fb.roles.length > 0) {
    try {
      const supabase = await createServerSupabase();
      const kept: GovernanceRoleEntry[] = [];
      let changed = false;
      for (const r of fb.roles) {
        if (!r.userId.startsWith('demo:')) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', r.userId)
            .maybeSingle();
          if (!prof) {
            changed = true;
            continue;
          }
        }
        kept.push(r);
      }
      if (changed) {
        fb.roles = kept;
        await writeFallbackStore(fb);
      }
    } catch {
      // Ignore profile pruning failures offline
    }
  }

  return { roles: fb.roles, storage: 'local' };
}

export async function getUserGovernanceRole(userId: string | null): Promise<CourseGovernanceRole> {
  if (!userId) return 'member';
  const { roles } = await listGovernanceRoles();
  const found = roles.find((r) => r.userId === userId);
  return found?.role ?? 'member';
}

export async function claimMainHeadRole(actor: SessionActor): Promise<{
  ok: boolean;
  error?: string;
  entry?: GovernanceRoleEntry;
}> {
  const { roles, storage } = await listGovernanceRoles();
  const existingMain = roles.find((r) => r.role === 'main_head');
  if (existingMain) {
    return {
      ok: false,
      error: `Main Head is already locked by ${existingMain.displayName} (@${existingMain.username}).`,
    };
  }

  const entry: GovernanceRoleEntry = {
    userId: actor.userId,
    role: 'main_head',
    isLocked: true,
    appointedBy: null,
    displayName: actor.displayName,
    username: actor.username,
    claimedAt: new Date().toISOString(),
  };

  if (storage === 'supabase') {
    const supabase = await createServerSupabase();
    const { error } = await supabase.from('course_governance_roles').insert({
      user_id: actor.userId,
      role: 'main_head',
      is_locked: true,
      appointed_by: null,
      display_name: actor.displayName,
      username: actor.username,
    });
    if (error) {
      return {
        ok: false,
        error: 'Main Head was already claimed or could not be locked in database.',
      };
    }
    return { ok: true, entry };
  }

  const fb = await readFallbackStore();
  if (fb.roles.some((r) => r.role === 'main_head')) {
    return { ok: false, error: 'Main Head is already claimed and locked.' };
  }
  fb.roles = fb.roles.filter((r) => r.userId !== actor.userId);
  fb.roles.push(entry);
  await writeFallbackStore(fb);
  return { ok: true, entry };
}

export async function setDelegatedHeadRole(params: {
  actor: SessionActor;
  targetUserId: string;
  targetDisplayName: string;
  targetUsername: string;
  grant: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const { roles, storage } = await listGovernanceRoles();
  const actorEntry = roles.find((r) => r.userId === params.actor.userId);
  if (actorEntry?.role !== 'main_head') {
    return { ok: false, error: 'Only the locked Main Head can appoint or revoke other Heads.' };
  }

  if (params.targetUserId === params.actor.userId) {
    return { ok: false, error: 'Main Head role is locked and cannot be modified here.' };
  }

  const targetExisting = roles.find((r) => r.userId === params.targetUserId);
  if (targetExisting?.role === 'main_head') {
    return { ok: false, error: 'Cannot alter the locked Main Head.' };
  }

  if (storage === 'supabase') {
    const supabase = await createServerSupabase();
    if (params.grant) {
      const { error } = await supabase.from('course_governance_roles').upsert(
        {
          user_id: params.targetUserId,
          role: 'head',
          is_locked: false,
          appointed_by: params.actor.userId,
          display_name: params.targetDisplayName,
          username: params.targetUsername,
        },
        { onConflict: 'user_id' }
      );
      if (error) return { ok: false, error: error.message };
    } else {
      const { error } = await supabase
        .from('course_governance_roles')
        .delete()
        .eq('user_id', params.targetUserId)
        .eq('role', 'head');
      if (error) return { ok: false, error: error.message };
    }
    return { ok: true };
  }

  const fb = await readFallbackStore();
  fb.roles = fb.roles.filter((r) => r.userId !== params.targetUserId);
  if (params.grant) {
    fb.roles.push({
      userId: params.targetUserId,
      role: 'head',
      isLocked: false,
      appointedBy: params.actor.userId,
      displayName: params.targetDisplayName,
      username: params.targetUsername,
      claimedAt: new Date().toISOString(),
    });
  }
  await writeFallbackStore(fb);
  return { ok: true };
}

export async function releaseGovernanceRoleOnAccountDelete(userId: string): Promise<void> {
  if (!userId) return;
  try {
    const fb = await readFallbackStore();
    const nextRoles = fb.roles.filter((r) => r.userId !== userId);
    if (nextRoles.length !== fb.roles.length) {
      fb.roles = nextRoles;
      await writeFallbackStore(fb);
    }
  } catch {
    // Ignore local cleanup error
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
          submittedBy: row.submitted_by || '',
          submittedByName: row.submitted_by_name || 'Community Contributor',
          reviewedBy: row.reviewed_by,
          reviewNote: row.review_note,
          createdAt: row.created_at,
          reviewedAt: row.reviewed_at,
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
      reviewed_by: submission.reviewedBy && !submission.reviewedBy.startsWith('demo:')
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
  const role = await getUserGovernanceRole(params.reviewer.userId);
  if (role !== 'main_head' && role !== 'head') {
    return { ok: false, error: 'Only the Main Head or an appointed Head can approve or reject courses.' };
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
  return { ok: true, course: fb.courses[idx] };
}

export async function deleteSubmittedMicroCourse(params: {
  courseId: string;
  actor: SessionActor;
}): Promise<{ ok: boolean; error?: string }> {
  const role = await getUserGovernanceRole(params.actor.userId);
  const { courses, storage } = await listSubmittedMicroCourses();
  const target = courses.find((c) => c.id === params.courseId);
  if (!target) return { ok: false, error: 'Course not found.' };

  const canDelete =
    role === 'main_head' || role === 'head' || target.submittedBy === params.actor.userId;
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
