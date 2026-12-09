'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Flame,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Terminal,
  Trophy,
  X,
  AlertCircle,
  Wand2,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { CodeEditor, formatCodeIndentation } from '@/components/ui/code-editor';
import { createClient } from '@/lib/supabase/client';
import {
  CourseModule,
  CourseProblem,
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

const difficultyStyles: Record<CourseProblem['difficulty'], string> = {
  Easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

export default function MicroCoursesPage() {
  const { toast } = useToast();
  const [selectedCourseSlug, setSelectedCourseSlug] = useState<string | null>(null);
  const course = useMemo(
    () => MICRO_COURSES.find((c) => c.slug === selectedCourseSlug) || MICRO_COURSES[0],
    [selectedCourseSlug]
  );
  const courseNumber = useMemo(
    () => MICRO_COURSES.findIndex((c) => c.slug === course.slug) + 1,
    [course.slug]
  );

  const [selectedModuleId, setSelectedModuleId] = useState<IterationTrackId | 'ALL'>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | 'Easy' | 'Medium' | 'Hard'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SOLVED' | 'TODO'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [solvedIds, setSolvedIds] = useState<Set<string>>(new Set());
  const [activeProblem, setActiveProblem] = useState<CourseProblem | null>(null);
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('cpp');
  const [userCode, setUserCode] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runOutput, setRunOutput] = useState<JudgeResponse | null>(null);
  const [selectedTestIdx, setSelectedTestIdx] = useState(0);
  const [consoleTab, setConsoleTab] = useState<'closed' | 'custom' | 'result'>('closed');
  const [customInputText, setCustomInputText] = useState('');

  // Load solved state, saved language, & selected course from localStorage + Supabase
  useEffect(() => {
    try {
      const savedSlug = localStorage.getItem(COURSE_SLUG_STORAGE_KEY);
      if (savedSlug && MICRO_COURSES.some((c) => c.slug === savedSlug)) {
        setSelectedCourseSlug(savedSlug);
      }
      const savedLang = localStorage.getItem(COURSE_LANG_STORAGE_KEY) as SupportedLanguage | null;
      if (savedLang && JUDGE_LANGUAGE_OPTIONS.some((o) => o.id === savedLang)) {
        setSelectedLang(savedLang);
      }
      const savedActiveId = localStorage.getItem(ACTIVE_PROBLEM_STORAGE_KEY);
      if (savedActiveId) {
        for (const c of MICRO_COURSES) {
          const found = c.problems.find((p) => p.id === savedActiveId);
          if (found) {
            setSelectedCourseSlug(c.slug);
            setActiveProblem(found);
            break;
          }
        }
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
      { slug: activeProblem.slug, title: activeProblem.title },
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

  const handleCourseSelect = (slug: string | null) => {
    setSelectedCourseSlug(slug);
    setSelectedModuleId('ALL');
    setDifficultyFilter('ALL');
    setStatusFilter('ALL');
    setSearchQuery('');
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
      { slug: activeProblem.slug, title: activeProblem.title },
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

  // =========================================================================
  // WORKBENCH VIEW (ACTIVE PROBLEM)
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
  // LEVEL 1: SERIES HUB TILES ("DSA: From Root to High")
  // =========================================================================
  const totalSeriesProblems = useMemo(
    () => MICRO_COURSES.reduce((acc, mc) => acc + mc.totalProblems, 0),
    []
  );
  const totalSeriesSolved = useMemo(
    () =>
      MICRO_COURSES.reduce(
        (acc, mc) => acc + mc.problems.filter((p) => solvedIds.has(p.id)).length,
        0
      ),
    [solvedIds]
  );

  if (!selectedCourseSlug) {
    const overallPct =
      totalSeriesProblems > 0 ? Math.round((totalSeriesSolved / totalSeriesProblems) * 100) : 0;

    return (
      <div className="dark space-y-6">
        {/* Catchy Series Hero Banner */}
        <Card className="relative overflow-hidden border-[#30363D] bg-gradient-to-br from-[#161B22] via-[#101826] to-[#0D1117] p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300 gap-1.5">
                  <Flame className="h-3.5 w-3.5" />
                  DSA: Root to High Series
                </Badge>
                <Badge className="border-violet-500/30 bg-violet-500/15 text-violet-300 gap-1">
                  <Sparkles className="h-3 w-3" />
                  Zero Theory • 100% Code
                </Badge>
                <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300">
                  {MICRO_COURSES.length} Active Modules • {totalSeriesProblems} Problems
                </Badge>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                DSA From Root to High
              </h1>
              <p className="text-sm sm:text-base text-[#8B949E] leading-relaxed">
                Every core DSA topic broken down into hands-on coding progressions — click any series tile below to inspect its tracks, practice patterns, and conquer every problem.
              </p>
            </div>

            <div className="min-w-[260px] rounded-2xl border border-[#30363D] bg-[#0D1117]/90 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[#C9D1D9]">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  Series Mastery
                </span>
                <span className="font-mono font-bold text-emerald-400">
                  {totalSeriesSolved}/{totalSeriesProblems} ({overallPct}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 via-violet-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
              <Button
                size="sm"
                onClick={() => {
                  for (const mc of MICRO_COURSES) {
                    const todo = mc.problems.find((p) => !solvedIds.has(p.id));
                    if (todo) {
                      handleCourseSelect(mc.slug);
                      openProblem(todo);
                      return;
                    }
                  }
                  handleCourseSelect(MICRO_COURSES[0].slug);
                  openProblem(MICRO_COURSES[0].problems[0]);
                }}
                className="w-full bg-sky-600 text-white hover:bg-sky-500 text-xs font-semibold gap-1.5"
              >
                <Play className="h-3.5 w-3.5" />
                {totalSeriesSolved === 0 ? 'Start DSA Journey' : 'Resume Next Unsolved'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Series Tiles Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
              Choose a Micro Course Tile ({MICRO_COURSES.length} Available)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {MICRO_COURSES.map((mc, idx) => {
              const mcSolved = mc.problems.filter((p) => solvedIds.has(p.id)).length;
              const mcPct = Math.round((mcSolved / mc.totalProblems) * 100);
              const easyCount = mc.problems.filter((p) => p.difficulty === 'Easy').length;
              const medCount = mc.problems.filter((p) => p.difficulty === 'Medium').length;
              const hardCount = mc.problems.filter((p) => p.difficulty === 'Hard').length;

              return (
                <button
                  key={mc.id}
                  onClick={() => handleCourseSelect(mc.slug)}
                  className="group relative flex flex-col justify-between rounded-2xl border border-[#30363D] bg-[#161B22] p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-500/70 hover:bg-[#19202B] hover:shadow-lg hover:shadow-sky-500/10 cursor-pointer"
                >
                  <div className="space-y-4">
                    {/* Top Row */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg border border-sky-500/30 bg-sky-500/15 px-2.5 py-1 font-mono text-xs font-bold text-sky-300">
                          SERIES {String(idx + 1).padStart(2, '0')}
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
                      <h3 className="text-xl font-bold text-white group-hover:text-sky-300 transition-colors">
                        {mc.title}
                      </h3>
                      <p className="text-sm text-[#8B949E] line-clamp-2 leading-relaxed">
                        {mc.subtitle}
                      </p>
                    </div>

                    {/* Topic Preview Pills */}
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
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
                        style={{ width: `${mcPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs font-semibold text-sky-400">
                      <span>Open Module Details &amp; Practice</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 2: SELECTED SERIES DETAIL & MODULE TILES (64 PROBLEMS)
  // =========================================================================
  const activeModule =
    selectedModuleId !== 'ALL'
      ? course.modules.find((m) => m.id === selectedModuleId) || null
      : null;
  const activeModuleProblems = activeModule
    ? course.problems.filter((p) => p.moduleId === activeModule.id)
    : [];
  const activeModuleSolved = activeModuleProblems.filter((p) => solvedIds.has(p.id)).length;

  return (
    <div className="dark space-y-6">
      {/* Top Breadcrumb Back to Series Hub */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCourseSelect(null)}
            className="h-8 border-[#30363D] bg-[#161B22] text-[#E6EDF3] hover:bg-[#21262D] gap-1.5 text-xs cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All DSA Series
          </Button>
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

        {/* Quick Switch Pill Between Series */}
        <div className="flex items-center gap-1.5">
          {MICRO_COURSES.map((mc, idx) => (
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
      </div>

      {/* Header Card */}
      <Card className="border-[#30363D] bg-gradient-to-br from-[#161B22] via-[#121821] to-[#0D1117] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 gap-1">
                <Layers className="h-3 w-3" />
                Series #{String(courseNumber).padStart(2, '0')}
              </Badge>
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
          </div>
        </div>
      </Card>

      {/* 8 Sub-Module Tiles */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#8B949E]">
            Modules in This Series (Click Any Tile to Inspect Detail)
          </h2>
          {selectedModuleId !== 'ALL' && (
            <button
              onClick={() => setSelectedModuleId('ALL')}
              className="text-xs text-sky-400 hover:underline cursor-pointer"
            >
              Show All {course.totalProblems} Problems
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
                className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-sky-500 bg-sky-500/10 shadow-sm shadow-sky-500/10'
                    : 'border-[#30363D] bg-[#161B22] hover:border-[#484F58]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-[11px] font-semibold text-sky-400">
                    MODULE {String(mod.order).padStart(2, '0')}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      modSolved === mod.problemCount ? 'text-emerald-400' : 'text-[#8B949E]'
                    }`}
                  >
                    {modSolved}/{mod.problemCount}
                  </span>
                </div>
                <div className="text-sm font-semibold text-white line-clamp-1">
                  {mod.title}
                </div>
                <div className="mt-1 text-xs text-[#8B949E] line-clamp-2">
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
