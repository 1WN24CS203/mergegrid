import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerSupabase } from '@/lib/supabase/server';
import {
  assignCommunityRole,
  canModerateCommunity,
  FOUNDER_USERNAME,
  getCommunityMonitoringMetrics,
  getSessionActor,
  getUserGovernanceRole,
  listCommunityReports,
  listGovernanceAuditLogs,
  listGovernanceRoles,
  normalizeUsername,
  submitCommunityReport,
  updateCommunityReportStatus,
  type CourseGovernanceRole,
  type ReportCategory,
  type ReportStatus,
} from '@/lib/course-governance-store';

const VALID_ASSIGNABLE_ROLES: CourseGovernanceRole[] = [
  'annual_head',
  'curriculum_head',
  'community_mod',
  'community_mentor',
  'member',
];

const VALID_REPORT_CATEGORIES: ReportCategory[] = [
  'broken_video',
  'question_error',
  'spam_or_fake_course',
  'community_conduct',
  'platform_bug',
];

export async function GET(req: NextRequest) {
  // Reject any call carrying a demo cookie or lacking a verified Supabase session
  if (req.cookies.get('mergegrid_demo_session')?.value) {
    return NextResponse.json(
      { error: 'Demo accounts are forbidden from accessing community governance.' },
      { status: 403 }
    );
  }

  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json(
      { error: 'Authentication required to access community governance.' },
      { status: 401 }
    );
  }

  const [{ roles, founder }, myRole] = await Promise.all([
    listGovernanceRoles(),
    getUserGovernanceRole(actor),
  ]);

  const annualHead = roles.find((r) => r.role === 'annual_head') ?? null;
  const isLeader = canModerateCommunity(myRole);

  let directoryUsers: Array<{ id: string; displayName: string; username: string }> = [];
  if (myRole === 'founder' || myRole === 'annual_head') {
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    if (supabaseUrl && !supabaseUrl.includes('placeholder')) {
      try {
        const supabase = await createServerSupabase();
        const { data } = await supabase
          .from('profiles')
          .select('id, display_name, username')
          .order('created_at', { ascending: false })
          .limit(60);
        if (Array.isArray(data)) {
          directoryUsers = data
            .filter(
              (p) =>
                p.id !== actor?.userId &&
                normalizeUsername(p.username) !== FOUNDER_USERNAME
            )
            .map((p) => ({
              id: p.id,
              displayName: p.display_name || p.username || 'Member',
              username: p.username || 'member',
            }));
        }
      } catch (err) {
        console.error('[governance] Directory lookup error:', err);
      }
    }
  }

  const [reports, auditLogs, metrics] = await Promise.all([
    listCommunityReports(actor),
    isLeader ? listGovernanceAuditLogs(actor) : Promise.resolve([]),
    isLeader ? getCommunityMonitoringMetrics() : Promise.resolve(null),
  ]);

  return NextResponse.json({
    actor: actor
      ? { userId: actor.userId, displayName: actor.displayName, username: actor.username }
      : null,
    myRole,
    founder,
    annualHead,
    leadershipRoster: roles,
    directoryUsers,
    reports,
    auditLogs,
    metrics,
  });
}

export async function POST(req: NextRequest) {
  if (req.cookies.get('mergegrid_demo_session')?.value) {
    return NextResponse.json(
      { error: 'Demo accounts are forbidden from modifying community governance.' },
      { status: 403 }
    );
  }

  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json(
      { error: 'Please sign in first to access community governance or reporting.' },
      { status: 401 }
    );
  }

  let body: {
    action?: string;
    role?: string;
    termYear?: string;
    targetUserId?: string;
    targetDisplayName?: string;
    targetUsername?: string;
    usernameOrId?: string;
    category?: string;
    targetTitle?: string;
    details?: string;
    reportId?: string;
    status?: string;
    resolutionNote?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  // 1. Submit community monitoring report
  if (body.action === 'submit_report') {
    const category = VALID_REPORT_CATEGORIES.includes(body.category as ReportCategory)
      ? (body.category as ReportCategory)
      : 'platform_bug';
    const targetTitle = (body.targetTitle || '').trim();
    const details = (body.details || '').trim();
    if (targetTitle.length < 3 || details.length < 8) {
      return NextResponse.json(
        { error: 'Please provide a short title and at least 8 characters describing the issue.' },
        { status: 400 }
      );
    }
    const res = await submitCommunityReport({
      actor,
      category,
      targetTitle,
      details,
    });
    if (!res.ok) {
      return NextResponse.json({ error: res.error || 'Could not submit report.' }, { status: 500 });
    }
    return NextResponse.json({ success: true, report: res.report });
  }

  // 2. Resolve / update community monitoring report
  if (body.action === 'resolve_report') {
    const validStatuses: ReportStatus[] = ['open', 'in_review', 'resolved', 'dismissed'];
    if (!body.reportId || !validStatuses.includes(body.status as ReportStatus)) {
      return NextResponse.json(
        { error: 'reportId and valid status are required.' },
        { status: 400 }
      );
    }
    const res = await updateCommunityReportStatus({
      actor,
      reportId: body.reportId,
      status: body.status as ReportStatus,
      resolutionNote: body.resolutionNote,
    });
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 403 });
    }
    return NextResponse.json({ success: true });
  }

  // 3. Appoint / Rotate / Revoke community leadership role
  if (
    body.action === 'appoint_role' ||
    body.action === 'rotate_annual_head' ||
    body.action === 'revoke_role'
  ) {
    const targetRole: CourseGovernanceRole =
      body.action === 'revoke_role'
        ? 'member'
        : body.action === 'rotate_annual_head'
        ? 'annual_head'
        : VALID_ASSIGNABLE_ROLES.includes(body.role as CourseGovernanceRole)
        ? (body.role as CourseGovernanceRole)
        : 'community_mod';

    let targetUserId = (body.targetUserId || '').trim();
    let targetDisplayName = (body.targetDisplayName || '').trim();
    let targetUsername = normalizeUsername(body.targetUsername);

    if (!targetUserId && body.usernameOrId) {
      const lookup = body.usernameOrId.trim().replace(/^@/, '');
      const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
      if (supabaseUrl && !supabaseUrl.includes('placeholder')) {
        try {
          const supabase = await createServerSupabase();
          const { data: prof } = await supabase
            .from('profiles')
            .select('id, display_name, username')
            .or(`username.ilike.${lookup},id.eq.${lookup}`)
            .maybeSingle();
          if (prof) {
            targetUserId = prof.id;
            targetDisplayName = prof.display_name || prof.username || lookup;
            targetUsername = normalizeUsername(prof.username) || lookup;
          }
        } catch (err) {
          console.error('[governance] Target profile lookup failed:', err);
        }
      }
    }

    if (!targetUserId) {
      return NextResponse.json(
        { error: 'Member profile not found. Select a registered member or enter their exact username.' },
        { status: 404 }
      );
    }

    const result = await assignCommunityRole({
      actor,
      targetUserId,
      targetDisplayName: targetDisplayName || targetUsername || 'Community Leader',
      targetUsername: targetUsername || 'leader',
      role: targetRole,
      termYear: body.termYear,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }
    return NextResponse.json({ success: true, entry: result.entry ?? null });
  }

  return NextResponse.json({ error: 'Unknown governance action.' }, { status: 400 });
}
