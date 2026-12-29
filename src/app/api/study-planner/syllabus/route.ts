import { NextResponse } from 'next/server';
import { BMSCE_SEM5_CSE_PRESET, PlannerCourse } from '@/lib/study-planner-data';

interface SyllabusLookupRequest {
  college?: string;
  department?: string;
  startYear?: number;
  endYear?: number;
  currentSem?: number;
}

const BMSCE_CSE_BY_SEM: Record<number, PlannerCourse[]> = {
  3: [
    { id: 'ds', code: '23CS3PCDSC', name: 'Data Structures & Applications', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Stacks, queues, linked lists, trees, graphs, hashing.', resources: [] },
    { id: 'ddco', code: '23CS3PCDCO', name: 'Digital Design & Computer Organization', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Combinational/sequential circuits, ALU, pipelining.', resources: [] },
    { id: 'os', code: '23CS3PCOPS', name: 'Operating Systems', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Processes, scheduling, synchronization, deadlocks, memory.', resources: [] },
    { id: 'oops', code: '23CS3PCOOP', name: 'Object Oriented Programming with Java', credits: 3, ltp: '2-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Classes, inheritance, interfaces, exceptions, collections.', resources: [] },
    { id: 'math3', code: '23MA3BSMAT', name: 'Discrete Mathematics & Statistics', credits: 3, ltp: '3-0-0', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Logic, relations, graph theory, probability distributions.', resources: [] },
  ],
  4: [
    { id: 'ada', code: '23CS4PCADA', name: 'Analysis & Design of Algorithms', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Divide & conquer, greedy, DP, backtracking, NP-completeness.', resources: [] },
    { id: 'dbms', code: '23CS4PCDBM', name: 'Database Management Systems', credits: 4, ltp: '3-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'ER modeling, relational algebra, SQL, normalization, transactions.', resources: [] },
    { id: 'mc', code: '23CS4PCMIC', name: 'Microcontrollers & Embedded Systems', credits: 3, ltp: '2-0-1', ciePattern: 'CIE (50) + SEE (50)', cie: 0, see: 40, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'ARM architecture, interrupts, timers, interfacing.', resources: [] },
    { id: 'cp4', code: '23BS4AECPP', name: 'Competitive Programming Practice (C/C++)', credits: 1, ltp: '0-0-1', ciePattern: 'Lab (50) + SEE (50)', cie: 0, see: 45, isElective: false, included: true, examDate: '', attendedClasses: 0, totalClasses: 0, desc: 'Pointers, structs, linked lists, OOP & STL drills.', resources: [] },
  ],
  5: BMSCE_SEM5_CSE_PRESET,
};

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

  const isBmsce = /bms|bmsce/i.test(college);
  const isCse = /\bcse\b|computer\s*science/i.test(department);

  const [onlineReferences] = await Promise.all([
    fetchOnlineSyllabusReferences(college, department, currentSem),
  ]);

  if (isBmsce && isCse && BMSCE_CSE_BY_SEM[currentSem]) {
    return NextResponse.json({
      found: true,
      sourceLabel: `Verified BMSCE ${department.toUpperCase()} Semester ${currentSem} Scheme`,
      onlineReferences,
      courses: BMSCE_CSE_BY_SEM[currentSem],
      message:
        'Review core subjects and toggle any electives, add missed courses, or remove extras before confirming.',
    });
  }

  // Honest generic template when college/sem isn't in verified registry and online API doesn't expose raw PDFs
  return NextResponse.json({
    found: false,
    sourceLabel: onlineReferences.length > 0 ? 'Online Search References Found' : 'Custom Syllabus Entry',
    onlineReferences,
    courses: [],
    message:
      onlineReferences.length > 0
        ? `Found ${onlineReferences.length} online reference link(s) for ${college} ${department} Sem ${currentSem}. Add your exact courses/electives below and confirm.`
        : `No structured pre-loaded scheme found for ${college} (${department}, Sem ${currentSem}). Add your semester courses & electives below and confirm.`,
  });
}
