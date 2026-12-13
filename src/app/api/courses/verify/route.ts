import { NextResponse } from 'next/server';
import dns from 'node:dns/promises';
import net from 'node:net';
import { z } from 'zod';
import { GATE_TOPIC_BANKS } from '@/lib/micro-courses/gate-mcq';
import { MICRO_COURSES } from '@/lib/micro-courses';
import { parseYouTubeToEmbed } from '@/lib/micro-courses/gate-mcq/helpers';
import type { GateCbtQuestion } from '@/lib/micro-courses/gate-cbt-types';

const QuestionInputSchema = z.object({
  type: z.enum(['MCQ', 'MSQ', 'NAT']),
  marks: z.union([z.literal(1), z.literal(2)]).default(1),
  prompt: z.string().trim().min(10, 'Question prompt must be at least 10 characters'),
  codeSnippet: z.string().optional(),
  options: z.array(z.string().trim()).optional(),
  correctMcqIndex: z.number().int().min(0).max(3).optional(),
  correctMsqIndices: z.array(z.number().int().min(0).max(3)).optional(),
  correctNatValue: z.number().finite().optional(),
  natTolerance: z.number().min(0).optional(),
  explanation: z.string().trim().min(8, 'Explanation must be at least 8 characters'),
});

const TopicInputSchema = z.object({
  title: z.string().trim().min(3, 'Topic title must be at least 3 characters').max(120),
  description: z.string().trim().min(10, 'Topic description must be at least 10 characters').max(400),
  youtubeUrl: z.string().trim().min(5, 'YouTube video or playlist link is required'),
  syllabusTags: z.array(z.string().trim().min(1)).min(1).max(8),
  questions: z.array(QuestionInputSchema).min(1, 'Each topic needs at least 1 verified question'),
});

const VerifyCourseSchema = z.object({
  title: z.string().trim().min(4, 'Course title must be at least 4 characters').max(100),
  subjectLabel: z.string().trim().min(2, 'Subject short label must be at least 2 characters').max(40),
  description: z.string().trim().min(20, 'Course description must be at least 20 characters').max(600),
  sourceUrl: z.string().trim().url('Please provide a valid HTTPS syllabus/reference URL'),
  topics: z.array(TopicInputSchema).min(1, 'Add at least 1 topic').max(12),
  existingCustomTitles: z.array(z.string()).optional(),
});

export interface VerificationCheckResult {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const norm = ip.toLowerCase();
    if (norm === '::1' || norm === '::') return true;
    if (norm.startsWith('fc') || norm.startsWith('fd') || norm.startsWith('fe80')) return true;
    if (norm.startsWith('::ffff:')) {
      return isPrivateIp(norm.replace('::ffff:', ''));
    }
    return false;
  }
  return true;
}

async function verifyPublicHttpsUrl(rawUrl: string): Promise<{ ok: boolean; status?: number; authorityTier: string; reason: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, authorityTier: 'Invalid', reason: 'Malformed URL.' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, authorityTier: 'Blocked', reason: 'Reference URL must use HTTPS.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, authorityTier: 'Blocked', reason: 'Credentials in URL are not allowed.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return { ok: false, authorityTier: 'Blocked', reason: 'Private/local hostnames are not permitted.' };
  }

  try {
    const records = await dns.lookup(host, { all: true });
    if (!records || records.length === 0 || records.some((r) => isPrivateIp(r.address))) {
      return { ok: false, authorityTier: 'Blocked', reason: 'Hostname does not resolve to a public IP address.' };
    }
  } catch {
    return { ok: false, authorityTier: 'Unreachable', reason: `Could not resolve domain "${host}".` };
  }

  const academicHints = [
    '.edu', '.ac.in', '.gov', 'nptel.ac.in', 'mit.edu', 'stanford.edu',
    'iit', 'coursera.org', 'edx.org', 'youtube.com', 'github.com', 'geeksforgeeks.org',
  ];
  const isAuthority = academicHints.some((hint) => host.includes(hint));
  const authorityTier = isAuthority ? 'Academic / Recognized Platform' : 'Verified Public HTTPS Source';

  try {
    let res = await fetch(parsed.toString(), {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'MergeGrid-Course-Verifier/1.0' },
    });
    if (res.status === 405 || res.status === 403) {
      res = await fetch(parsed.toString(), {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(5000),
        headers: { 'User-Agent': 'MergeGrid-Course-Verifier/1.0' },
      });
    }
    if (res.ok || (res.status >= 300 && res.status < 400)) {
      return {
        ok: true,
        status: res.status,
        authorityTier,
        reason: `${authorityTier} (${host}) responded HTTP ${res.status}.`,
      };
    }
    return {
      ok: false,
      status: res.status,
      authorityTier: 'Unreachable',
      reason: `Reference URL returned HTTP ${res.status}. Please provide a live, accessible syllabus or course page.`,
    };
  } catch {
    return {
      ok: false,
      authorityTier: 'Unreachable',
      reason: `Timed out or failed connecting to "${host}".`,
    };
  }
}

