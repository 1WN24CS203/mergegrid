import { NextResponse } from 'next/server';

async function resolveLeetCodeQuestionId(slug: string): Promise<string | null> {
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: `https://leetcode.com/problems/${slug}/`,
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      body: JSON.stringify({
        query: 'query qid($titleSlug: String!) { question(titleSlug: $titleSlug) { questionId } }',
        variables: { titleSlug: slug },
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data?.question?.questionId || null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { slug, questionId, lang, code, sessionToken, csrfToken } = body;

    if (!slug || !code || !String(code).trim()) {
      return NextResponse.json(
        { success: false, error: 'Problem slug and non-empty code are required' },
        { status: 400 }
      );
    }

    if (!sessionToken) {
      return NextResponse.json({
        success: false,
        requiresSession: true,
        message:
          'Connect your LeetCode session in Platform Sync Settings (or install the 1-Click Auto-Fill Bookmarklet) to transfer & submit directly without pasting.',
      });
    }

    const leetCodeLangMap: Record<string, string> = {
      c: 'c',
      cpp: 'cpp',
      java: 'java',
      python: 'python3',
      typescript: 'typescript',
      javascript: 'javascript',
      csharp: 'csharp',
      go: 'golang',
      rust: 'rust',
      kotlin: 'kotlin',
      swift: 'swift',
      ruby: 'ruby',
      php: 'php',
      scala: 'scala',
      dart: 'dart',
    };
    const leetLang = leetCodeLangMap[lang] || 'typescript';

    // LeetCode's /submit/ endpoint strictly requires the numeric question_id
    let resolvedQuestionId =
      questionId && /^\d+$/.test(String(questionId)) ? String(questionId) : null;
    if (!resolvedQuestionId) {
      resolvedQuestionId = await resolveLeetCodeQuestionId(slug);
    }

    const submitUrl = `https://leetcode.com/problems/${slug}/submit/`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Referer: `https://leetcode.com/problems/${slug}/`,
      Origin: 'https://leetcode.com',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      Cookie: `LEETCODE_SESSION=${sessionToken}; ${csrfToken ? `csrftoken=${csrfToken};` : ''}`,
    };

    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }

    const submitRes = await fetch(submitUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        lang: leetLang,
        question_id: resolvedQuestionId || undefined,
        typed_code: code,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!submitRes.ok) {
      const errText = await submitRes.text();
      return NextResponse.json(
        {
          success: false,
          requiresSession: submitRes.status === 403 || submitRes.status === 401,
          message:
            submitRes.status === 403 || submitRes.status === 401
              ? 'LeetCode session token expired or invalid CSRF token. Update them in Platform Sync Settings.'
              : `LeetCode submit returned HTTP ${submitRes.status}`,
          details: errText.slice(0, 300),
        },
        { status: 200 }
      );
    }

    const submitData = await submitRes.json();
    const submissionId = submitData.submission_id;

    if (!submissionId) {
      return NextResponse.json({
        success: false,
        message: 'No submission ID returned by LeetCode',
        raw: submitData,
      });
    }

    let checkResult: any = null;
    for (let i = 0; i < 8; i++) {
      await new Promise((r) => setTimeout(r, 1100));
      const checkRes = await fetch(
        `https://leetcode.com/submissions/detail/${submissionId}/check/`,
        { headers, signal: AbortSignal.timeout(5000) }
      );
      if (checkRes.ok) {
        checkResult = await checkRes.json();
        if (checkResult.state === 'SUCCESS') {
          break;
        }
      }
    }

    return NextResponse.json({
      success: true,
      submissionId,
      result: checkResult || { state: 'PENDING' },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Server error communicating with LeetCode' },
      { status: 500 }
    );
  }
}
