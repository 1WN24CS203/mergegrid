import { NextResponse } from 'next/server';

const detailCache = new Map<string, { timestamp: number; data: any }>();
const CACHE_TTL = 1000 * 60 * 60 * 12;

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug) {
    return NextResponse.json({ error: 'Missing slug' }, { status: 400 });
  }

  const cached = detailCache.get(slug);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return NextResponse.json(cached.data);
  }

  try {
    const query = `
      query questionData($titleSlug: String!) {
        question(titleSlug: $titleSlug) {
          questionId
          questionFrontendId
          title
          content
          exampleTestcases
          codeSnippets {
            lang
            langSlug
            code
          }
        }
      }
    `;

    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: `https://leetcode.com/problems/${slug}/`,
        'User-Agent': 'Mozilla/5.0 (MergeGrid)',
      },
      body: JSON.stringify({ query, variables: { titleSlug: slug } }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return NextResponse.json({ success: false }, { status: 200 });
    }

    const json = await res.json();
    const q = json?.data?.question;
    if (!q) {
      return NextResponse.json({ success: false }, { status: 200 });
    }

    // Strip HTML tags safely to readable plain text
    const plainDescription = (q.content || '')
      .replace(/<pre>[\s\S]*?<\/pre>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1200);

    const starterCode: Record<string, string> = {};
    const snippetLangMap: Record<string, string> = {
      c: 'c',
      cpp: 'cpp',
      java: 'java',
      python3: 'python',
      typescript: 'typescript',
      javascript: 'javascript',
      csharp: 'csharp',
      golang: 'go',
      rust: 'rust',
      kotlin: 'kotlin',
      swift: 'swift',
      ruby: 'ruby',
      php: 'php',
      scala: 'scala',
      dart: 'dart',
    };

    if (Array.isArray(q.codeSnippets)) {
      for (const snip of q.codeSnippets) {
        const mapped = snippetLangMap[snip.langSlug];
        if (mapped && snip.code) {
          starterCode[mapped] = snip.code;
        }
      }
    }

    const payload = {
      success: true,
      questionId: q.questionId,
      frontendId: q.questionFrontendId,
      description: plainDescription,
      starterCode,
    };

    detailCache.set(slug, { timestamp: Date.now(), data: payload });
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
