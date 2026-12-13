import { NextResponse } from 'next/server';
import { verifyCourseSubmission } from '@/lib/course-verifier';

export type { VerificationCheckResult } from '@/lib/course-verifier';

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ verified: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const result = await verifyCourseSubmission(rawBody);
  if (!result.verified || !result.verifiedPayload) {
    return NextResponse.json(
      {
        verified: false,
        checks: result.checks,
        error: result.error,
      },
      { status: result.statusCode }
    );
  }

  const p = result.verifiedPayload;
  return NextResponse.json({
    verified: true,
    checks: result.checks,
    verifiedCourse: {
      id: p.courseSlug,
      slug: p.courseSlug,
      subject: 'Algorithms' as const,
      title: p.title,
      description: p.description,
      verifiedMeta: {
        sourceUrl: p.sourceUrl,
        authorityTier: p.authorityTier,
        verifiedAt: new Date().toISOString(),
        customSubjectLabel: p.subjectLabel,
      },
      videos: p.subTopics.flatMap((t) => t.videos),
      subTopics: p.subTopics,
      questions: p.questions,
    },
  });
}
