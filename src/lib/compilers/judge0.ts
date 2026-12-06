import type { SupportedLanguage } from '../judge-specs';

export interface Judge0RunResult {
  stdout: string;
  stderr: string;
  compileOutput: string;
  exitCode: number;
  statusId: number;
  statusDescription: string;
  isInfraError: boolean;
}

/**
 * Verified Judge0 CE (https://ce.judge0.com) language IDs (ordered newest -> legacy fallback)
 */
export const JUDGE0_DEFAULT_IDS: Record<SupportedLanguage, number[]> = {
  typescript: [101, 94, 74],
  javascript: [102, 93, 63],
  python: [109, 100, 71],
  java: [91, 62],
  cpp: [105, 54],
  c: [103, 50],
  csharp: [51],
  go: [107, 95, 60],
  rust: [108, 73],
  kotlin: [111, 78],
  swift: [83],
  ruby: [72],
  php: [98, 68],
  scala: [112, 81],
  dart: [90],
};

type Judge0LangCache = {
  timestamp: number;
  idsByLang: Partial<Record<SupportedLanguage, number[]>>;
};

let judge0LangCache: Judge0LangCache | null = null;
let judge0AuthBlockedUntil = 0;

function encodeBase64(text: string): string {
  return Buffer.from(text, 'utf8').toString('base64');
}

function decodeBase64(b64?: string | null): string {
  if (!b64) return '';
  try {
    return Buffer.from(b64, 'base64').toString('utf8');
  } catch {
    return b64;
  }
}

function getJudge0EndpointConfig(): { baseUrl: string; headers: Record<string, string> } {
  const customUrl = (process.env.JUDGE0_API_URL || '').trim().replace(/\/+$/, '');
  const apiKey = (process.env.JUDGE0_API_KEY || '').trim();
  const baseUrl = customUrl || 'https://ce.judge0.com';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (apiKey) {
    if (baseUrl.includes('rapidapi.com')) {
      headers['X-RapidAPI-Key'] = apiKey;
      headers['X-RapidAPI-Host'] = new URL(baseUrl).host;
    } else {
      headers['X-Auth-Token'] = apiKey;
      headers['Authorization'] = `Bearer ${apiKey}`;
    }
  }

  return { baseUrl, headers };
}

