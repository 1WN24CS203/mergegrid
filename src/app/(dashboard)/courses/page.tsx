'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  ExternalLink,
  Flame,
  GraduationCap,
  Layers,
  ListChecks,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  PlayCircle,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Trophy,
  X,
  AlertCircle,
  Wand2,
  Zap,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { CodeEditor, formatCodeIndentation } from '@/components/ui/code-editor';
import { GateCbtSimulator } from '@/components/gate/gate-cbt-simulator';
import { GateTopicPractice } from '@/components/gate/gate-topic-practice';
import { GateVideoPlayer } from '@/components/gate/gate-video-player';
import { AddVerifiedCourseModal } from '@/components/gate/add-verified-course-modal';
import { AptitudeCourseHub } from '@/components/aptitude/aptitude-course-hub';
import { APTITUDE_COURSE_META } from '@/data/aptitudeCourseData';
import {
  prepareRandomizedCbtExam,
  shuffleArray,
} from '@/lib/micro-courses/question-randomizer';
import {
  GATE_VIDEO_UNLOCK_PCT,
  readAllTopicVideoProgress,
  type TopicVideoWatchState,
} from '@/lib/micro-courses/gate-video-progress';
import type { StoredMicroCourseSubmission } from '@/lib/course-governance-types';
import { createClient } from '@/lib/supabase/client';
import {
  buildSubTopicCbtExam,
  buildTopicCbtExam,
  COMPETITIVE_CODING_COURSES,
  CourseModule,
  CourseProblem,
  DSA_DATA_STRUCTURES_COURSES,
  GATE_CBT_EXAMS,
  GATE_CSE_2027_START_ISO,
  GATE_TOPIC_BANKS,
  GateCbtAttemptRecord,
  GateCbtExam,
  GateSubTopic,
  GateTopicBank,
  IterationTrackId,
  MICRO_COURSES,
} from '@/lib/micro-courses';
import {
  formatCustomInputTemplate,
  getProblemStarterCode,
  JUDGE_LANGUAGE_OPTIONS,
  JudgeResponse,
  PROBLEM_JUDGE_SPECS,
  SupportedLanguage,
} from '@/lib/judge-specs';

const SOLVED_STORAGE_KEY = 'mergegrid_course_solved';
const GLOBAL_SOLVED_STORAGE_KEY = 'mergegrid_solved_problems';
const DRAFTS_STORAGE_KEY = 'mergegrid_course_drafts';
const COURSE_SLUG_STORAGE_KEY = 'mergegrid_course_selected_slug';
const COURSE_LANG_STORAGE_KEY = 'mergegrid_course_lang';
const CUSTOM_INPUTS_STORAGE_KEY = 'mergegrid_course_custom_inputs';
const ACTIVE_PROBLEM_STORAGE_KEY = 'mergegrid_course_active_problem';
const GATE_EXAM_DATE_STORAGE_KEY = 'mergegrid_gate_2027_exam_date';
const GATE_CBT_HISTORY_STORAGE_KEY = 'mergegrid_gate_cbt_attempts';
const DEFAULT_GATE_EXAM_DATE = '2027-02-06';

function submissionToCourseBank(sub: StoredMicroCourseSubmission): GateTopicBank {
  return {
    id: sub.id,
    slug: sub.slug,
    subject: 'Algorithms',
    title: sub.title,
    description: sub.description,
    verifiedMeta: {
      sourceUrl: sub.sourceUrl,
      authorityTier: sub.authorityTier,
      verifiedAt: sub.reviewedAt || sub.createdAt,
      customSubjectLabel: sub.subjectLabel,
    },
    videos: sub.topics.flatMap((t) => t.videos),
    subTopics: sub.topics,
    questions: sub.topics.flatMap((t) => t.questions),
  };
}

