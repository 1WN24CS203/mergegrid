import type {
  GateCbtQuestion,
  GateSectionId,
  GateSubTopic,
  GateTopicVideo,
} from '../gate-cbt-types';

export function ytPlaylist(
  label: string,
  channel: string,
  listId: string,
  startIndex?: number
): GateTopicVideo {
  const indexParam = startIndex && startIndex > 0 ? `&index=${startIndex}` : '';
  return {
    label,
    channel,
    youtubeUrl: `https://www.youtube.com/playlist?list=${listId}`,
    embedUrl: `https://www.youtube.com/embed/videoseries?list=${listId}${indexParam}&rel=0`,
  };
}

export function ytVideo(label: string, channel: string, videoId: string): GateTopicVideo {
  return {
    label,
    channel,
    youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
    embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0`,
  };
}

export function parseYouTubeToEmbed(raw: string): { youtubeUrl: string; embedUrl: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return {
      youtubeUrl: `https://www.youtube.com/watch?v=${trimmed}`,
      embedUrl: `https://www.youtube.com/embed/${trimmed}?rel=0`,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const allowedHosts = ['youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'youtu.be'];
  if (!allowedHosts.includes(host)) {
    return null;
  }

  const listId = parsed.searchParams.get('list');
  if (host === 'youtu.be') {
    const vid = parsed.pathname.split('/').filter(Boolean)[0];
    if (vid && /^[a-zA-Z0-9_-]{11}$/.test(vid)) {
      return {
        youtubeUrl: `https://www.youtube.com/watch?v=${vid}${listId ? `&list=${listId}` : ''}`,
        embedUrl: listId
          ? `https://www.youtube.com/embed/${vid}?list=${listId}&rel=0`
          : `https://www.youtube.com/embed/${vid}?rel=0`,
      };
    }
    return null;
  }

  if (parsed.pathname.startsWith('/playlist') && listId) {
    return {
      youtubeUrl: `https://www.youtube.com/playlist?list=${listId}`,
      embedUrl: `https://www.youtube.com/embed/videoseries?list=${listId}&rel=0`,
    };
  }

  if (parsed.pathname.startsWith('/embed/')) {
    const seg = parsed.pathname.split('/')[2];
    if (seg === 'videoseries' && listId) {
      return {
        youtubeUrl: `https://www.youtube.com/playlist?list=${listId}`,
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${listId}&rel=0`,
      };
    }
    if (seg && /^[a-zA-Z0-9_-]{11}$/.test(seg)) {
      return {
        youtubeUrl: `https://www.youtube.com/watch?v=${seg}`,
        embedUrl: `https://www.youtube.com/embed/${seg}?rel=0`,
      };
    }
  }

  if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/live/')) {
    const seg = parsed.pathname.split('/')[2];
    if (seg && /^[a-zA-Z0-9_-]{11}$/.test(seg)) {
      return {
        youtubeUrl: `https://www.youtube.com/watch?v=${seg}`,
        embedUrl: `https://www.youtube.com/embed/${seg}?rel=0`,
      };
    }
  }

  const v = parsed.searchParams.get('v');
  if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) {
    return {
      youtubeUrl: `https://www.youtube.com/watch?v=${v}${listId ? `&list=${listId}` : ''}`,
      embedUrl: listId
        ? `https://www.youtube.com/embed/${v}?list=${listId}&rel=0`
        : `https://www.youtube.com/embed/${v}?rel=0`,
    };
  }

  if (listId) {
    return {
      youtubeUrl: `https://www.youtube.com/playlist?list=${listId}`,
      embedUrl: `https://www.youtube.com/embed/videoseries?list=${listId}&rel=0`,
    };
  }

  return null;
}

