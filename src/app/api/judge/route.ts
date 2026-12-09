import { NextResponse } from 'next/server';
import { runServerJudge } from '@/lib/server-judge';
import { JUDGE_LANGUAGE_OPTIONS, SupportedLanguage } from '@/lib/judge-specs';

const VALID_LANGS = new Set<SupportedLanguage>(
  JUDGE_LANGUAGE_OPTIONS.map((opt) => opt.id)
);

export async function POST(request: Request) {
  try {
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

    const judgeMode = mode === 'submit' ? 'submit' : 'run';

    const result = await runServerJudge({
      problemSlug: String(problemSlug),
      problemTitle: String(problemTitle),
      language,
      code: String(code),
      mode: judgeMode,
      examples: Array.isArray(examples) ? examples : [],
      customInput: typeof customInput === 'string' ? customInput : undefined,
    });

    return NextResponse.json(result);
  } catch (err: any) {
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
          message: err?.message || 'Judge execution error',
          explanation: 'An unexpected error occurred in the judge service.',
          suggestion: 'Retry running your solution.',
        },
      },
      { status: 500 }
    );
  }
}
