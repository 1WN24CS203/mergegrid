import { NextRequest, NextResponse } from 'next/server';
import { runServerJudge } from '@/lib/server-judge';

const MAX_CODE_CHARS = 4_000;
const RATE_WINDOW_MS = 60_000;
const MAX_PER_IP = 15;
const ipBuckets = new Map<string, number[]>();

function getIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

/**
 * Dedicated strictly-scoped public runner for the landing page's single fixed
 * sample problem (`two-sum`) running JavaScript inside `node:vm` only.
 * - No arbitrary problem slugs
 * - No compiled languages / execFile
 * - No database writes
 * - Per-IP rate limited and capped at 4,000 chars
 */
export async function POST(request: NextRequest) {
  try {
    const ip = getIp(request);
    const now = Date.now();
    const recent = (ipBuckets.get(ip) ?? []).filter((ts) => ts > now - RATE_WINDOW_MS);
    if (recent.length >= MAX_PER_IP) {
      return NextResponse.json(
        { error: 'Rate limit reached (15 runs/min). Sign in to keep practicing on /problems.' },
        { status: 429 }
      );
    }
    recent.push(now);
    ipBuckets.set(ip, recent);

    const body = await request.json();
    const code = typeof body?.code === 'string' ? body.code : '';
    if (!code.trim()) {
      return NextResponse.json({ error: 'Write JavaScript code before running.' }, { status: 400 });
    }
    if (code.length > MAX_CODE_CHARS) {
      return NextResponse.json(
        { error: `Hero sample code is capped at ${MAX_CODE_CHARS} characters.` },
        { status: 413 }
      );
    }

    const result = await runServerJudge({
      problemSlug: 'two-sum',
      problemTitle: 'Two Sum',
      language: 'javascript',
      code,
      mode: 'run',
      examples: [],
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error('[api/judge/demo] Error executing fixed hero sample:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Execution failed.' },
      { status: 500 }
    );
  }
}