export function makeMcq(params: {
  id: string;
  section?: GateSectionId;
  subject: GateCbtQuestion['subject'];
  marks: 1 | 2;
  prompt: string;
  codeSnippet?: string;
  correct: string;
  distractors: string[];
  explanation: string;
  seed?: number;
}): GateCbtQuestion {
  const uniqueOpts: string[] = [params.correct];
  for (const d of params.distractors) {
    if (d && !uniqueOpts.includes(d) && !/^Option \d+$/i.test(d)) {
      uniqueOpts.push(d);
    }
    if (uniqueOpts.length === 4) break;
  }
  let fallbackIdx = 1;
  while (uniqueOpts.length < 4) {
    const cand = `None of the above (${fallbackIdx++})`;
    if (!uniqueOpts.includes(cand)) uniqueOpts.push(cand);
  }
  const rot = Math.abs(params.seed ?? params.id.length) % 4;
  const options = [
    uniqueOpts[(4 - rot) % 4],
    uniqueOpts[(5 - rot) % 4],
    uniqueOpts[(6 - rot) % 4],
    uniqueOpts[(7 - rot) % 4],
  ];
  const correctMcqIndex = options.indexOf(params.correct);

  return {
    id: params.id,
    section: params.section ?? (params.subject === 'General Aptitude' ? 'GA' : 'CS'),
    subject: params.subject,
    type: 'MCQ',
    marks: params.marks,
    prompt: params.prompt,
    ...(params.codeSnippet ? { codeSnippet: params.codeSnippet } : {}),
    options,
    correctMcqIndex,
    explanation: params.explanation,
  };
}

export function makeMsq(params: {
  id: string;
  section?: GateSectionId;
  subject: GateCbtQuestion['subject'];
  marks: 1 | 2;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndices: number[];
  explanation: string;
}): GateCbtQuestion {
  return {
    id: params.id,
    section: params.section ?? (params.subject === 'General Aptitude' ? 'GA' : 'CS'),
    subject: params.subject,
    type: 'MSQ',
    marks: params.marks,
    prompt: params.prompt,
    ...(params.codeSnippet ? { codeSnippet: params.codeSnippet } : {}),
    options: params.options,
    correctMsqIndices: params.correctIndices,
    explanation: params.explanation,
  };
}

export function makeNat(params: {
  id: string;
  section?: GateSectionId;
  subject: GateCbtQuestion['subject'];
  marks: 1 | 2;
  prompt: string;
  codeSnippet?: string;
  answer: number;
  tolerance?: number;
  explanation: string;
}): GateCbtQuestion {
  return {
    id: params.id,
    section: params.section ?? (params.subject === 'General Aptitude' ? 'GA' : 'CS'),
    subject: params.subject,
    type: 'NAT',
    marks: params.marks,
    prompt: params.prompt,
    ...(params.codeSnippet ? { codeSnippet: params.codeSnippet } : {}),
    correctNatValue: params.answer,
    natTolerance: params.tolerance ?? 0,
    explanation: params.explanation,
  };
}

export function sanitizeLegacyQuestion(q: GateCbtQuestion): GateCbtQuestion | null {
  if (q.options && q.options.some((o) => /^Option \d+$/i.test(o))) {
    return null;
  }
  return q;
}

export function buildSubTopic(
  meta: Omit<GateSubTopic, 'questions'>,
  seedQuestions: GateCbtQuestion[],
  generator: (index: number, neededId: string) => GateCbtQuestion,
  minCount = 100
): GateSubTopic {
  const seenPrompts = new Set<string>();
  const seenIds = new Set<string>();
  const out: GateCbtQuestion[] = [];

  for (const raw of seedQuestions) {
    const clean = sanitizeLegacyQuestion(raw);
    if (!clean) continue;
    const pKey = clean.prompt.trim().toLowerCase();
    if (seenIds.has(clean.id) || seenPrompts.has(pKey)) continue;
    seenIds.add(clean.id);
    seenPrompts.add(pKey);
    out.push({
      ...clean,
      topicId: meta.id,
      topicTitle: meta.title,
    });
  }

  let genIdx = 0;
  let seq = out.length + 1;
  let safety = 0;
  while (out.length < minCount && safety < minCount * 6) {
    safety++;
    const nextId = `gq-${meta.slug}-${String(seq).padStart(3, '0')}`;
    const q = generator(genIdx++, nextId);
    const pKey = q.prompt.trim().toLowerCase();
    if (seenIds.has(q.id) || seenPrompts.has(pKey)) {
      continue;
    }
    seenIds.add(q.id);
    seenPrompts.add(pKey);
    out.push({
      ...q,
      topicId: meta.id,
      topicTitle: meta.title,
    });
    seq++;
  }

  return {
    ...meta,
    questions: out,
  };
}