const difficultyStyles: Record<CourseProblem['difficulty'], string> = {
  Easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

export default function MicroCoursesPage() {
  const { toast } = useToast();
  const [selectedProgram, setSelectedProgram] = useState<'dsa-root-to-high' | 'gate-cse-2027' | 'oa-aptitude-speed' | 'competitive-coding'>('dsa-root-to-high');
  const [dsaCategoryFilter, setDsaCategoryFilter] = useState<'ALL' | 'SERIES' | 'JAVA' | 'CHALLENGE'>('ALL');
  const [cpStageFilter, setCpStageFilter] = useState<'ALL' | 'BMSCE_C' | 'BMSCE_CPP' | 'CONTEST'>('ALL');
  const [gateExamDate, setGateExamDate] = useState(DEFAULT_GATE_EXAM_DATE);
  const [isEditingGateDate, setIsEditingGateDate] = useState(false);
  const [nowTs, setNowTs] = useState<number>(() => new Date('2026-12-09T17:00:00+05:30').getTime());
  const [savedResume, setSavedResume] = useState<{
    courseSlug: string;
    courseTitle: string;
    problem?: CourseProblem;
  } | null>(null);
  const [selectedCourseSlug, setSelectedCourseSlug] = useState<string | null>(null);
  const course = useMemo(
    () => MICRO_COURSES.find((c) => c.slug === selectedCourseSlug) || MICRO_COURSES[0],
    [selectedCourseSlug]
  );
  const courseNumber = useMemo(() => {
    if (course.programId === 'competitive-coding') {
      return COMPETITIVE_CODING_COURSES.findIndex((c) => c.slug === course.slug) + 1;
    }
    return MICRO_COURSES.findIndex((c) => c.slug === course.slug) + 1;
  }, [course.slug, course.programId]);

  const [selectedModuleId, setSelectedModuleId] = useState<IterationTrackId | 'ALL'>('ALL');
  const [courseScrollRatio, setCourseScrollRatio] = useState(0);
  const courseViewRef = useRef<HTMLDivElement | null>(null);
  const moduleRailRef = useRef<HTMLDivElement | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | 'Easy' | 'Medium' | 'Hard'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SOLVED' | 'TODO'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [solvedIds, setSolvedIds] = useState<Set<string>>(new Set());
  const [activeProblem, setActiveProblem] = useState<CourseProblem | null>(null);
  const [activeGateCourse, setActiveGateCourse] = useState<GateTopicBank | null>(null);
  const [activeGateSubTopic, setActiveGateSubTopic] = useState<GateSubTopic | null>(null);
  const [showGateCourseVideo, setShowGateCourseVideo] = useState(false);
  const [videoProgressMap, setVideoProgressMap] = useState<Record<string, TopicVideoWatchState>>(() =>
    readAllTopicVideoProgress()
  );
  const [approvedSubmissions, setApprovedSubmissions] = useState<StoredMicroCourseSubmission[]>([]);
  const [mySubmissions, setMySubmissions] = useState<StoredMicroCourseSubmission[]>([]);
  const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState(false);
  const [activeCbtExam, setActiveCbtExam] = useState<GateCbtExam | null>(null);

  // Mixed-direction scroll (courses page ONLY): vertical scroll drives the 3px reading
  // progress bar AND advances the horizontal module card rail proportionally.
  useEffect(() => {
    const container = courseViewRef.current;
    if (!selectedCourseSlug || activeProblem || activeGateCourse || activeCbtExam || !container) {
      return;
    }

    const scrollParent = container.closest('main') || window;

    const handleScroll = () => {
      let scrollTop = 0;
      let maxScroll = 1;

      if (scrollParent instanceof HTMLElement) {
        scrollTop = scrollParent.scrollTop;
        maxScroll = Math.max(1, scrollParent.scrollHeight - scrollParent.clientHeight);
      } else {
        scrollTop = window.scrollY;
        maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      }

      const ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));
      setCourseScrollRatio(ratio);

      const rail = moduleRailRef.current;
      if (rail) {
        const maxRailScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
        rail.scrollLeft = ratio * maxRailScroll;
      }
    };

    const raf = requestAnimationFrame(handleScroll);
    scrollParent.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      cancelAnimationFrame(raf);
      scrollParent.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [selectedCourseSlug, activeProblem, activeGateCourse, activeCbtExam, selectedModuleId]);
  const [activeCbtSpec, setActiveCbtSpec] = useState<
    | { kind: 'static'; exam: GateCbtExam }
    | { kind: 'topic'; course: GateTopicBank; limit?: number }
    | { kind: 'subtopic'; subTopic: GateSubTopic; limit?: number }
    | null
  >(null);
  const [cbtRunKey, setCbtRunKey] = useState(0);

  const launchCbt = (
    spec:
      | { kind: 'static'; exam: GateCbtExam }
      | { kind: 'topic'; course: GateTopicBank; limit?: number }
      | { kind: 'subtopic'; subTopic: GateSubTopic; limit?: number }
  ) => {
    setActiveCbtSpec(spec);
    const nextExam =
      spec.kind === 'static'
        ? prepareRandomizedCbtExam(spec.exam)
        : spec.kind === 'topic'
          ? buildTopicCbtExam(spec.course, spec.limit)
          : buildSubTopicCbtExam(spec.subTopic, spec.limit);
    setCbtRunKey((k) => k + 1);
    setActiveCbtExam(nextExam);
  };
  const [gateCbtHistory, setGateCbtHistory] = useState<Record<string, GateCbtAttemptRecord>>({});
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('cpp');
  const [userCode, setUserCode] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runOutput, setRunOutput] = useState<JudgeResponse | null>(null);
  const [selectedTestIdx, setSelectedTestIdx] = useState(0);
  const [consoleTab, setConsoleTab] = useState<'closed' | 'custom' | 'result'>('closed');
  const [customInputText, setCustomInputText] = useState('');

  const refreshSubmissions = async () => {
    try {
      const subRes = await fetch('/api/courses/submissions', { cache: 'no-store' });
      if (subRes.ok) {
        const s = await subRes.json();
        setApprovedSubmissions(Array.isArray(s.approvedCourses) ? s.approvedCourses : []);
        setMySubmissions(Array.isArray(s.mySubmissions) ? s.mySubmissions : []);
      }
    } catch {
      // Non-fatal offline
    }
  };

  // Live 60s clock tick + saved GATE 2027 target exam date + submissions hydration
  useEffect(() => {
    setNowTs(Date.now());
    refreshSubmissions();
    try {
      const savedDate = localStorage.getItem(GATE_EXAM_DATE_STORAGE_KEY);
      if (savedDate && /^\d{4}-\d{2}-\d{2}$/.test(savedDate)) {
        setGateExamDate(savedDate);
      }
      const savedHistory = localStorage.getItem(GATE_CBT_HISTORY_STORAGE_KEY);
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        if (parsed && typeof parsed === 'object') {
          setGateCbtHistory(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
    const timer = setInterval(() => setNowTs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Load solved state, saved language, & resume shortcut from localStorage + Supabase
  useEffect(() => {
    try {
      const savedSlug = localStorage.getItem(COURSE_SLUG_STORAGE_KEY);
      const codingCatalog = [...DSA_DATA_STRUCTURES_COURSES, ...COMPETITIVE_CODING_COURSES];
      const savedCourse = savedSlug ? codingCatalog.find((c) => c.slug === savedSlug) : undefined;
      const savedLang = localStorage.getItem(COURSE_LANG_STORAGE_KEY) as SupportedLanguage | null;
      if (savedLang && JUDGE_LANGUAGE_OPTIONS.some((o) => o.id === savedLang)) {
        setSelectedLang(savedLang);
      }
      const savedActiveId = localStorage.getItem(ACTIVE_PROBLEM_STORAGE_KEY);
      let resumeProb: CourseProblem | undefined;
      let resumeCourse = savedCourse;
      if (savedActiveId) {
        for (const c of codingCatalog) {
          const found = c.problems.find((p) => p.id === savedActiveId);
          if (found) {
            resumeProb = found;
            resumeCourse = c;
            break;
          }
        }
      }
      if (resumeCourse) {
        setSavedResume({
          courseSlug: resumeCourse.slug,
          courseTitle: resumeCourse.title,
          problem: resumeProb,
        });
      }
    } catch {
      // Ignore storage errors
    }

    const readLocalSolved = (): Set<string> => {
      const merged = new Set<string>();
      for (const key of [SOLVED_STORAGE_KEY, GLOBAL_SOLVED_STORAGE_KEY]) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              parsed.forEach((id) => {
                if (typeof id === 'string') merged.add(id);
              });
            }
          }
        } catch {
          // Ignore malformed storage
        }
      }
      return merged;
    };

    const writeLocalSolved = (ids: Set<string>) => {
      try {
        const list = Array.from(ids);
        localStorage.setItem(SOLVED_STORAGE_KEY, JSON.stringify(list));

        const existingGlobalRaw = localStorage.getItem(GLOBAL_SOLVED_STORAGE_KEY);
        const existingGlobal: string[] = existingGlobalRaw ? JSON.parse(existingGlobalRaw) : [];
        const combinedGlobal = Array.from(new Set([...(Array.isArray(existingGlobal) ? existingGlobal : []), ...list]));
        localStorage.setItem(GLOBAL_SOLVED_STORAGE_KEY, JSON.stringify(combinedGlobal));
      } catch {
        // Ignore quota errors
      }
    };

    // Hydrate synchronously first so UI renders saved progress without delay
    const initialLocal = readLocalSolved();
    if (initialLocal.size > 0) {
      setSolvedIds((prev) => new Set([...prev, ...initialLocal]));
    }

    const syncWithSupabase = async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
          .from('user_solved_problems')
          .select('problem_id')
          .eq('user_id', user.id);

        const cloudSet = new Set<string>(
          Array.isArray(data) ? data.map((row: { problem_id: string }) => row.problem_id) : []
        );

        // Push any locally saved solves that were never synced to Supabase (e.g. previous schema/offline state)
        const localOnly = Array.from(readLocalSolved()).filter((id) => !cloudSet.has(id));
        if (localOnly.length > 0) {
          await supabase.from('user_solved_problems').upsert(
            localOnly.map((id) => ({ user_id: user.id, problem_id: id })),
            { onConflict: 'user_id,problem_id', ignoreDuplicates: true }
          );
          localOnly.forEach((id) => cloudSet.add(id));
        }

        const latestLocal = readLocalSolved();
        cloudSet.forEach((id) => latestLocal.add(id));
        writeLocalSolved(latestLocal);

        setSolvedIds((prev) => {
          const next = new Set(prev);
          latestLocal.forEach((id) => next.add(id));
          return next;
        });
      } catch {
        // Ignore if table or auth is unavailable offline
      }
    };

    syncWithSupabase();
  }, []);

  // Load custom input draft (or sample 1 default) when switching problems
  useEffect(() => {
    if (!activeProblem) return;
    try {
      const raw = localStorage.getItem(CUSTOM_INPUTS_STORAGE_KEY);
      const map: Record<string, string> = raw ? JSON.parse(raw) : {};
      if (typeof map[activeProblem.slug] === 'string' && map[activeProblem.slug].trim()) {
        setCustomInputText(map[activeProblem.slug]);
      } else {
        setCustomInputText(
          formatCustomInputTemplate(PROBLEM_JUDGE_SPECS[activeProblem.slug], activeProblem.examples)
        );
      }
    } catch {
      setCustomInputText(
        formatCustomInputTemplate(PROBLEM_JUDGE_SPECS[activeProblem.slug], activeProblem.examples)
      );
    }
    setConsoleTab('closed');
  }, [activeProblem?.slug]);

  // Load starter code or saved draft when activeProblem or selectedLang changes
  useEffect(() => {
    if (!activeProblem) return;
    setRunOutput(null);
    setSelectedTestIdx(0);

    try {
      const draftsRaw = localStorage.getItem(DRAFTS_STORAGE_KEY);
      const drafts: Record<string, string> = draftsRaw ? JSON.parse(draftsRaw) : {};
      const key = `${activeProblem.slug}:${selectedLang}`;
      if (drafts[key] !== undefined) {
        setUserCode(drafts[key]);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const starter = getProblemStarterCode(
      { slug: activeProblem.slug, title: activeProblem.title, starterCode: activeProblem.starterCode },
      selectedLang
    );
    setUserCode(starter);
  }, [activeProblem?.slug, selectedLang]);

  const openProblem = (prob: CourseProblem | null) => {
    setActiveProblem(prob);
    try {
      if (prob) {
        localStorage.setItem(ACTIVE_PROBLEM_STORAGE_KEY, prob.id);
      } else {
        localStorage.removeItem(ACTIVE_PROBLEM_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  };

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setSelectedLang(nextLang);
    try {
      localStorage.setItem(COURSE_LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore
    }
  };

  const handleCourseSelect = (slug: string | null, initialModuleId: IterationTrackId | 'ALL' = 'ALL') => {
    setSelectedCourseSlug(slug);
    setSelectedModuleId(initialModuleId);
    setDifficultyFilter('ALL');
    setStatusFilter('ALL');
    setSearchQuery('');
    if (slug) {
      const target = MICRO_COURSES.find((c) => c.slug === slug);
      if (target?.programId === 'gate-cse-2027') {
        setSelectedProgram('gate-cse-2027');
      } else if (target?.programId === 'competitive-coding') {
        setSelectedProgram('competitive-coding');
      } else if (target?.programId === 'dsa-root-to-high') {
        setSelectedProgram('dsa-root-to-high');
      }
    }
    try {
      if (slug) {
        localStorage.setItem(COURSE_SLUG_STORAGE_KEY, slug);
      } else {
        localStorage.removeItem(COURSE_SLUG_STORAGE_KEY);
        localStorage.removeItem(ACTIVE_PROBLEM_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  };

  const handleGateExamDateChange = (nextDate: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDate)) return;
    setGateExamDate(nextDate);
    setIsEditingGateDate(false);
    try {
      localStorage.setItem(GATE_EXAM_DATE_STORAGE_KEY, nextDate);
    } catch {
      // Ignore
    }
  };

  const handleCustomInputChange = (val: string) => {
    setCustomInputText(val);
    if (!activeProblem) return;
    try {
      const raw = localStorage.getItem(CUSTOM_INPUTS_STORAGE_KEY);
      const map: Record<string, string> = raw ? JSON.parse(raw) : {};
      map[activeProblem.slug] = val;
      localStorage.setItem(CUSTOM_INPUTS_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore
    }
  };

  const handleCodeChange = (nextCode: string) => {
    setUserCode(nextCode);
    if (!activeProblem) return;
    try {
      const draftsRaw = localStorage.getItem(DRAFTS_STORAGE_KEY);
      const drafts: Record<string, string> = draftsRaw ? JSON.parse(draftsRaw) : {};
      drafts[`${activeProblem.slug}:${selectedLang}`] = nextCode;
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore quota errors
    }
  };

  const handleResetCode = () => {
    if (!activeProblem) return;
    const starter = getProblemStarterCode(
      { slug: activeProblem.slug, title: activeProblem.title, starterCode: activeProblem.starterCode },
      selectedLang
    );
    setUserCode(starter);
    try {
      const draftsRaw = localStorage.getItem(DRAFTS_STORAGE_KEY);
      const drafts: Record<string, string> = draftsRaw ? JSON.parse(draftsRaw) : {};
      delete drafts[`${activeProblem.slug}:${selectedLang}`];
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore
    }
    setRunOutput(null);
  };

  const markProblemSolved = async (problemId: string) => {
    setSolvedIds((prev) => {
      const next = new Set(prev);
      next.add(problemId);
      try {
        const list = Array.from(next);
        localStorage.setItem(SOLVED_STORAGE_KEY, JSON.stringify(list));

        const existingGlobalRaw = localStorage.getItem(GLOBAL_SOLVED_STORAGE_KEY);
        const existingGlobal: string[] = existingGlobalRaw ? JSON.parse(existingGlobalRaw) : [];
        const combinedGlobal = Array.from(
          new Set([...(Array.isArray(existingGlobal) ? existingGlobal : []), ...list])
        );
        localStorage.setItem(GLOBAL_SOLVED_STORAGE_KEY, JSON.stringify(combinedGlobal));
      } catch {
        // Ignore
      }
      return next;
    });

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('user_solved_problems').upsert(
          {
            user_id: user.id,
            problem_id: problemId,
          },
          { onConflict: 'user_id,problem_id', ignoreDuplicates: true }
        );
        if (error) {
          console.warn('Could not sync course completion to Supabase:', error.message);
        }
      }
    } catch {
      // Non-fatal if Supabase unavailable
    }
  };

  const handleRunTests = async () => {
    if (!activeProblem || isRunning || isSubmitting) return;
    const isCustomMode = consoleTab === 'custom';
    setIsRunning(true);
    setRunOutput(null);
    setSelectedTestIdx(0);

    try {
      const res = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemSlug: activeProblem.slug,
          problemTitle: activeProblem.title,
          language: selectedLang,
          code: userCode,
          mode: 'run',
          examples: activeProblem.examples,
          customInput: isCustomMode ? customInputText : undefined,
        }),
      });
      const result: JudgeResponse = await res.json();
      setRunOutput(result);
      setConsoleTab('result');

      if (result.status === 'success') {
        toast({
          type: 'success',
          title: isCustomMode ? 'Custom Input Executed' : 'Sample Tests Passed',
          message: isCustomMode
            ? `Executed ${result.passedCount}/${result.totalCount} custom test case(s).`
            : `${result.visiblePassed}/${result.visibleTotal} visible test cases passed. Click Submit to verify hidden tests.`,
        });
      } else {
        toast({
          type: 'error',
          title: result.verdict || 'Run Failed',
          message: result.errorDetails?.message || 'Check your output below.',
        });
      }
    } catch {
      toast({
        type: 'error',
        title: 'Judge Unavailable',
        message: 'Could not reach the evaluation service.',
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!activeProblem || isRunning || isSubmitting) return;
    setIsSubmitting(true);
    setRunOutput(null);
    setSelectedTestIdx(0);

    try {
      const res = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemSlug: activeProblem.slug,
          problemTitle: activeProblem.title,
          language: selectedLang,
          code: userCode,
          mode: 'submit',
          examples: activeProblem.examples,
        }),
      });
      const result: JudgeResponse = await res.json();
      setRunOutput(result);
      setConsoleTab('result');

      if (result.status === 'success' && result.verdict === 'Accepted') {
        await markProblemSolved(activeProblem.id);
        toast({
          type: 'success',
          title: 'Accepted!',
          message: `Passed all ${result.passedCount}/${result.totalCount} test cases (${result.visiblePassed} visible + ${result.hiddenPassed} hidden).`,
        });
      } else {
        toast({
          type: 'error',
          title: result.verdict || 'Submission Failed',
          message:
            result.errorDetails?.message ||
            `Passed ${result.passedCount}/${result.totalCount} test cases.`,
        });
      }
    } catch {
      toast({
        type: 'error',
        title: 'Judge Unavailable',
        message: 'Could not reach the evaluation service.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const moduleMap = useMemo(() => {
    const map = new Map<IterationTrackId, CourseModule>();
    course.modules.forEach((m) => map.set(m.id, m));
    return map;
  }, [course.modules]);

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return course.problems.filter((p) => {
      if (selectedModuleId !== 'ALL' && p.moduleId !== selectedModuleId) return false;
      if (difficultyFilter !== 'ALL' && p.difficulty !== difficultyFilter) return false;
      const isSolved = solvedIds.has(p.id);
      if (statusFilter === 'SOLVED' && !isSolved) return false;
      if (statusFilter === 'TODO' && isSolved) return false;
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          p.iterationTag.toLowerCase().includes(q) ||
          String(p.order).includes(q)
        );
      }
      return true;
    });
  }, [course.problems, selectedModuleId, difficultyFilter, statusFilter, searchQuery, solvedIds]);

  const solvedCourseCount = useMemo(
    () => course.problems.filter((p) => solvedIds.has(p.id)).length,
    [course.problems, solvedIds]
  );

  const progressPct = Math.round((solvedCourseCount / course.totalProblems) * 100);

  const navigateAdjacentProblem = (delta: -1 | 1) => {
    if (!activeProblem) return;
    const idx = course.problems.findIndex((p) => p.id === activeProblem.id);
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < course.problems.length) {
      openProblem(course.problems[nextIdx]);
    }
  };

  const totalCpProblems = useMemo(
    () => COMPETITIVE_CODING_COURSES.reduce((acc, mc) => acc + mc.totalProblems, 0),
    []
  );
  const totalCpSolved = useMemo(
    () =>
      COMPETITIVE_CODING_COURSES.reduce(
        (acc, mc) => acc + mc.problems.filter((p) => solvedIds.has(p.id)).length,
        0
      ),
    [solvedIds]
  );

  const filteredCpCourses = useMemo(() => {
    if (cpStageFilter === 'BMSCE_C') {
      return COMPETITIVE_CODING_COURSES.filter(
        (c) => c.slug === 'cp-bmsce-c-core' || c.slug === 'cp-bmsce-structs-lists'
      );
    }
    if (cpStageFilter === 'BMSCE_CPP') {
      return COMPETITIVE_CODING_COURSES.filter(
        (c) => c.slug === 'cp-bmsce-oop-stl' || c.slug === 'cp-bmsce-adv-oop-linear'
      );
    }
    if (cpStageFilter === 'CONTEST') {
      return COMPETITIVE_CODING_COURSES.filter((c) => !c.slug.startsWith('cp-bmsce-'));
    }
    return COMPETITIVE_CODING_COURSES;
  }, [cpStageFilter]);

  const totalDsaProblems = useMemo(
    () => DSA_DATA_STRUCTURES_COURSES.reduce((acc, mc) => acc + mc.totalProblems, 0),
    []
  );
  const totalDsaSolved = useMemo(
    () =>
      DSA_DATA_STRUCTURES_COURSES.reduce(
        (acc, mc) => acc + mc.problems.filter((p) => solvedIds.has(p.id)).length,
        0
      ),
    [solvedIds]
  );

  const filteredDsaCourses = useMemo(() => {
    if (dsaCategoryFilter === 'ALL') return DSA_DATA_STRUCTURES_COURSES;
    if (dsaCategoryFilter === 'CHALLENGE') return DSA_DATA_STRUCTURES_COURSES.filter((c) => c.kind === 'challenge');
    if (dsaCategoryFilter === 'JAVA') return DSA_DATA_STRUCTURES_COURSES.filter((c) => c.kind === 'java-special');
    return DSA_DATA_STRUCTURES_COURSES.filter((c) => c.kind !== 'challenge' && c.kind !== 'java-special');
  }, [dsaCategoryFilter]);

  const customGateCourses = useMemo(
    () => approvedSubmissions.filter((s) => s.programType === 'gate').map(submissionToCourseBank),
    [approvedSubmissions]
  );
  const customDsaCourses = useMemo(
    () => approvedSubmissions.filter((s) => s.programType === 'dsa').map(submissionToCourseBank),
    [approvedSubmissions]
  );

  const allGateCourses = useMemo(
    () => [...GATE_TOPIC_BANKS, ...customGateCourses],
    [customGateCourses]
  );
  const allGateSubTopics = useMemo(
    () => allGateCourses.flatMap((c) => c.subTopics),
    [allGateCourses]
  );
  const allGateQuestions = useMemo(
    () => allGateCourses.flatMap((c) => c.questions),
    [allGateCourses]
  );

  const handleDeleteCustomCourse = async (courseId: string) => {
    try {
      const res = await fetch(`/api/courses/submissions?courseId=${encodeURIComponent(courseId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const d = await res.json();
        toast({ type: 'error', title: 'Delete Failed', message: d.error || 'Not authorized.' });
        return;
      }
      if (activeGateCourse?.id === courseId) {
        setActiveGateCourse(null);
        setActiveGateSubTopic(null);
      }
      await refreshSubmissions();
      toast({ type: 'info', title: 'Verified Micro-Course Removed' });
    } catch {
      toast({ type: 'error', title: 'Could not delete course' });
    }
  };

  const gateCountdown = useMemo(() => {
    const examTargetMs = new Date(`${gateExamDate}T09:30:00+05:30`).getTime();
    const startMs = new Date(`${GATE_CSE_2027_START_ISO}T00:00:00+05:30`).getTime();
    const msLeft = Math.max(0, examTargetMs - nowTs);
    const daysLeft = Math.floor(msLeft / 86400000);
    const hoursLeft = Math.floor((msLeft % 86400000) / 3600000);
    const minsLeft = Math.floor((msLeft % 3600000) / 60000);
    const elapsedDays = Math.max(1, Math.floor(Math.max(0, nowTs - startMs) / 86400000) + 1);
    const gateTotal = allGateQuestions.length;
    const gateSolved = allGateQuestions.filter((q) => solvedIds.has(q.id)).length;
    const gateRemaining = Math.max(0, gateTotal - gateSolved);
    const dailyPace = daysLeft > 0 ? Math.max(1, Math.ceil(gateRemaining / daysLeft)) : gateRemaining;
    const pct = gateTotal > 0 ? Math.round((gateSolved / gateTotal) * 100) : 0;
    return { daysLeft, hoursLeft, minsLeft, elapsedDays, gateTotal, gateSolved, gateRemaining, dailyPace, pct };
  }, [gateExamDate, nowTs, solvedIds, allGateQuestions]);

  const handleSaveGateCbtAttempt = (record: GateCbtAttemptRecord) => {
    setGateCbtHistory((prev) => {
      const existing = prev[record.examId];
      const keepBest =
        existing && existing.score > record.score
          ? { ...record, score: existing.score }
          : record;
      const next = { ...prev, [record.examId]: keepBest };
      try {
        localStorage.setItem(GATE_CBT_HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    toast({
      type: 'success',
      title: 'GATE CBT Exam Submitted',
      message: `${record.score}/${record.maxScore} marks (${record.correctCount} correct, ${record.wrongCount} wrong)`,
    });
  };

  // =========================================================================
  // GATE CBT PRACTICE EXAM SIMULATOR (PURE MCQ/MSQ/NAT)
  // =========================================================================
  if (activeCbtExam) {
    return (
      <GateCbtSimulator
        key={cbtRunKey}
        exam={activeCbtExam}
        onExit={() => {
          setActiveCbtExam(null);
          setActiveCbtSpec(null);
        }}
        onCompleteAttempt={handleSaveGateCbtAttempt}
        onRetake={() => {
          if (activeCbtSpec) launchCbt(activeCbtSpec);
        }}
      />
    );
  }

  // =========================================================================
  // GATE SUB-TOPIC PRACTICE (100+ MCQ/MSQ/NAT PER TOPIC + INLINE YT VIDEO)
  // =========================================================================
  if (activeGateCourse && activeGateSubTopic) {
    return (
      <GateTopicPractice
        key={activeGateSubTopic.id}
        course={activeGateCourse}
        topic={activeGateSubTopic}
        solvedIds={solvedIds}
        onMarkSolved={markProblemSolved}
        onExit={() => setActiveGateSubTopic(null)}
        onSwitchSubTopic={(st) => setActiveGateSubTopic(st)}
        onLaunchCbtExam={(subTopic, limit) => launchCbt({ kind: 'subtopic', subTopic, limit })}
        onVideoProgressUpdated={(topicId, nextState) => {
          setVideoProgressMap((prev) => ({ ...prev, [topicId]: nextState }));
        }}
      />
    );
  }

  // =========================================================================
  // GATE COURSE TOPICS HUB (COURSE DIVIDED BY EVERY TOPIC + 100+ Qs + YT VIDEO)
  // =========================================================================
  if (activeGateCourse) {
    const totalCourseQs = activeGateCourse.questions.length;
    const solvedCourseQs = activeGateCourse.questions.filter((q) => solvedIds.has(q.id)).length;
    const coursePct = totalCourseQs > 0 ? Math.round((solvedCourseQs / totalCourseQs) * 100) : 0;

    return (
      <div className="dark space-y-6 bg-[var(--bg)] text-[var(--text)] border border-[var(--border)] p-4 sm:p-6">
        {/* Top Breadcrumb + Quick Course Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setActiveGateCourse(null);
                setShowGateCourseVideo(false);
              }}
              className="h-8 border-[#30363D] bg-[#161B22] text-[#E6EDF3] hover:bg-[#21262D] gap-1.5 text-xs cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All GATE Courses
            </Button>
            <ChevronRight className="h-3.5 w-3.5 text-[#8B949E]" />
            <span className="font-semibold text-white">{activeGateCourse.title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {allGateCourses.map((gc, idx) => (
              <button
                key={gc.id}
                type="button"
                onClick={() => {
                  setActiveGateCourse(gc);
                  setShowGateCourseVideo(false);
                }}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                  gc.id === activeGateCourse.id
                    ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                    : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-white'
                }`}
              >
                #{String(idx + 1).padStart(2, '0')} {gc.verifiedMeta?.customSubjectLabel || gc.subject}
              </button>
            ))}
          </div>
        </div>

        {/* Course Header Card */}
        <Card className="border-rose-500/30 bg-gradient-to-br from-[#23141E] via-[#141720] to-[#0D1117] p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-rose-500/40 bg-rose-500/15 text-rose-300 gap-1">
                  <GraduationCap className="h-3.5 w-3.5" />
                  GATE CSE 2027 · {activeGateCourse.verifiedMeta?.customSubjectLabel || activeGateCourse.subject}
                </Badge>
                {activeGateCourse.verifiedMeta && (
                  <a
                    href={activeGateCourse.verifiedMeta.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {activeGateCourse.verifiedMeta.authorityTier}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 font-mono text-[11px]">
                  {activeGateCourse.subTopics.length} Topics
                </Badge>
                <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300 font-mono text-[11px]">
                  {totalCourseQs} Objective Qs
                </Badge>
                <Badge className="border-rose-500/30 bg-rose-500/10 text-rose-200 gap-1 text-[11px]">
                  <PlayCircle className="h-3 w-3" />
                  Inline YT Lectures
                </Badge>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {activeGateCourse.title}
              </h1>
              <p className="text-sm text-[#C9D1D9]/80">{activeGateCourse.description}</p>
            </div>

            <div className="min-w-[270px] rounded-xl border border-[#30363D] bg-[#0D1117]/90 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#8B949E]">Course Progress</span>
                <span className="font-mono font-semibold text-emerald-400">
                  {solvedCourseQs}/{totalCourseQs} ({coursePct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#21262D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${coursePct}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                  size="sm"
                  onClick={() => {
                    const nextTopic =
                      activeGateCourse.subTopics.find((st) => st.questions.some((q) => !solvedIds.has(q.id))) ||
                      activeGateCourse.subTopics[0];
                    setActiveGateSubTopic(nextTopic);
                  }}
                  className="bg-rose-600 text-white hover:bg-rose-500 text-xs gap-1 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Practice Next
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowGateCourseVideo((v) => !v)}
                  className="border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20 text-xs gap-1 cursor-pointer"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  {showGateCourseVideo ? 'Hide Playlist' : 'Course Video'}
                </Button>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => launchCbt({ kind: 'topic', course: activeGateCourse, limit: 30 })}
                className="w-full border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 text-xs gap-1.5 cursor-pointer"
              >
                <Calculator className="h-3.5 w-3.5" />
                Launch Full-Course 30-Q CBT Mock
              </Button>
            </div>
          </div>
        </Card>

        {/* Optional Inline Course-Level YouTube Player */}
        {showGateCourseVideo && (
          <GateVideoPlayer
            key={activeGateCourse.id}
            scopeId={activeGateCourse.id}
            topicTitle={activeGateCourse.title}
            videos={activeGateCourse.videos}
          />
        )}

        {/* All Topics Inside This GATE Course */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#8B949E]">
              Topics in {activeGateCourse.subject} ({activeGateCourse.subTopics.length} Topics · 100+ Qs &amp; Embedded YT Video Each)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeGateCourse.subTopics.map((st) => {
              const total = st.questions.length;
              const solved = st.questions.filter((q) => solvedIds.has(q.id)).length;
              const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
              const mcqCnt = st.questions.filter((q) => q.type === 'MCQ').length;
              const msqCnt = st.questions.filter((q) => q.type === 'MSQ').length;
              const natCnt = st.questions.filter((q) => q.type === 'NAT').length;
              const vProg = videoProgressMap[st.id];
              const watchedPct = vProg?.watchedPct ?? 0;
              const isTopicUnlocked = Boolean(vProg?.unlocked || watchedPct >= GATE_VIDEO_UNLOCK_PCT);

              return (
                <div
                  key={st.id}
                  onClick={() => setActiveGateSubTopic(st)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveGateSubTopic(st);
                    }
                  }}
                  className="group flex flex-col justify-between rounded-xl border border-[#30363D] bg-[#161B22] p-5 text-left transition-all hover:-translate-y-0.5 hover:border-rose-500/70 hover:bg-[#1C1822] cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-300">
                        TOPIC {String(st.order).padStart(2, '0')}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Badge
                          className={
                            isTopicUnlocked
                              ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300 font-mono text-[10px]'
                              : 'border-amber-500/30 bg-amber-500/10 text-amber-200 font-mono text-[10px] gap-1'
                          }
                        >
                          {!isTopicUnlocked && <Lock className="h-2.5 w-2.5" />}
                          {isTopicUnlocked ? `Video ${watchedPct}% ✓` : `Video ${watchedPct}%/${GATE_VIDEO_UNLOCK_PCT}%`}
                        </Badge>
                        <Badge className="border-[#30363D] bg-[#0D1117] font-mono text-xs text-emerald-300">
                          {solved}/{total} Qs
                        </Badge>
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-rose-300 transition-colors">
                      {st.title}
                    </h3>
                    <p className="text-xs text-[#8B949E] leading-relaxed">{st.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {st.syllabusTags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#30363D] bg-[#0D1117] px-2 py-0.5 text-[10px] text-[#C9D1D9]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                      <span className="rounded bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 text-sky-300">
                        MCQ: {mcqCnt}
                      </span>
                      <span className="rounded bg-fuchsia-500/10 border border-fuchsia-500/20 px-2 py-0.5 text-fuchsia-300">
                        MSQ: {msqCnt}
                      </span>
                      <span className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-emerald-300">
                        NAT: {natCnt}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#30363D] space-y-2.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                        <PlayCircle className="h-3.5 w-3.5 text-rose-400" />
                        {isTopicUnlocked ? `Review Video / Solve ${total} Qs` : `1. Watch Video (${GATE_VIDEO_UNLOCK_PCT}% to Unlock)`}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isTopicUnlocked) {
                            toast({
                              type: 'error',
                              title: 'Video Required First',
                              message: `Watch at least ${GATE_VIDEO_UNLOCK_PCT}% of "${st.title}" video before launching CBT.`,
                            });
                            setActiveGateSubTopic(st);
                            return;
                          }
                          launchCbt({ kind: 'subtopic', subTopic: st, limit: 30 });
                        }}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                          isTopicUnlocked
                            ? 'border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200'
                            : 'border-[#30363D] bg-[#0D1117] text-[#8B949E]'
                        }`}
                      >
                        {!isTopicUnlocked && <Lock className="h-2.5 w-2.5" />}
                        30-Q CBT
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // WORKBENCH VIEW (ACTIVE DSA PROBLEM)
  // =========================================================================
  if (activeProblem) {
    const mod = moduleMap.get(activeProblem.moduleId);
    const isSolved = solvedIds.has(activeProblem.id);
    const hasPrev = activeProblem.order > 1;
    const hasNext = activeProblem.order < course.totalProblems;
    const visibleResults = runOutput?.testResults?.filter((r) => r.isVisible) ?? [];

    return (
      <div
        className={
          isFullscreen
            ? 'dark fixed inset-0 z-50 flex flex-col bg-[#0D1117] text-[#E6EDF3]'
            : 'dark flex h-[calc(100vh-5rem)] flex-col overflow-hidden rounded-xl border border-[#30363D] bg-[#0D1117] text-[#E6EDF3]'
        }
      >
        {/* Workbench Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] bg-[#161B22] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsFullscreen(false);
                openProblem(null);
              }}
              className="gap-1.5 text-xs text-[#8B949E] hover:text-white"
            >
              <X className="h-4 w-4" />
              Course Map
            </Button>

            <div className="h-4 w-px bg-[#30363D]" />

            <Badge className="border-sky-500/30 bg-sky-500/10 text-sky-400 font-mono text-xs">
              #{String(activeProblem.order).padStart(2, '0')} / {course.totalProblems}
            </Badge>

            <h2 className="text-sm font-semibold text-white truncate max-w-[260px] sm:max-w-md">
              {activeProblem.title}
            </h2>

            <Badge className={`border text-[11px] ${difficultyStyles[activeProblem.difficulty]}`}>
              {activeProblem.difficulty}
            </Badge>

            {isSolved && (
              <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-400 gap-1 text-[11px]">
                <CheckCircle2 className="h-3 w-3" />
                Solved
              </Badge>
            )}
            {course.programId === 'gate-cse-2027' && (
              <Badge className="border-rose-500/30 bg-rose-500/15 text-rose-300 font-mono text-[11px] gap-1">
                <Clock className="h-3 w-3" />
                {gateCountdown.daysLeft}d {gateCountdown.hoursLeft}h to GATE 2027
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!hasPrev}
              onClick={() => navigateAdjacentProblem(-1)}
              className="h-8 border-[#30363D] bg-[#0D1117] px-2.5 text-xs text-[#E6EDF3] hover:bg-[#21262D]"
            >
              <ChevronLeft className="h-3.5 w-3.5 mr-1" />
              Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!hasNext}
              onClick={() => navigateAdjacentProblem(1)}
              className="h-8 border-[#30363D] bg-[#0D1117] px-2.5 text-xs text-[#E6EDF3] hover:bg-[#21262D]"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen((v) => !v)}
              className="h-8 px-2 text-[#8B949E] hover:text-white"
              title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Main Split Layout */}
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12">
          {/* Left Pane: Problem Statement Only (Zero Theory) */}
          <div className="lg:col-span-5 overflow-y-auto border-b lg:border-b-0 lg:border-r border-[#30363D] p-5 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {mod && (
                  <span className="rounded-md bg-[#21262D] px-2.5 py-1 text-[11px] font-medium text-[#8B949E]">
                    Module {mod.order}: {mod.title}
                  </span>
                )}
                <span className="rounded-md border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-300">
                  Iteration: {activeProblem.iterationTag}
                </span>
              </div>

              <h1 className="text-xl font-bold text-white pt-1">
                {activeProblem.order}. {activeProblem.title}
              </h1>
            </div>

            <p className="text-sm leading-relaxed text-[#C9D1D9]">{activeProblem.description}</p>

            {/* Examples */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
                Examples
              </h3>
              {activeProblem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-[#30363D] bg-[#161B22] p-3 font-mono text-xs space-y-1.5"
                >
                  <div>
                    <span className="text-[#8B949E]">Input: </span>
                    <span className="text-[#E6EDF3]">{ex.input}</span>
                  </div>
                  <div>
                    <span className="text-[#8B949E]">Output: </span>
                    <span className="text-emerald-400">{ex.output}</span>
                  </div>
                  {ex.explanation && (
                    <div className="font-sans text-[#8B949E] pt-0.5">
                      Explanation: {ex.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Constraints */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
                Constraints
              </h3>
              <ul className="space-y-1.5 font-mono text-xs text-[#C9D1D9]">
                {activeProblem.constraints.map((c, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-sky-400">•</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Pane: Code Editor & Judge Results */}
          <div className="lg:col-span-7 flex flex-col min-h-0">
            {/* Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] bg-[#161B22] px-4 py-2">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-sky-400" />
                <select
                  value={selectedLang}
                  onChange={(e) => handleLanguageChange(e.target.value as SupportedLanguage)}
                  className="rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1.5 text-xs font-medium text-[#E6EDF3] focus:border-sky-500 focus:outline-none"
                >
                  {JUDGE_LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {course.kind === 'java-special' && selectedLang !== 'java' && (
                  <button
                    onClick={() => handleLanguageChange('java')}
                    className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    Switch to Java (Recommended)
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCodeChange(formatCodeIndentation(userCode, selectedLang))}
                  className="h-7 px-2.5 text-xs text-[#8B949E] hover:text-white gap-1"
                  title="Auto-format Indentation"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Indent
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetCode}
                  className="h-7 px-2.5 text-xs text-[#8B949E] hover:text-white gap-1"
                  title="Reset Starter Code"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </div>

            {/* Editor Surface */}
            <div className="flex-1 min-h-[240px] overflow-hidden bg-[#0D1117]">
              <CodeEditor
                value={userCode}
                onChange={handleCodeChange}
                language={selectedLang}
                resetKey={`${activeProblem.slug}:${selectedLang}`}
                errorLine={runOutput?.status === 'error' ? runOutput.errorDetails?.line ?? null : null}
                className="h-full border-0 rounded-none"
              />
            </div>

            {/* Console Tab Strip (Custom Input & Test Results like LeetCode) */}
            <div className="flex items-center justify-between border-t border-[#30363D] bg-[#161B22] px-4 py-1.5 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConsoleTab((t) => (t === 'custom' ? 'closed' : 'custom'))}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                    consoleTab === 'custom'
                      ? 'bg-sky-500/15 text-sky-300 border border-sky-500/40'
                      : 'text-[#8B949E] hover:text-white'
                  }`}
                >
                  Custom Input
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleTab((t) => (t === 'result' ? 'closed' : 'result'))}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                    consoleTab === 'result'
                      ? 'bg-[#21262D] text-white border border-[#30363D]'
                      : 'text-[#8B949E] hover:text-white'
                  }`}
                >
                  Test Result
                  {runOutput && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        runOutput.status === 'success' ? 'bg-emerald-400' : 'bg-rose-400'
                      }`}
                    />
                  )}
                </button>
              </div>
              {consoleTab !== 'closed' && (
                <button
                  type="button"
                  onClick={() => setConsoleTab('closed')}
                  className="text-[#8B949E] hover:text-white"
                  aria-label="Collapse console"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Custom Input Drawer */}
            {consoleTab === 'custom' && (
              <div className="border-t border-[#30363D] bg-[#161B22] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#8B949E]">
                    Enter parameter values line by line (supports multiple cases):
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCustomInputChange(
                        formatCustomInputTemplate(
                          PROBLEM_JUDGE_SPECS[activeProblem.slug],
                          activeProblem.examples
                        )
                      )
                    }
                    className="text-sky-400 hover:underline cursor-pointer"
                  >
                    Reset to Sample 1
                  </button>
                </div>
                <textarea
                  value={customInputText}
                  onChange={(e) => handleCustomInputChange(e.target.value)}
                  rows={4}
                  spellCheck={false}
                  placeholder="nums = [1, 2, 3, 4]\ntarget = 5"
                  className="w-full rounded-md border border-[#30363D] bg-[#0D1117] p-2.5 font-mono text-xs text-[#E6EDF3] focus:border-sky-500 focus:outline-none resize-y"
                />
              </div>
            )}

            {/* Execution Console / Judge Output */}
            {consoleTab === 'result' && runOutput && (
              <div className="max-h-64 overflow-y-auto border-t border-[#30363D] bg-[#161B22] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-bold ${
                        runOutput.status === 'success' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {runOutput.verdict}
                    </span>
                    <span className="font-mono text-xs text-[#8B949E]">
                      {runOutput.passedCount}/{runOutput.totalCount} Passed
                      {runOutput.runtime ? ` • ${runOutput.runtime}` : ''}
                    </span>
                    {runOutput.errorDetails?.line && (
                      <span className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-300">
                        Line {runOutput.errorDetails.line}
                        {runOutput.errorDetails.column ? `, Col ${runOutput.errorDetails.column}` : ''}
                      </span>
                    )}
                  </div>
                </div>

                {runOutput.errorDetails?.message && (
                  <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-2.5 font-mono text-xs text-rose-300 whitespace-pre-wrap space-y-2">
                    <div className="flex items-center gap-1.5 font-sans font-semibold text-rose-400">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Diagnostic
                    </div>
                    <div>{runOutput.errorDetails.message}</div>
                    {runOutput.errorDetails.offendingLine && (
                      <div className="rounded border border-[#30363D] bg-[#0D1117] p-2 overflow-x-auto text-[#E6EDF3]">
                        <div>
                          <span className="text-[#8B949E] mr-2">
                            {runOutput.errorDetails.line ? `${runOutput.errorDetails.line} | ` : '> '}
                          </span>
                          {runOutput.errorDetails.offendingLine}
                        </div>
                        {runOutput.errorDetails.pointer && (
                          <div className="text-rose-400 font-bold">
                            <span className="text-transparent mr-2">
                              {runOutput.errorDetails.line ? `${runOutput.errorDetails.line} | ` : '> '}
                            </span>
                            {runOutput.errorDetails.pointer}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {visibleResults.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {visibleResults.map((tc, idx) => (
                        <button
                          key={tc.id || idx}
                          onClick={() => setSelectedTestIdx(idx)}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                            selectedTestIdx === idx
                              ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                              : tc.passed
                              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                              : 'border-rose-500/20 bg-rose-500/10 text-rose-400'
                          }`}
                        >
                          {tc.isCustom ? `Custom ${idx + 1}` : `Case ${idx + 1}`} {tc.passed ? '✓' : '✗'}
                        </button>
                      ))}
                    </div>

                    {visibleResults[selectedTestIdx] && (
                      <div className="rounded-md border border-[#30363D] bg-[#0D1117] p-2.5 font-mono text-xs space-y-1">
                        <div>
                          <span className="text-[#8B949E]">Input: </span>
                          <span className="text-[#E6EDF3]">
                            {visibleResults[selectedTestIdx].input}
                          </span>
                        </div>
                        {!visibleResults[selectedTestIdx].isCustom && (
                          <div>
                            <span className="text-[#8B949E]">Expected: </span>
                            <span className="text-emerald-400">
                              {visibleResults[selectedTestIdx].expected}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className="text-[#8B949E]">
                            {visibleResults[selectedTestIdx].isCustom ? 'Your Output: ' : 'Output: '}
                          </span>
                          <span
                            className={
                              visibleResults[selectedTestIdx].passed
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }
                          >
                            {visibleResults[selectedTestIdx].actual ??
                              visibleResults[selectedTestIdx].error ??
                              ''}
                          </span>
                        </div>
                        {visibleResults[selectedTestIdx].stdout && (
                          <div className="pt-1 border-t border-[#30363D] text-[#8B949E]">
                            <span>Stdout: </span>
                            <span className="text-[#C9D1D9]">
                              {visibleResults[selectedTestIdx].stdout}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#30363D] bg-[#161B22] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs text-[#8B949E]">
                <Terminal className="h-3.5 w-3.5 text-sky-400" />
                <span>
                  {consoleTab === 'custom'
                    ? 'Run = Custom Input • Submit = All 8 Cases'
                    : 'Run = 3 Sample Cases • Submit = All 8 Cases'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isRunning || isSubmitting}
                  onClick={handleRunTests}
                  className="border-[#30363D] bg-[#0D1117] text-[#E6EDF3] hover:bg-[#21262D] gap-1.5"
                >
                  {isRunning ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-amber-400" />
                  )}
                  {consoleTab === 'custom' ? 'Run Custom' : 'Run Tests'}
                </Button>
                <Button
                  size="sm"
                  disabled={isRunning || isSubmitting}
                  onClick={handleSubmitSolution}
                  className="bg-emerald-600 text-white hover:bg-emerald-500 gap-1.5"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Submit Solution
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 1: COURSES & SUB-COURSES HUB
  // =========================================================================
  if (!selectedCourseSlug) {
    const dsaPct = totalDsaProblems > 0 ? Math.round((totalDsaSolved / totalDsaProblems) * 100) : 0;
    const cpPct = totalCpProblems > 0 ? Math.round((totalCpSolved / totalCpProblems) * 100) : 0;

    return (
      <div className="dark space-y-6 bg-[var(--bg)] text-[var(--text)] border border-[var(--border)] p-4 sm:p-6">
        {/* Global Micro-Courses Hub Header (Applies to ALL Micro-Courses: DSA + GATE + Community) */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#30363D] bg-[#121720] px-5 py-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300 gap-1 text-[11px]">
                <Layers className="h-3.5 w-3.5" />
                Micro-Courses Hub
              </Badge>
              {approvedSubmissions.length > 0 && (
                <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 text-[11px]">
                  +{approvedSubmissions.length} Verified Community Course{approvedSubmissions.length === 1 ? '' : 's'}
                </Badge>
              )}
            </div>
            <h1 className="text-xl font-extrabold tracking-tight text-white">
              Structured Micro-Courses &amp; Verified Community Curriculum
            </h1>
            <p className="text-xs text-[#8B949E]">
              Master DSA, GATE CSE 2027 &amp; OA Speed-Mastery topic-by-topic, or submit a source-verified micro-course.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              onClick={() => setIsAddCourseModalOpen(true)}
              className="h-9 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold gap-1.5 px-3.5 cursor-pointer shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Add Verified Micro-Course
            </Button>
          </div>
        </div>

        {/* Live Persistent GATE CSE 2027 Countdown Reminder Banner */}
        <Card className="border-rose-500/40 bg-gradient-to-r from-[#221218] via-[#1B1424] to-[#121822] px-5 py-3.5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5">
                <Clock className="h-4 w-4 text-rose-300 animate-pulse" />
                <span className="font-mono text-sm font-bold text-white">
                  {gateCountdown.daysLeft}d {gateCountdown.hoursLeft}h {gateCountdown.minsLeft}m left
                </span>
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white">
                  <span>GATE CSE 2027 Countdown Reminder</span>
                  <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300 font-mono text-[10px]">
                    Day {gateCountdown.elapsedDays} Since Dec 9, 2026
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#C9D1D9]">
                  <span>
                    Target Exam: <strong className="text-white">{gateExamDate}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Solved: <strong className="text-emerald-400">{gateCountdown.gateSolved}/{gateCountdown.gateTotal}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Daily Pace Needed: <strong className="text-amber-300">{gateCountdown.dailyPace} problems/day</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isEditingGateDate ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    defaultValue={gateExamDate}
                    min="2026-12-10"
                    max="2027-04-30"
                    onChange={(e) => handleGateExamDateChange(e.target.value)}
                    className="h-8 rounded-md border border-[#30363D] bg-[#0D1117] px-2 text-xs text-white"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditingGateDate(false)}
                    className="h-8 px-2 text-xs text-[#8B949E]"
                  >
                    Done
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsEditingGateDate(true)}
                  className="h-8 border-[#30363D] bg-[#0D1117]/80 text-xs text-[#C9D1D9] hover:text-white gap-1"
                >
                  <Calendar className="h-3.5 w-3.5 text-rose-300" />
                  Set Exam Date
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => {
                  setSelectedProgram('gate-cse-2027');
                  const nextCourse =
                    allGateCourses.find((tb) => tb.questions.some((q) => !solvedIds.has(q.id))) ||
                    allGateCourses[0];
                  setActiveGateCourse(nextCourse);
                }}
                className="h-8 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold gap-1.5 cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5" />
                Practice GATE 2027 (MCQ)
              </Button>
            </div>
          </div>
        </Card>

        {/* Top-Level Master Course Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* Master Course 1: DSA From Root to Peak */}
          <button
            onClick={() => setSelectedProgram('dsa-root-to-high')}
            className={`text-left rounded-2xl border p-5 transition-all cursor-pointer ${
              selectedProgram === 'dsa-root-to-high'
                ? 'border-sky-500 bg-gradient-to-br from-[#132030] via-[#161B22] to-[#0D1117] shadow-lg shadow-sky-500/10'
                : 'border-[#30363D] bg-[#161B22] hover:border-[#484F58]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 gap-1">
                    <Flame className="h-3.5 w-3.5" />
                    COURSE 01 · DSA SERIES
                  </Badge>
                  <Badge className="border-violet-500/30 bg-violet-500/15 text-violet-300 text-[11px]">
                    Sub-Course: Data Structures
                  </Badge>
                </div>
                <h2 className="text-xl font-extrabold text-white">DSA From Root to Peak</h2>
                <p className="text-xs text-[#8B949E] leading-relaxed">
                  Zero theory roadmap grouped under Data Structures: Arrays, Searching, Strings, HashMap, Java Lists &amp; HashMap Special, Stack, Queue, Linked Lists, Trees, Heap &amp; Trie, Graphs &amp; Challenges.
                </p>
              </div>
              <Badge className="shrink-0 border-emerald-500/30 bg-emerald-500/15 text-emerald-300 font-mono">
                {totalDsaSolved}/{totalDsaProblems}
              </Badge>
            </div>
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#8B949E]">
                <span>{DSA_DATA_STRUCTURES_COURSES.length} Modules (incl. 4 Challenges + Java Special)</span>
                <span className="text-emerald-400 font-semibold">{dsaPct}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500"
                  style={{ width: `${dsaPct}%` }}
                />
              </div>
            </div>
          </button>

          {/* Master Course 2: GATE CSE 2027 Prep */}
          <button
            onClick={() => setSelectedProgram('gate-cse-2027')}
            className={`text-left rounded-2xl border p-5 transition-all cursor-pointer ${
              selectedProgram === 'gate-cse-2027'
                ? 'border-rose-500 bg-gradient-to-br from-[#28141E] via-[#161B22] to-[#0D1117] shadow-lg shadow-rose-500/10'
                : 'border-[#30363D] bg-[#161B22] hover:border-[#484F58]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-rose-500/30 bg-rose-500/15 text-rose-300 gap-1">
                    <GraduationCap className="h-3.5 w-3.5" />
                    COURSE 02 · GATE CSE 2027 PREP
                  </Badge>
                  <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300 font-mono text-[11px]">
                    {gateCountdown.daysLeft} Days Left
                  </Badge>
                </div>
                <h2 className="text-xl font-extrabold text-white">GATE CSE 2027 Prep</h2>
                <p className="text-xs text-[#8B949E] leading-relaxed">
                  100% pure GATE objective format (MCQ · MSQ · NAT — zero coding): {allGateCourses.length} GATE courses divided across {allGateSubTopics.length} topics with inline YouTube lectures &amp; verified custom courses.
                </p>
              </div>
              <Badge className="shrink-0 border-rose-500/30 bg-rose-500/15 text-rose-300 font-mono">
                {gateCountdown.gateSolved}/{gateCountdown.gateTotal}
              </Badge>
            </div>
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#8B949E]">
                <span>{allGateCourses.length} Courses · {allGateSubTopics.length} Topics • {GATE_CBT_EXAMS.length} CBT Mocks</span>
                <span className="text-rose-300 font-semibold">{gateCountdown.pct}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500"
                  style={{ width: `${gateCountdown.pct}%` }}
                />
              </div>
            </div>
          </button>

          {/* Master Course 3: OA & Competitive Aptitude Speed-Mastery */}
          <button
            onClick={() => setSelectedProgram('oa-aptitude-speed')}
            className={`text-left rounded-2xl border p-5 transition-all cursor-pointer ${
              selectedProgram === 'oa-aptitude-speed'
                ? 'border-emerald-500 bg-gradient-to-br from-[#0F241E] via-[#161B22] to-[#0D1117] shadow-lg shadow-emerald-500/10'
                : 'border-[#30363D] bg-[#161B22] hover:border-[#484F58]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300 gap-1">
                    <Zap className="h-3.5 w-3.5" />
                    COURSE 03 · OA SPEED-MASTERY
                  </Badge>
                  <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300 font-mono text-[11px]">
                    &lt;30s Heuristics
                  </Badge>
                </div>
                <h2 className="text-xl font-extrabold text-white">OA &amp; Aptitude Speed-Mastery</h2>
                <p className="text-xs text-[#8B949E] leading-relaxed">
                  Beat Amazon, Goldman Sachs, TCS NQT, Cisco &amp; GATE GA clocks: Trap vs. Trick split-screen, 30s Reflex Drills, Option Elimination &amp; Sci Calculator.
                </p>
              </div>
              <Badge className="shrink-0 border-emerald-500/30 bg-emerald-500/15 text-emerald-300 font-mono">
                {APTITUDE_COURSE_META.lessonCount} Lessons
              </Badge>
            </div>
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#8B949E]">
                <span>{APTITUDE_COURSE_META.moduleCount} Intensive Modules · {APTITUDE_COURSE_META.questionCount}+ Qs</span>
                <span className="text-emerald-300 font-semibold">LIVE</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </button>

          {/* Master Course 4: Competitive Coding Arena */}
          <button
            onClick={() => setSelectedProgram('competitive-coding')}
            className={`text-left rounded-2xl border p-5 transition-all cursor-pointer ${
              selectedProgram === 'competitive-coding'
                ? 'border-amber-500 bg-gradient-to-br from-[#2A1C0E] via-[#161B22] to-[#0D1117] shadow-lg shadow-amber-500/10'
                : 'border-[#30363D] bg-[#161B22] hover:border-[#484F58]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300 gap-1">
                    <Trophy className="h-3.5 w-3.5" />
                    COURSE 04 · COMPETITIVE CODING
                  </Badge>
                  <Badge className="border-orange-500/30 bg-orange-500/15 text-orange-300 font-mono text-[11px]">
                    Contest Track
                  </Badge>
                </div>
                <h2 className="text-xl font-extrabold text-white">Competitive Coding Mastery</h2>
                <p className="text-xs text-[#8B949E] leading-relaxed">
                  Chronological BMSCE syllabus (23BS4AECPP Sessions 1–12: C Core, Structs, Lists, OOP &amp; STL) + 23CS5AECCO Contest Track (Number Theory, Greedy/BS, DP, DSU &amp; Graphs).
                </p>
              </div>
              <Badge className="shrink-0 border-amber-500/30 bg-amber-500/15 text-amber-300 font-mono">
                {totalCpSolved}/{totalCpProblems}
              </Badge>
            </div>
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#8B949E]">
                <span>{COMPETITIVE_CODING_COURSES.length} CP Modules • {totalCpProblems} Problems</span>
                <span className="text-amber-300 font-semibold">{cpPct}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
                  style={{ width: `${cpPct}%` }}
                />
              </div>
            </div>
          </button>
        </div>

        {/* ACTIVE PROGRAM VIEW */}
        {selectedProgram === 'dsa-root-to-high' ? (
          <div className="space-y-4 rounded-2xl border border-[#30363D] bg-[#0F141B] p-5 sm:p-6">
            {/* Sub-Course: Data Structures Header */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-[#30363D] pb-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 gap-1">
                    <Layers className="h-3.5 w-3.5" />
                    Sub-Course: Data Structures
                  </Badge>
                  <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300 text-[11px]">
                    Zero Theory • 100% Code
                  </Badge>
                  <Badge className="border-[#30363D] bg-[#161B22] text-[#C9D1D9] font-mono text-[11px]">
                    {DSA_DATA_STRUCTURES_COURSES.length} Modules • {totalDsaProblems} Problems
                  </Badge>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  Data Structures Progressive Path (Arrays to Graphs + Java Special)
                </h1>
                <p className="text-sm text-[#8B949E]">
                  Grouped progressively under Data Structures with interleaved multi-topic Coding Challenges every 2–3 subjects plus Java Special List &amp; HashMap drills.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {savedResume && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      handleCourseSelect(savedResume.courseSlug);
                      if (savedResume.problem) openProblem(savedResume.problem);
                    }}
                    className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Resume: {savedResume.problem ? savedResume.problem.title : savedResume.courseTitle}
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={() => {
                    for (const mc of DSA_DATA_STRUCTURES_COURSES) {
                      const todo = mc.problems.find((p) => !solvedIds.has(p.id));
                      if (todo) {
                        handleCourseSelect(mc.slug);
                        openProblem(todo);
                        return;
                      }
                    }
                    handleCourseSelect(DSA_DATA_STRUCTURES_COURSES[0].slug);
                    openProblem(DSA_DATA_STRUCTURES_COURSES[0].problems[0]);
                  }}
                  className="bg-sky-600 text-white hover:bg-sky-500 text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  {totalDsaSolved === 0 ? 'Start Data Structures' : 'Resume Next Unsolved'}
                </Button>
              </div>
            </div>

            {/* Sub-Course Category Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'ALL', label: `All Modules (${DSA_DATA_STRUCTURES_COURSES.length})` },
                    { id: 'SERIES', label: 'Core Data Structures (10)' },
                    { id: 'JAVA', label: 'Java Special: Lists & HashMap (1)' },
                    { id: 'CHALLENGE', label: 'Coding Challenges (4)' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setDsaCategoryFilter(tab.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      dsaCategoryFilter === tab.id
                        ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                        : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Data Structures Series + Challenge + Java Special Tiles Grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredDsaCourses.map((mc) => {
                const overallIdx = DSA_DATA_STRUCTURES_COURSES.findIndex((c) => c.id === mc.id);
                const isChallenge = mc.kind === 'challenge';
                const isJavaSpecial = mc.kind === 'java-special';
                const mcSolved = mc.problems.filter((p) => solvedIds.has(p.id)).length;
                const mcPct = Math.round((mcSolved / mc.totalProblems) * 100);
                const easyCount = mc.problems.filter((p) => p.difficulty === 'Easy').length;
                const medCount = mc.problems.filter((p) => p.difficulty === 'Medium').length;
                const hardCount = mc.problems.filter((p) => p.difficulty === 'Hard').length;

                const cardTheme = isChallenge
                  ? 'border-amber-500/40 bg-gradient-to-br from-[#1F1912] via-[#161B22] to-[#1A1318] hover:border-amber-400 hover:shadow-amber-500/10'
                  : isJavaSpecial
                  ? 'border-emerald-500/40 bg-gradient-to-br from-[#10201A] via-[#161B22] to-[#11191D] hover:border-emerald-400 hover:shadow-emerald-500/10'
                  : 'border-[#30363D] bg-[#161B22] hover:border-sky-500/70 hover:bg-[#19202B] hover:shadow-sky-500/10';

                const badgeTheme = isChallenge
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : isJavaSpecial
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-sky-500/30 bg-sky-500/15 text-sky-300';

                const pillLabel = isChallenge
                  ? mc.slug.includes('challenge-4')
                    ? 'FINAL CHALLENGE IV'
                    : `CODING CHALLENGE`
                  : isJavaSpecial
                  ? 'JAVA SPECIAL'
                  : `DS MODULE ${String(overallIdx + 1).padStart(2, '0')}`;

                return (
                  <button
                    key={mc.id}
                    onClick={() => handleCourseSelect(mc.slug)}
                    className={`group relative flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer ${cardTheme}`}
                  >
                    <div className="space-y-4">
                      {/* Top Row */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${badgeTheme}`}>
                            {isChallenge && <Zap className="h-3 w-3" />}
                            {isJavaSpecial && <Code2 className="h-3 w-3" />}
                            {pillLabel}
                          </span>
                          <span className="text-xs font-medium text-[#8B949E]">
                            {mc.modules.length} Tracks • {mc.totalProblems} Problems
                          </span>
                        </div>

                        <Badge
                          className={`font-mono text-xs ${
                            mcSolved === mc.totalProblems
                              ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                              : 'border-[#30363D] bg-[#0D1117] text-[#C9D1D9]'
                          }`}
                        >
                          {mcSolved}/{mc.totalProblems}
                        </Badge>
                      </div>

                      {/* Title + Subtitle */}
                      <div className="space-y-1.5">
                        <h3
                          className={`text-xl font-bold text-white transition-colors ${
                            isChallenge
                              ? 'group-hover:text-amber-300'
                              : isJavaSpecial
                              ? 'group-hover:text-emerald-300'
                              : 'group-hover:text-sky-300'
                          }`}
                        >
                          {mc.title}
                        </h3>
                        <p className="text-sm text-[#8B949E] line-clamp-2 leading-relaxed">
                          {mc.subtitle}
                        </p>
                      </div>

                      {/* Topic Coverage or Track Pills */}
                      {isChallenge && mc.topicsCovered && mc.topicsCovered.length > 0 ? (
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300/80">
                            Topics Merged:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {mc.topicsCovered.map((topic) => (
                              <span
                                key={topic}
                                className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-200"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {mc.modules.slice(0, 4).map((m) => (
                            <span
                              key={m.id}
                              className="rounded-md border border-[#30363D] bg-[#0D1117] px-2 py-0.5 text-[11px] text-[#C9D1D9]"
                            >
                              {m.order}. {m.title}
                            </span>
                          ))}
                          {mc.modules.length > 4 && (
                            <span className="rounded-md border border-[#30363D] bg-[#0D1117] px-2 py-0.5 text-[11px] text-[#8B949E]">
                              +{mc.modules.length - 4} more tracks
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Bottom Stats & CTA */}
                    <div className="mt-6 pt-4 border-t border-[#30363D] space-y-3">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <div className="flex items-center gap-3">
                          <span className="text-emerald-400">{easyCount} Easy</span>
                          <span className="text-amber-400">{medCount} Medium</span>
                          <span className="text-rose-400">{hardCount} Hard</span>
                        </div>
                        <span className="text-[#8B949E]">{mcPct}% Complete</span>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isChallenge
                              ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                              : isJavaSpecial
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                              : 'bg-gradient-to-r from-sky-500 to-emerald-500'
                          }`}
                          style={{ width: `${mcPct}%` }}
                        />
                      </div>

                      <div
                        className={`flex items-center justify-between pt-1 text-xs font-semibold ${
                          isChallenge ? 'text-amber-400' : isJavaSpecial ? 'text-emerald-400' : 'text-sky-400'
                        }`}
                      >
                        <span>
                          {isChallenge
                            ? 'Enter Checkpoint Challenge'
                            : isJavaSpecial
                            ? 'Practice Java List & HashMap APIs'
                            : 'Open Module Details & Practice'}
                        </span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {customDsaCourses.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-[#30363D]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <h2 className="text-sm font-bold text-white">
                    Verified &amp; Approved Community Micro-Courses ({customDsaCourses.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {customDsaCourses.map((mc) => (
                    <div
                      key={mc.id}
                      onClick={() => setActiveGateCourse(mc)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveGateCourse(mc);
                        }
                      }}
                      className="rounded-xl border border-emerald-500/40 bg-gradient-to-br from-[#10201A] via-[#161B22] to-[#121620] p-5 text-left hover:border-emerald-400 cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge className="border-emerald-500/40 bg-emerald-500/15 text-emerald-300 text-[10px] gap-1">
                          <ShieldCheck className="h-3 w-3" />
                          Verified &amp; Approved
                        </Badge>
                        <span className="font-mono text-xs text-[#8B949E]">
                          {mc.subTopics.length} Topics · {mc.questions.length} Qs
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white">{mc.title}</h3>
                      <p className="text-xs text-[#8B949E]">{mc.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : selectedProgram === 'oa-aptitude-speed' ? (
          <AptitudeCourseHub />
        ) : selectedProgram === 'competitive-coding' ? (
          <div className="space-y-5 rounded-2xl border border-amber-500/30 bg-[#14110D] p-5 sm:p-6">
            {/* Competitive Coding Header */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-[#30363D] pb-5">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-amber-500/40 bg-amber-500/15 text-amber-300 gap-1">
                    <Trophy className="h-3.5 w-3.5" />
                    Competitive Coding Arena
                  </Badge>
                  <Badge className="border-orange-500/30 bg-orange-500/15 text-orange-300 text-[11px]">
                    BMSCE 23BS4AECPP + 23CS5AECCO
                  </Badge>
                  <Badge className="border-[#30363D] bg-[#161B22] text-[#C9D1D9] font-mono text-[11px]">
                    {COMPETITIVE_CODING_COURSES.length} Modules • {totalCpProblems} Problems
                  </Badge>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  Competitive Coding Path — Chronological BMSCE Syllabus (Sessions 1–12 → Contests)
                </h1>
                <p className="text-sm text-[#8B949E]">
                  Ordered chronologically from C fundamentals &amp; recursion (Sessions 1–3), structs &amp; linked lists (4–5), C++ OOP &amp; STL (6–9), polymorphism, operators &amp; custom linear DS (10–12), through advanced contest algorithms (CP V–VIII).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  onClick={() => {
                    for (const mc of COMPETITIVE_CODING_COURSES) {
                      const todo = mc.problems.find((p) => !solvedIds.has(p.id));
                      if (todo) {
                        handleCourseSelect(mc.slug);
                        openProblem(todo);
                        return;
                      }
                    }
                    handleCourseSelect(COMPETITIVE_CODING_COURSES[0].slug);
                    openProblem(COMPETITIVE_CODING_COURSES[0].problems[0]);
                  }}
                  className="bg-amber-600 text-white hover:bg-amber-500 text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  {totalCpSolved === 0 ? 'Start Competitive Track' : 'Resume Next Unsolved'}
                </Button>
              </div>
            </div>

            {/* Chronological Stage Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'ALL', label: `All Chronological (${COMPETITIVE_CODING_COURSES.length})` },
                  { id: 'BMSCE_C', label: 'BMSCE Sessions 1–5: C Core (2)' },
                  { id: 'BMSCE_CPP', label: 'BMSCE Sessions 6–12: OOP & STL (2)' },
                  { id: 'CONTEST', label: '23CS5AECCO Contest Track: CP V–VIII (4)' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setCpStageFilter(tab.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    cpStageFilter === tab.id
                      ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                      : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* CP Course Modules Grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredCpCourses.map((mc) => {
                const idx = COMPETITIVE_CODING_COURSES.findIndex((c) => c.id === mc.id);
                const isBmsceC = mc.slug === 'cp-bmsce-c-core' || mc.slug === 'cp-bmsce-structs-lists';
                const isBmsceCpp = mc.slug === 'cp-bmsce-oop-stl' || mc.slug === 'cp-bmsce-adv-oop-linear';
                const stageBadge = isBmsceC
                  ? 'BMSCE PART A · C'
                  : isBmsceCpp
                  ? 'BMSCE PART B · C++ STL'
                  : '23CS5AECCO · CONTEST';
                const mcSolved = mc.problems.filter((p) => solvedIds.has(p.id)).length;
                const mcPct = Math.round((mcSolved / mc.totalProblems) * 100);
                const easyCount = mc.problems.filter((p) => p.difficulty === 'Easy').length;
                const medCount = mc.problems.filter((p) => p.difficulty === 'Medium').length;
                const hardCount = mc.problems.filter((p) => p.difficulty === 'Hard').length;

                return (
                  <button
                    key={mc.id}
                    onClick={() => handleCourseSelect(mc.slug)}
                    className="group relative flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#1E1710] via-[#161B22] to-[#12161E] p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/10 cursor-pointer"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                            <Trophy className="h-3.5 w-3.5" />
                            CP {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="rounded-md border border-orange-500/25 bg-orange-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-orange-300">
                            {stageBadge}
                          </span>
                        </div>
                        <Badge className="border-[#30363D] bg-[#0D1117] text-[#C9D1D9] font-mono text-[11px]">
                          {mcSolved}/{mc.totalProblems} Solved
                        </Badge>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                          {mc.title}
                        </h3>
                        <p className="text-xs text-[#8B949E] leading-relaxed">
                          {mc.subtitle}
                        </p>
                      </div>

                      {mc.topicsCovered && (
                        <div className="flex flex-wrap gap-1.5">
                          {mc.topicsCovered.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-md border border-amber-500/20 bg-amber-500/5 px-2 py-0.5 text-[10px] font-medium text-amber-200/80"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 space-y-2.5 pt-4 border-t border-[#30363D]/70">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <div className="flex items-center gap-2">
                          {easyCount > 0 && <span className="text-emerald-400">{easyCount}E</span>}
                          {medCount > 0 && <span className="text-amber-400">{medCount}M</span>}
                          {hardCount > 0 && <span className="text-rose-400">{hardCount}H</span>}
                          <span className="text-[#8B949E]">• {mc.modules.length} Tracks</span>
                        </div>
                        <span className="text-amber-300 font-semibold flex items-center gap-1">
                          {mcPct}%
                          <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all"
                          style={{ width: `${mcPct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* GATE CSE 2027 PREP PROGRAM VIEW — PURE MCQ / MSQ / NAT + CBT SIMULATOR */
          <div className="space-y-6 rounded-2xl border border-rose-500/30 bg-[#121016] p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between border-b border-[#30363D] pb-5">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-rose-500/40 bg-rose-500/15 text-rose-300 gap-1">
                    <GraduationCap className="h-3.5 w-3.5" />
                    GATE CSE 2027 · Pure Objective Track
                  </Badge>
                  <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300 font-mono text-[11px]">
                    MCQ · MSQ · NAT (Zero Coding)
                  </Badge>
                  <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300 font-mono text-[11px]">
                    Started Dec 9, 2026 • Target {gateExamDate}
                  </Badge>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  GATE CSE 2027 Prep — {allGateCourses.length} Courses × {allGateSubTopics.length} Topics &amp; YT Lectures
                </h1>
                <p className="text-sm text-[#C9D1D9]/80">
                  Every GATE course is split into syllabus topics with 100+ MCQ, MSQ &amp; NAT questions and an inline YouTube video player per topic ({allGateQuestions.length.toLocaleString()} total questions) plus timed TCS iON CBT Mock Exams.
                </p>
              </div>

              {/* GATE Countdown Clock Metrics Box */}
              <div className="grid grid-cols-3 gap-2.5 shrink-0">
                <div className="rounded-xl border border-rose-500/30 bg-[#0D1117] px-4 py-3 text-center">
                  <div className="font-mono text-2xl font-extrabold text-rose-400">{gateCountdown.daysLeft}</div>
                  <div className="text-[10px] uppercase tracking-wider text-[#8B949E]">Days Left</div>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-[#0D1117] px-4 py-3 text-center">
                  <div className="font-mono text-2xl font-extrabold text-amber-300">{gateCountdown.dailyPace}/d</div>
                  <div className="text-[10px] uppercase tracking-wider text-[#8B949E]">Questions/Day</div>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-[#0D1117] px-4 py-3 text-center">
                  <div className="font-mono text-2xl font-extrabold text-emerald-400">
                    {gateCountdown.gateSolved}/{gateCountdown.gateTotal}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[#8B949E]">MCQs Solved</div>
                </div>
              </div>
            </div>

            {/* Section 1: TCS iON GATE CBT Practice Exams */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-amber-400" />
                  <h2 className="text-base font-bold text-white">
                    GATE CBT Practice Exams (Actual TCS iON Exam Simulator)
                  </h2>
                </div>
                <span className="text-xs text-[#8B949E]">
                  Scientific Calculator · Virtual NAT Keypad · MSQ · 5-State Question Palette · Auto-Submit
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {GATE_CBT_EXAMS.map((exam) => {
                  const attempt = gateCbtHistory[exam.id];
                  const isFullMock = exam.questions.length >= 65;
                  return (
                    <button
                      key={exam.id}
                      onClick={() => launchCbt({ kind: 'static', exam })}
                      className={`group flex flex-col justify-between rounded-xl border p-5 text-left transition-all hover:-translate-y-0.5 cursor-pointer ${
                        isFullMock
                          ? 'border-amber-500/40 bg-gradient-to-br from-[#231912] via-[#161B22] to-[#121620] hover:border-amber-400'
                          : 'border-[#30363D] bg-[#161B22] hover:border-violet-500/70 hover:bg-[#191625]'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            className={`font-mono text-[10px] ${
                              isFullMock
                                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                                : 'border-violet-500/30 bg-violet-500/15 text-violet-300'
                            }`}
                          >
                            {exam.badge}
                          </Badge>
                          <span className="text-xs font-mono text-[#8B949E]">
                            {exam.durationMinutes} min
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                          {exam.title}
                        </h3>
                        <p className="text-xs text-[#8B949E] leading-relaxed">{exam.subtitle}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#30363D] flex items-center justify-between text-xs">
                        {attempt ? (
                          <span className="font-mono font-semibold text-emerald-400">
                            Best: {attempt.score}/{attempt.maxScore}
                          </span>
                        ) : (
                          <span className="font-mono text-[#8B949E]">
                            {exam.questions.length} Qs · {exam.totalMarks} Marks
                          </span>
                        )}
                        <span className="font-semibold text-amber-300 flex items-center gap-1">
                          Launch CBT <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 2: All GATE Courses Divided by Topics + Verified Custom Courses */}
            <div className="space-y-3 pt-2 border-t border-[#30363D]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-rose-400" />
                  <h2 className="text-base font-bold text-white">
                    GATE Micro-Courses ({allGateCourses.length} Courses · {allGateSubTopics.length} Topics · Video/Topic)
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#8B949E]">
                    Open any course to watch YT lectures &amp; solve topic Qs
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setIsAddCourseModalOpen(true)}
                    className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Verified Course
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {allGateCourses.map((gateCourse, idx) => {
                  const total = gateCourse.questions.length;
                  const solved = gateCourse.questions.filter((q) => solvedIds.has(q.id)).length;
                  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
                  const isCustomVerified = Boolean(gateCourse.verifiedMeta);

                  return (
                    <div
                      key={gateCourse.id}
                      onClick={() => setActiveGateCourse(gateCourse)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveGateCourse(gateCourse);
                        }
                      }}
                      className={`group flex flex-col justify-between rounded-xl border p-5 text-left transition-all hover:-translate-y-0.5 cursor-pointer ${
                        isCustomVerified
                          ? 'border-emerald-500/40 bg-gradient-to-br from-[#10201A] via-[#161B22] to-[#121620] hover:border-emerald-400'
                          : 'border-[#30363D] bg-[#161B22] hover:border-rose-500/70 hover:bg-[#1C1822]'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="rounded-md border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-300">
                              COURSE {String(idx + 1).padStart(2, '0')} · {gateCourse.subTopics.length} TOPICS
                            </span>
                            {isCustomVerified && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                <ShieldCheck className="h-3 w-3" />
                                Verified
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Badge className="border-[#30363D] bg-[#0D1117] font-mono text-xs text-emerald-300">
                              {solved}/{total} Qs
                            </Badge>
                            {isCustomVerified &&
                              mySubmissions.some((s) => s.id === gateCourse.id) && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteCustomCourse(gateCourse.id);
                                }}
                                title="Remove custom verified course"
                                className="rounded p-1 text-[#8B949E] hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <h3 className="text-base font-bold text-white group-hover:text-rose-300 transition-colors">
                          {gateCourse.title}
                        </h3>
                        <p className="text-xs text-[#8B949E] leading-relaxed">{gateCourse.description}</p>
                        {gateCourse.verifiedMeta && (
                          <a
                            href={gateCourse.verifiedMeta.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:underline"
                          >
                            <ShieldCheck className="h-3 w-3" />
                            {gateCourse.verifiedMeta.authorityTier}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {gateCourse.subTopics.slice(0, 3).map((st) => (
                            <span
                              key={st.id}
                              className="rounded border border-[#30363D] bg-[#0D1117] px-2 py-0.5 text-[10px] text-[#C9D1D9]"
                            >
                              {st.order}. {st.title.split('(')[0].trim()}
                            </span>
                          ))}
                          {gateCourse.subTopics.length > 3 && (
                            <span className="rounded border border-[#30363D] bg-[#0D1117] px-2 py-0.5 text-[10px] text-[#8B949E]">
                              +{gateCourse.subTopics.length - 3} topics
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#30363D] space-y-2.5">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                            <PlayCircle className="h-3.5 w-3.5 text-rose-400" />
                            Explore {gateCourse.subTopics.length} Topics
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              launchCbt({ kind: 'topic', course: gateCourse, limit: 30 });
                            }}
                            className="rounded-md border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-200 transition-colors cursor-pointer"
                          >
                            30-Q CBT
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <AddVerifiedCourseModal
          isOpen={isAddCourseModalOpen}
          onClose={() => setIsAddCourseModalOpen(false)}
          existingTitles={allGateCourses.map((c) => c.title)}
          onSubmissionComplete={() => {
            refreshSubmissions();
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // LEVEL 2: SELECTED SERIES / COURSE DETAIL & MODULE TILES
  // =========================================================================
  const sameProgramCourses =
    course.programId === 'competitive-coding'
      ? COMPETITIVE_CODING_COURSES
      : DSA_DATA_STRUCTURES_COURSES;
  const activeModule =
    selectedModuleId !== 'ALL'
      ? course.modules.find((m) => m.id === selectedModuleId) || null
      : null;
  const activeModuleProblems = activeModule
    ? course.problems.filter((p) => p.moduleId === activeModule.id)
    : [];
  const activeModuleSolved = activeModuleProblems.filter((p) => solvedIds.has(p.id)).length;

  return (
    <div ref={courseViewRef} className="dark space-y-6 bg-[var(--bg)] text-[var(--text)] border border-[var(--border)] p-4 sm:p-6">
      {/* Thin 3px reading progress bar — no percentage text, tracks vertical scroll */}
      <div
        aria-hidden="true"
        className="sticky top-0 z-30 -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 h-[3px] bg-[var(--border)] overflow-hidden"
      >
        <div
          className="h-full bg-[var(--accent)]"
          style={{ width: `${Math.round(courseScrollRatio * 100)}%` }}
        />
      </div>
      {/* Top Breadcrumb Back to Course Hub */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCourseSelect(null)}
            className="h-8 border-[#30363D] bg-[#161B22] text-[#E6EDF3] hover:bg-[#21262D] gap-1.5 text-xs cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Courses
          </Button>
          {course.subCourseTitle && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[#8B949E]" />
              <span className="text-[#8B949E] font-medium">{course.subCourseTitle}</span>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5 text-[#8B949E]" />
          <span className="font-semibold text-white">{course.title}</span>
          {activeModule && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[#8B949E]" />
              <span className="text-sky-300 font-medium">
                Track {String(activeModule.order).padStart(2, '0')}: {activeModule.title}
              </span>
            </>
          )}
        </div>

        {/* Quick Switch Pill Between Sibling Modules in Same Course */}
        {sameProgramCourses.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {sameProgramCourses.map((mc, idx) => (
              <button
                key={mc.id}
                onClick={() => handleCourseSelect(mc.slug)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                  mc.slug === course.slug
                    ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                    : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-white'
                }`}
              >
                #{String(idx + 1).padStart(2, '0')} {mc.title.split(':')[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Header Card */}
      <Card className="border-[#30363D] bg-gradient-to-br from-[#161B22] via-[#121821] to-[#0D1117] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 gap-1">
                <Layers className="h-3 w-3" />
                {course.programId === 'gate-cse-2027'
                  ? 'GATE CSE 2027 Prep'
                  : course.programId === 'competitive-coding'
                  ? `Competitive Coding · Module #${String(courseNumber).padStart(2, '0')}`
                  : `Data Structures · Module #${String(courseNumber).padStart(2, '0')}`}
              </Badge>
              {course.kind === 'competitive' && (
                <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300">
                  Contest Optimization Track
                </Badge>
              )}
              {course.programId === 'gate-cse-2027' && (
                <Badge className="border-rose-500/30 bg-rose-500/15 text-rose-300 font-mono gap-1">
                  <Clock className="h-3 w-3" />
                  {gateCountdown.daysLeft}d {gateCountdown.hoursLeft}h left • {gateCountdown.dailyPace}/day pace
                </Badge>
              )}
              {course.kind === 'java-special' && (
                <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
                  Java Collections Special (Lists &amp; HashMap)
                </Badge>
              )}
              {course.kind === 'challenge' && (
                <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300">
                  Cumulative Coding Challenge
                </Badge>
              )}
              <Badge className="border-violet-500/30 bg-violet-500/15 text-violet-300 gap-1">
                <Sparkles className="h-3 w-3" />
                Zero Theory • 100% Code
              </Badge>
              <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
                {course.totalProblems} Problems
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {course.title}
            </h1>
            <p className="text-sm text-[#8B949E]">{course.subtitle}</p>
            {course.topicsCovered && course.topicsCovered.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-mono text-amber-300">Covers:</span>
                {course.topicsCovered.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Progress Widget */}
          <div className="min-w-[240px] rounded-xl border border-[#30363D] bg-[#0D1117]/80 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#8B949E]">Series Progress</span>
              <span className="font-mono font-semibold text-emerald-400">
                {solvedCourseCount}/{course.totalProblems} ({progressPct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#21262D]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Button
                size="sm"
                onClick={() => {
                  const pool = activeModule ? activeModuleProblems : course.problems;
                  const nextTodo = pool.find((p) => !solvedIds.has(p.id)) || pool[0];
                  openProblem(nextTodo);
                }}
                className="w-full bg-sky-600 text-white hover:bg-sky-500 text-xs gap-1.5"
              >
                <Play className="h-3.5 w-3.5" />
                {solvedCourseCount === 0
                  ? 'Start From #01'
                  : solvedCourseCount === course.totalProblems
                  ? 'Review Problems'
                  : 'Continue Next Problem'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const pool = activeModule ? activeModuleProblems : course.problems;
                  const unseen = pool.filter((p) => !solvedIds.has(p.id));
                  const picked = shuffleArray(unseen.length > 0 ? unseen : pool)[0];
                  if (picked) openProblem(picked);
                }}
                className="w-full border-[#30363D] bg-[#0D1117] text-amber-300 hover:bg-[#21262D] text-xs gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Random Unseen Problem
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Sequential Horizontal Module Rail (advances proportionally as you scroll vertically) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Sequential Modules ({course.modules.length}) · Scroll vertically to advance rail
          </h2>
          {selectedModuleId !== 'ALL' && (
            <button
              onClick={() => setSelectedModuleId('ALL')}
              className="text-xs font-mono text-[var(--text)] hover:underline cursor-pointer"
            >
              Show All {course.totalProblems} Problems
            </button>
          )}
        </div>

        <div
          ref={moduleRailRef}
          aria-label="Course module sequence"
          className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory"
        >
          {course.modules.map((mod) => {
            const modProblems = course.problems.filter((p) => p.moduleId === mod.id);
            const modSolved = modProblems.filter((p) => solvedIds.has(p.id)).length;
            const isSelected = selectedModuleId === mod.id;

            return (
              <button
                key={mod.id}
                onClick={() =>
                  setSelectedModuleId((prev) => (prev === mod.id ? 'ALL' : mod.id))
                }
                className={`shrink-0 w-[260px] snap-start text-left rounded-none border p-3.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--text)] bg-[var(--surface-muted)]'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                    MODULE {String(mod.order).padStart(2, '0')}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      modSolved === mod.problemCount ? 'text-[var(--mg-pass)]' : 'text-[var(--text-subtle)]'
                    }`}
                  >
                    {modSolved}/{mod.problemCount}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[var(--text)] line-clamp-1">
                  {mod.title}
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)] line-clamp-2">
                  {mod.iterationFocus}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Module Detail Banner */}
      {activeModule && (
        <Card className="border-sky-500/40 bg-[#131A24] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 font-mono text-[11px]">
                  Module {String(activeModule.order).padStart(2, '0')} Detail
                </Badge>
                <span className="font-mono text-xs text-emerald-400 font-semibold">
                  {activeModuleSolved}/{activeModule.problemCount} Completed
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">{activeModule.title}</h3>
              <p className="text-xs sm:text-sm text-[#9CA3AF]">
                <span className="text-violet-300 font-medium">Focus: </span>
                {activeModule.iterationFocus}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                disabled={activeModule.order <= 1}
                onClick={() => {
                  const prevMod = course.modules.find((m) => m.order === activeModule.order - 1);
                  if (prevMod) setSelectedModuleId(prevMod.id);
                }}
                className="h-8 border-[#30363D] bg-[#0D1117] text-xs text-[#E6EDF3]"
              >
                <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                Prev Module
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={activeModule.order >= course.modules.length}
                onClick={() => {
                  const nextMod = course.modules.find((m) => m.order === activeModule.order + 1);
                  if (nextMod) setSelectedModuleId(nextMod.id);
                }}
                className="h-8 border-[#30363D] bg-[#0D1117] text-xs text-[#E6EDF3]"
              >
                Next Module
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B949E]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by problem number, title, or iteration tag..."
            className="border-[#30363D] bg-[#161B22] pl-9 text-sm text-white placeholder:text-[#8B949E]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
            <button
              key={diff}
              onClick={() => setDifficultyFilter(diff)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                difficultyFilter === diff
                  ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                  : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-white'
              }`}
            >
              {diff}
            </button>
          ))}

          <div className="h-4 w-px bg-[#30363D] mx-1" />

          {(['ALL', 'TODO', 'SOLVED'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === st
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                  : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Problem List */}
      <Card className="overflow-hidden border-[#30363D] bg-[#161B22]">
        <div className="divide-y divide-[#30363D]">
          {filteredProblems.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#8B949E]">
              No problems match your current filters.
            </div>
          ) : (
            filteredProblems.map((prob) => {
              const solved = solvedIds.has(prob.id);
              const mod = moduleMap.get(prob.moduleId);
              return (
                <div
                  key={prob.id}
                  onClick={() => openProblem(prob)}
                  className="flex cursor-pointer flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-[#1C2128] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                      {solved ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <span className="font-mono text-xs font-semibold text-[#8B949E]">
                          #{String(prob.order).padStart(2, '0')}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-white">
                          {prob.title}
                        </span>
                        <Badge className={`border text-[10px] ${difficultyStyles[prob.difficulty]}`}>
                          {prob.difficulty}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B949E]">
                        <span className="text-violet-300">{prob.iterationTag}</span>
                        {mod && (
                          <>
                            <span>•</span>
                            <span>Track {mod.order}: {mod.title}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant={solved ? 'outline' : 'primary'}
                      className={
                        solved
                          ? 'border-[#30363D] bg-[#0D1117] text-xs text-[#E6EDF3] hover:bg-[#21262D]'
                          : 'bg-sky-600 text-xs text-white hover:bg-sky-500'
                      }
                    >
                      {solved ? 'Review Code' : 'Solve'}
                      <ChevronRight className="ml-1 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
