import { NextRequest, NextResponse } from 'next/server';
import { runServerJudge } from '@/lib/server-judge';
import { JUDGE_LANGUAGE_OPTIONS, SupportedLanguage } from '@/lib/judge-specs';
import { createClient as createServerSupabase } from '@/lib/supabase/server';

const VALID_LANGS = new Set<SupportedLanguage>(
  JUDGE_LANGUAGE_OPTIONS.map((opt) => opt.id)
);

const MAX_CODE_BYTES = 50_000;
const MAX_CUSTOM_INPUT_BYTES = 10_000;
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_USER = 20;
const MAX_REQUESTS_PER_IP = 30;

const rateBuckets = new Map<string, number[]>();

function checkRateLimit(key: string, maxRequests: number, now: number): { allowed: boolean; retryAfterSec: number } {
  const windowStart = now - RATE_WINDOW_MS;
  const recent = (rateBuckets.get(key) ?? []).filter((ts) => ts > windowStart);
  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000));
    rateBuckets.set(key, recent);
    return { allowed: false, retryAfterSec };
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function getClientIp(request: NextRequest): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

export async function POST(request: NextRequest) {
  try {
    // Reject unsigned demo-session compute requests
    if (request.cookies.get('mergegrid_demo_session')?.value) {
      return NextResponse.json(
        { error: 'Read-only demo accounts cannot invoke the code judge. Sign in to run or submit code.' },
        { status: 403 }
      );
    }

    // Require an authenticated Supabase session
    const supabase = await createServerSupabase();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) {
      console.error('[api/judge] Auth verification error:', authError.message);
    }
    if (!user?.id) {
      return NextResponse.json(
        { error: 'Authentication required to execute code.' },
        { status: 401 }
      );
    }

    // Per-user and per-IP sliding-window rate limits
    const now = Date.now();
    const ip = getClientIp(request);
    const userLimit = checkRateLimit(`user:${user.id}`, MAX_REQUESTS_PER_USER, now);
    if (!userLimit.allowed) {
      return NextResponse.json(
        { error: `Rate limit exceeded. Retry in ${userLimit.retryAfterSec}s.` },
        { status: 429, headers: { 'Retry-After': String(userLimit.retryAfterSec) } }
      );
    }
    const ipLimit = checkRateLimit(`ip:${ip}`, MAX_REQUESTS_PER_IP, now);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: `Too many requests from this IP. Retry in ${ipLimit.retryAfterSec}s.` },
        { status: 429, headers: { 'Retry-After': String(ipLimit.retryAfterSec) } }
      );
    }

    const body = await request.json();
    const {
      problemSlug = '',
      problemTitle = 'Problem',
      language = 'typescript',
      code = '',
      mode = 'run',
      examples = [],
      customInput,
    } = body || {};

    if (!VALID_LANGS.has(language)) {
      return NextResponse.json(
        { error: `Unsupported language: ${language}` },
        { status: 400 }
      );
    }

    const codeStr = String(code);
    if (codeStr.length > MAX_CODE_BYTES) {
      return NextResponse.json(
        { error: `Code exceeds maximum allowed size (${MAX_CODE_BYTES} characters).` },
        { status: 413 }
      );
    }

    const customInputStr = typeof customInput === 'string' ? customInput : undefined;
    if (customInputStr && customInputStr.length > MAX_CUSTOM_INPUT_BYTES) {
      return NextResponse.json(
        { error: `Custom input exceeds maximum allowed size (${MAX_CUSTOM_INPUT_BYTES} characters).` },
        { status: 413 }
      );
    }

    const judgeMode = mode === 'submit' ? 'submit' : 'run';

    const result = await runServerJudge({
      problemSlug: String(problemSlug),
      problemTitle: String(problemTitle),
      language,
      code: codeStr,
      mode: judgeMode,
      examples: Array.isArray(examples) ? examples : [],
      customInput: customInputStr,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error('[api/judge] Unhandled execution error:', err);
    const message = err instanceof Error ? err.message : 'Judge execution error';
    return NextResponse.json(
      {
        status: 'error',
        verdict: 'Runtime Error',
        mode: 'run',
        passedCount: 0,
        totalCount: 0,
        visiblePassed: 0,
        visibleTotal: 0,
        hiddenPassed: 0,
        hiddenTotal: 0,
        testResults: [],
        errorDetails: {
          type: 'RuntimeError',
          message,
          explanation: 'An unexpected error occurred in the judge service.',
          suggestion: 'Retry running your solution.',
        },
      },
      { status: 500 }
    );
  }
}