async function verifyYouTubeOEmbed(rawUrl: string): Promise<{
  ok: boolean;
  youtubeUrl?: string;
  embedUrl?: string;
  videoTitle?: string;
  channelName?: string;
  reason: string;
}> {
  const parsed = parseYouTubeToEmbed(rawUrl);
  if (!parsed) {
    return {
      ok: false,
      reason: 'Not a valid YouTube video or playlist link (use youtube.com/watch?v=..., youtu.be/..., or youtube.com/playlist?list=...).',
    };
  }

  const oembedEndpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.youtubeUrl)}&format=json`;
  try {
    const res = await fetch(oembedEndpoint, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'MergeGrid-Course-Verifier/1.0' },
    });

    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        reason: 'This YouTube video has embedding disabled by the uploader and cannot play inside MergeGrid.',
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        reason: `YouTube could not verify this link (HTTP ${res.status}). Ensure the video/playlist is public and exists.`,
      };
    }

    const data = (await res.json()) as { title?: string; author_name?: string };
    return {
      ok: true,
      youtubeUrl: parsed.youtubeUrl,
      embedUrl: parsed.embedUrl,
      videoTitle: data.title || 'Verified YouTube Lecture',
      channelName: data.author_name || 'YouTube',
      reason: `Verified via YouTube oEmbed: "${data.title ?? 'Lecture'}" by ${data.author_name ?? 'YouTube'}.`,
    };
  } catch {
    return {
      ok: false,
      reason: 'Could not reach YouTube oEmbed to verify video availability.',
    };
  }
}

function hasSpamOrGibberish(text: string): boolean {
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (letters.length < 4) return true;
  if (/(.)\1{5,}/.test(text)) return true;
  return false;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
}

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ verified: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = VerifyCourseSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        verified: false,
        error: firstIssue ? `${firstIssue.path.join('.') || 'field'}: ${firstIssue.message}` : 'Invalid course data.',
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const checks: VerificationCheckResult[] = [];

  // 1. Duplicate & Quality Check
  const normTitle = input.title.toLowerCase().replace(/[^a-z0-9]/g, '');
  const builtinTitles = [
    ...GATE_TOPIC_BANKS.map((c) => c.title),
    ...MICRO_COURSES.map((c) => c.title),
    ...(input.existingCustomTitles ?? []),
  ];
  const duplicate = builtinTitles.find(
    (t) => t.toLowerCase().replace(/[^a-z0-9]/g, '') === normTitle
  );
  const qualityOk = !duplicate && !hasSpamOrGibberish(input.title) && !hasSpamOrGibberish(input.description);
  checks.push({
    id: 'duplicate-quality',
    label: 'Uniqueness & Content Quality',
    passed: qualityOk,
    detail: duplicate
      ? `Duplicates existing course "${duplicate}".`
      : qualityOk
      ? 'Course title and description are unique and well-formed.'
      : 'Course title or description appears invalid or spam-like.',
  });

  // 2. Reference / Authority Source URL Verification
  const sourceRes = await verifyPublicHttpsUrl(input.sourceUrl);
  checks.push({
    id: 'source-url',
    label: 'Syllabus / Authority Source URL',
    passed: sourceRes.ok,
    detail: sourceRes.reason,
  });

  // 3. Per-Topic YouTube oEmbed + Question Bank Validation
  const verifiedTopics = [];
  let allVideosValid = true;
  let allQuestionsValid = true;
  const videoDetails: string[] = [];
  const questionIssues: string[] = [];

  for (let tIdx = 0; tIdx < input.topics.length; tIdx++) {
    const t = input.topics[tIdx];
    const ytRes = await verifyYouTubeOEmbed(t.youtubeUrl);
    if (!ytRes.ok) {
      allVideosValid = false;
      videoDetails.push(`Topic ${tIdx + 1} (${t.title}): ${ytRes.reason}`);
    } else {
      videoDetails.push(`Topic ${tIdx + 1}: "${ytRes.videoTitle}" (${ytRes.channelName})`);
    }

    const seenPrompts = new Set<string>();
    const validatedQuestions: GateCbtQuestion[] = [];
    const topicSlug = `custom-${slugify(input.title)}-${slugify(t.title)}-${tIdx + 1}`;

    for (let qIdx = 0; qIdx < t.questions.length; qIdx++) {
      const q = t.questions[qIdx];
      const pKey = q.prompt.toLowerCase();
      if (seenPrompts.has(pKey)) {
        allQuestionsValid = false;
        questionIssues.push(`Topic ${tIdx + 1} Q${qIdx + 1}: Duplicate question prompt.`);
        continue;
      }
      seenPrompts.add(pKey);

      if (q.type === 'MCQ') {
        const opts = (q.options ?? []).filter((o) => o.length > 0 && !/^Option \d+$/i.test(o));
        const uniqueOpts = new Set(opts.map((o) => o.toLowerCase()));
        if (opts.length !== 4 || uniqueOpts.size !== 4 || q.correctMcqIndex === undefined) {
          allQuestionsValid = false;
          questionIssues.push(`Topic ${tIdx + 1} Q${qIdx + 1}: MCQ needs 4 distinct non-empty options and a valid answer index.`);
          continue;
        }
        validatedQuestions.push({
          id: `gq-${topicSlug}-${String(qIdx + 1).padStart(3, '0')}`,
          section: 'CS',
          subject: 'Algorithms',
          type: 'MCQ',
          marks: q.marks,
          prompt: q.prompt,
          ...(q.codeSnippet?.trim() ? { codeSnippet: q.codeSnippet.trim() } : {}),
          options: opts,
          correctMcqIndex: q.correctMcqIndex,
          explanation: q.explanation,
          topicId: topicSlug,
          topicTitle: t.title,
        });
      } else if (q.type === 'MSQ') {
        const opts = (q.options ?? []).filter((o) => o.length > 0 && !/^Option \d+$/i.test(o));
        const uniqueOpts = new Set(opts.map((o) => o.toLowerCase()));
        const indices = Array.from(new Set(q.correctMsqIndices ?? [])).sort((a, b) => a - b);
        if (opts.length !== 4 || uniqueOpts.size !== 4 || indices.length === 0) {
          allQuestionsValid = false;
          questionIssues.push(`Topic ${tIdx + 1} Q${qIdx + 1}: MSQ needs 4 distinct options and at least 1 correct index.`);
          continue;
        }
        validatedQuestions.push({
          id: `gq-${topicSlug}-${String(qIdx + 1).padStart(3, '0')}`,
          section: 'CS',
          subject: 'Algorithms',
          type: 'MSQ',
          marks: q.marks,
          prompt: q.prompt,
          ...(q.codeSnippet?.trim() ? { codeSnippet: q.codeSnippet.trim() } : {}),
          options: opts,
          correctMsqIndices: indices,
          explanation: q.explanation,
          topicId: topicSlug,
          topicTitle: t.title,
        });
      } else {
        if (q.correctNatValue === undefined || !Number.isFinite(q.correctNatValue)) {
          allQuestionsValid = false;
          questionIssues.push(`Topic ${tIdx + 1} Q${qIdx + 1}: NAT requires a valid finite number.`);
          continue;
        }
        validatedQuestions.push({
          id: `gq-${topicSlug}-${String(qIdx + 1).padStart(3, '0')}`,
          section: 'CS',
          subject: 'Algorithms',
          type: 'NAT',
          marks: q.marks,
          prompt: q.prompt,
          ...(q.codeSnippet?.trim() ? { codeSnippet: q.codeSnippet.trim() } : {}),
          correctNatValue: q.correctNatValue,
          natTolerance: q.natTolerance ?? 0.01,
          explanation: q.explanation,
          topicId: topicSlug,
          topicTitle: t.title,
        });
      }
    }

    if (ytRes.ok && ytRes.youtubeUrl && ytRes.embedUrl) {
      verifiedTopics.push({
        id: topicSlug,
        slug: topicSlug,
        order: tIdx + 1,
        title: t.title,
        description: t.description,
        syllabusTags: t.syllabusTags,
        videos: [
          {
            label: `${ytRes.videoTitle} (${ytRes.channelName})`,
            channel: ytRes.channelName || 'YouTube',
            youtubeUrl: ytRes.youtubeUrl,
            embedUrl: ytRes.embedUrl,
          },
        ],
        questions: validatedQuestions,
      });
    }
  }

  checks.push({
    id: 'youtube-oembed',
    label: 'YouTube oEmbed & Embeddability',
    passed: allVideosValid,
    detail: videoDetails.join(' | '),
  });

  const totalValidatedQs = verifiedTopics.reduce((s, t) => s + t.questions.length, 0);
  checks.push({
    id: 'question-integrity',
    label: 'Question Bank Structural Integrity',
    passed: allQuestionsValid && totalValidatedQs >= input.topics.length,
    detail:
      allQuestionsValid
        ? `Validated ${totalValidatedQs} unique objective question(s) across ${input.topics.length} topic(s).`
        : questionIssues.slice(0, 3).join(' | '),
  });

  const allPassed = checks.every((c) => c.passed);
  if (!allPassed) {
    return NextResponse.json({
      verified: false,
      checks,
      error: checks.find((c) => !c.passed)?.detail || 'Verification failed.',
    });
  }

  const courseSlug = `gate-custom-${slugify(input.title)}-${Date.now().toString(36)}`;
  const subTopics = verifiedTopics.map((vt) => ({
    ...vt,
    courseId: courseSlug,
    subject: 'Algorithms' as const,
    questions: vt.questions.map((q) => ({ ...q })),
  }));

  const verifiedCourse = {
    id: courseSlug,
    slug: courseSlug,
    subject: 'Algorithms' as const,
    title: input.title,
    description: input.description,
    verifiedMeta: {
      sourceUrl: input.sourceUrl,
      authorityTier: sourceRes.authorityTier,
      verifiedAt: new Date().toISOString(),
      customSubjectLabel: input.subjectLabel,
    },
    videos: subTopics.flatMap((t) => t.videos),
    subTopics,
    questions: subTopics.flatMap((t) => t.questions),
  };

  return NextResponse.json({
    verified: true,
    checks,
    verifiedCourse,
  });
}