async function resolveJudge0IdsFromServer(lang: SupportedLanguage): Promise<number[]> {
  if (judge0LangCache && Date.now() - judge0LangCache.timestamp < 1000 * 60 * 60 * 6) {
    const cached = judge0LangCache.idsByLang[lang];
    if (cached && cached.length > 0) return cached;
  }

  const { baseUrl, headers } = getJudge0EndpointConfig();
  try {
    const res = await fetch(`${baseUrl}/languages`, {
      headers,
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return JUDGE0_DEFAULT_IDS[lang];

    const list: Array<{ id: number; name: string }> = await res.json();
    if (!Array.isArray(list) || list.length === 0) return JUDGE0_DEFAULT_IDS[lang];

    const matchers: Record<SupportedLanguage, (name: string) => boolean> = {
      typescript: (n) => n.startsWith('TypeScript'),
      javascript: (n) => n.startsWith('JavaScript'),
      python: (n) => n.startsWith('Python (3') || n === 'Python (3.8.1)',
      java: (n) => n.startsWith('Java ('),
      cpp: (n) => n.startsWith('C++ ('),
      c: (n) => n.startsWith('C (') && !n.startsWith('C++') && !n.startsWith('C#'),
      csharp: (n) => n.startsWith('C#'),
      go: (n) => n.startsWith('Go ('),
      rust: (n) => n.startsWith('Rust ('),
      kotlin: (n) => n.startsWith('Kotlin'),
      swift: (n) => n.startsWith('Swift'),
      ruby: (n) => n.startsWith('Ruby'),
      php: (n) => n.startsWith('PHP'),
      scala: (n) => n.startsWith('Scala'),
      dart: (n) => n.startsWith('Dart'),
    };

    const nextMap: Partial<Record<SupportedLanguage, number[]>> = {};
    (Object.keys(matchers) as SupportedLanguage[]).forEach((k) => {
      const matched = list
        .filter((item) => matchers[k](item.name))
        .map((item) => item.id)
        .sort((a, b) => b - a);
      nextMap[k] = Array.from(new Set([...matched, ...JUDGE0_DEFAULT_IDS[k]])).slice(0, 3);
    });

    judge0LangCache = { timestamp: Date.now(), idsByLang: nextMap };
    return nextMap[lang] || JUDGE0_DEFAULT_IDS[lang];
  } catch {
    return JUDGE0_DEFAULT_IDS[lang];
  }
}

export async function runOnJudge0(params: {
  lang: SupportedLanguage;
  sourceCode: string;
  timeoutMs?: number;
}): Promise<Judge0RunResult | null> {
  const { lang, sourceCode, timeoutMs = 7000 } = params;
  const { baseUrl, headers } = getJudge0EndpointConfig();

  // Skip keyless ce.judge0.com for 5 minutes if it recently returned 401/403 (0ms fast-path to parallel sandboxes)
  if (!process.env.JUDGE0_API_KEY && baseUrl === 'https://ce.judge0.com' && Date.now() < judge0AuthBlockedUntil) {
    return null;
  }

  // Start immediately with verified default IDs (no preflight /languages latency!).
  // Only refresh /languages dynamically if the first ID is rejected with invalid language_id.
  let candidateIds = judge0LangCache?.idsByLang[lang] || JUDGE0_DEFAULT_IDS[lang];

  for (let idx = 0; idx < candidateIds.length; idx++) {
    const languageId = candidateIds[idx];
    try {
      const res = await fetch(`${baseUrl}/submissions?base64_encoded=true&wait=true`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          language_id: languageId,
          source_code: encodeBase64(sourceCode),
          stdin: '',
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      // Handle invalid/deprecated language ID cleanly by refreshing live IDs once
      if (res.status === 422 && idx === 0 && !judge0LangCache) {
        const refreshed = await resolveJudge0IdsFromServer(lang);
        if (refreshed.length > 0 && refreshed[0] !== languageId) {
          candidateIds = refreshed;
          idx = -1;
          continue;
        }
      }

      if (res.status === 401 || res.status === 403 || res.status === 429) {
        if (!process.env.JUDGE0_API_KEY && baseUrl === 'https://ce.judge0.com' && res.status !== 429) {
          judge0AuthBlockedUntil = Date.now() + 1000 * 60 * 5;
        }
        // Endpoint requires auth/key or is rate-limited — fall back immediately without wasting retries
        return null;
      }

      if (!res.ok) {
        continue;
      }

      let data = await res.json();

      // If Judge0 queued asynchronously (wait=true throttled under load), poll briefly
      if (data?.token && (!data?.status || data.status.id <= 2)) {
        const pollToken = data.token;
        for (let attempt = 0; attempt < 12; attempt++) {
          await new Promise((r) => setTimeout(r, 300));
          const pollRes = await fetch(
            `${baseUrl}/submissions/${encodeURIComponent(pollToken)}?base64_encoded=true`,
            { headers, signal: AbortSignal.timeout(3500) }
          );
          if (pollRes.ok) {
            data = await pollRes.json();
            if (data?.status && data.status.id > 2) break;
          }
        }
      }

      const statusId = Number(data?.status?.id || 0);
      const statusDesc = String(data?.status?.description || '');
      const stdout = decodeBase64(data?.stdout);
      const stderr = decodeBase64(data?.stderr);
      const compileOutput = decodeBase64(data?.compile_output);
      const message = decodeBase64(data?.message);

      // Still queued or internal Judge0 error (status 13 = Internal Error, 14 = Exec Format Error)
      if (statusId === 0 || statusId <= 2 || statusId >= 13) {
        continue;
      }

      const combinedErr = [compileOutput, stderr, message].filter(Boolean).join('\n').trim();
      const exitCode = statusId === 3 || statusId === 4 ? 0 : 1;

      return {
        stdout,
        stderr: combinedErr,
        compileOutput,
        exitCode,
        statusId,
        statusDescription: statusDesc,
        isInfraError: false,
      };
    } catch {
      // Try next Judge0 language ID if available
    }
  }

  return null;
}
