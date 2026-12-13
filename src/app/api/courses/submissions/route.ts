import { NextRequest, NextResponse } from 'next/server';
import {
  canReviewCourses,
  deleteSubmittedMicroCourse,
  getSessionActor,
  getUserGovernanceRole,
  listSubmittedMicroCourses,
  reviewSubmittedMicroCourse,
  saveSubmittedMicroCourse,
  type StoredMicroCourseSubmission,
} from '@/lib/course-governance-store';
import { verifyCourseSubmission } from '@/lib/course-verifier';

export async function GET() {
  const actor = await getSessionActor();
  const role = await getUserGovernanceRole(actor);
  const { courses } = await listSubmittedMicroCourses();

  const approvedCourses = courses.filter((c) => c.status === 'approved');
  const isReviewer = canReviewCourses(role);
  const pendingCourses = isReviewer ? courses.filter((c) => c.status === 'pending_approval') : [];
  const mySubmissions = actor ? courses.filter((c) => c.submittedBy === actor.userId) : [];

  return NextResponse.json({
    myRole: role,
    approvedCourses,
    pendingCourses,
    mySubmissions,
  });
}

export async function POST(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json(
      { verified: false, error: 'Please sign in to submit a micro-course for verification.' },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ verified: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const { courses: existingCourses } = await listSubmittedMicroCourses();
  const existingTitles = existingCourses
    .filter((c) => c.status !== 'rejected')
    .map((c) => c.title);

  const enrichedBody =
    rawBody && typeof rawBody === 'object'
      ? { ...(rawBody as Record<string, unknown>), existingCustomTitles: existingTitles }
      : rawBody;

  const verification = await verifyCourseSubmission(enrichedBody);
  if (!verification.verified || !verification.verifiedPayload) {
    return NextResponse.json(
      {
        verified: false,
        checks: verification.checks,
        error: verification.error,
      },
      { status: verification.statusCode }
    );
  }

  const role = await getUserGovernanceRole(actor);
  const isReviewer = canReviewCourses(role);
  const now = new Date().toISOString();
  const p = verification.verifiedPayload;

  const submission: StoredMicroCourseSubmission = {
    id: p.courseSlug,
    slug: p.courseSlug,
    programType: p.programType,
    title: p.title,
    subjectLabel: p.subjectLabel,
    description: p.description,
    sourceUrl: p.sourceUrl,
    authorityTier: p.authorityTier,
    topics: p.subTopics,
    verificationChecks: verification.checks ?? [],
    status: isReviewer ? 'approved' : 'pending_approval',
    submittedBy: actor.userId,
    submittedByName: `${actor.displayName} (@${actor.username})`,
    reviewedBy: isReviewer ? actor.userId : null,
    reviewedByName: isReviewer ? actor.displayName : null,
    reviewNote: isReviewer ? `Auto-approved on submission by ${role.replace('_', ' ')}.` : null,
    createdAt: now,
    reviewedAt: isReviewer ? now : null,
  };

  const saved = await saveSubmittedMicroCourse(submission);
  if (!saved.ok) {
    return NextResponse.json(
      { verified: false, checks: verification.checks, error: saved.error || 'Could not save submission.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    verified: true,
    status: submission.status,
    checks: verification.checks,
    submission,
  });
}

export async function PATCH(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let body: { courseId?: string; decision?: 'approved' | 'rejected'; reviewNote?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (!body.courseId || (body.decision !== 'approved' && body.decision !== 'rejected')) {
    return NextResponse.json({ error: 'courseId and decision (approved|rejected) are required.' }, { status: 400 });
  }

  const result = await reviewSubmittedMicroCourse({
    courseId: body.courseId,
    reviewer: actor,
    decision: body.decision,
    reviewNote: body.reviewNote,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 403 });
  }

  return NextResponse.json({ success: true, submission: result.course });
}

export async function DELETE(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const courseId = req.nextUrl.searchParams.get('courseId');
  if (!courseId) {
    return NextResponse.json({ error: 'courseId query parameter required.' }, { status: 400 });
  }

  const result = await deleteSubmittedMicroCourse({ courseId, actor });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 403 });
  }

  return NextResponse.json({ success: true });
}
