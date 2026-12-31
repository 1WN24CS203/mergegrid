import { NextResponse } from 'next/server';
import { getSchemeCoursesForSemester } from '@/lib/study-planner-data';

interface SyllabusLookupRequest {
  college?: string;
  department?: string;
  startYear?: number;
  endYear?: number;
  currentSem?: number;
  creditPattern?: string;
}

async function fetchOnlineSyllabusReferences(
  college: string,
  department: string,
  sem: number
): Promise<Array<{ title: string; url: string }>> {
  const query = `${college} ${department} semester ${sem} syllabus scheme`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
      { signal: controller.signal }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      AbstractURL?: string;
      Heading?: string;
      RelatedTopics?: Array<{ Text?: string; FirstURL?: string }>;
    };

    const refs: Array<{ title: string; url: string }> = [];
    if (data.AbstractURL && data.Heading) {
      refs.push({ title: data.Heading, url: data.AbstractURL });
    }
    if (Array.isArray(data.RelatedTopics)) {
      for (const item of data.RelatedTopics.slice(0, 4)) {
        if (item.FirstURL && item.Text) {
          refs.push({ title: item.Text.slice(0, 90), url: item.FirstURL });
        }
      }
    }
    return refs;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: Request) {
  let body: SyllabusLookupRequest;
  try {
    body = (await req.json()) as SyllabusLookupRequest;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const college = (body.college || '').trim();
  const department = (body.department || '').trim();
  const currentSem = Math.min(10, Math.max(1, Number(body.currentSem) || 5));

  if (!college || !department) {
    return NextResponse.json(
      { error: 'College name and department are required.' },
      { status: 400 }
    );
  }

  const [onlineReferences] = await Promise.all([
    fetchOnlineSyllabusReferences(college, department, currentSem),
  ]);

  const schemeMatch = getSchemeCoursesForSemester(
    college,
    department,
    currentSem,
    body.creditPattern
  );

  if (schemeMatch.found) {
    return NextResponse.json({
      found: true,
      sourceLabel: schemeMatch.label,
      onlineReferences,
      courses: schemeMatch.courses,
      message: 'Review core subjects and electives below, or add/remove any course.',
    });
  }

  return NextResponse.json({
    found: false,
    sourceLabel: onlineReferences.length > 0 ? 'Online References Found' : 'No Matching Scheme',
    onlineReferences,
    courses: [],
    message:
      'Auto-fetch did not find a structured course table for this college/semester. Copy your previous semester structure, pick a template, or add courses manually.',
  });
}
