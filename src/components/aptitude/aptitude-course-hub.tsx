'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Gauge,
  Layers,
  Search,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  APTITUDE_COURSE_META,
  APTITUDE_MODULES,
  getAllAptitudeLessons,
  getAptitudeLessonById,
  type AptitudeLesson,
  type AptitudeModule,
  type ExamTargetMode,
} from '@/data/aptitudeCourseData';
import { prepareRandomizedAptitudeAttempt } from '@/lib/micro-courses/question-randomizer';
import {
  CheatSheetDrawer,
  VirtualScientificCalculator,
} from './aptitude-power-tools';
import {
  AptitudeSpeedWorkspace,
  type LessonDrillResult,
} from './aptitude-speed-workspace';

const APTITUDE_STORAGE_KEY = 'mergegrid_aptitude_speed_v1';

function readStoredResults(): Record<string, LessonDrillResult> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(APTITUDE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, LessonDrillResult>;
  } catch {
    return {};
  }
}

const ACCENT_MAP = {
  emerald: {
    border: 'border-emerald-500/40',
    badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    pill: 'bg-emerald-500 text-slate-950',
  },
  amber: {
    border: 'border-amber-500/40',
    badge: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    pill: 'bg-amber-400 text-slate-950',
  },
  sky: {
    border: 'border-sky-500/40',
    badge: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
    pill: 'bg-sky-500 text-slate-950',
  },
  violet: {
    border: 'border-violet-500/40',
    badge: 'border-violet-500/40 bg-violet-500/15 text-violet-300',
    pill: 'bg-violet-500 text-white',
  },
  rose: {
    border: 'border-rose-500/40',
    badge: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    pill: 'bg-rose-500 text-white',
  },
} as const;

export function AptitudeCourseHub() {
  const [examMode, setExamMode] = useState<ExamTargetMode>('oa-speed');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<
    string | 'ALL'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [mixedSprintBundle, setMixedSprintBundle] = useState<{
    runKey: string;
    targetStage: 4 | 5;
    module: AptitudeModule;
    lesson: AptitudeLesson;
  } | null>(null);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [resultsMap, setResultsMap] = useState<
    Record<string, LessonDrillResult>
  >(() => readStoredResults());

  const handleSaveResult = useCallback((result: LessonDrillResult) => {
    setResultsMap((prev) => {
      const next = { ...prev, [result.lessonId]: result };
      try {
        window.localStorage.setItem(APTITUDE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const launchMixedFullSprint = useCallback((targetStage: 4 | 5) => {
    const allLessons = getAllAptitudeLessons();
    const fullPool = allLessons.flatMap((l) => l.timedQuestions);
    const sampled = prepareRandomizedAptitudeAttempt(
      targetStage === 4 ? 'full-oa-mcq-sprint' : 'full-oa-mixed-cbt',
      fullPool,
      15,
    );
    const baseLesson = allLessons[0];
    const baseModule = APTITUDE_MODULES[0];
    const runKey = `mixed-sprint-${targetStage}-${Date.now()}`;
    setMixedSprintBundle({
      runKey,
      targetStage,
      module: {
        ...baseModule,
        id: targetStage === 4 ? 'full-oa-mcq-sprint' : 'full-oa-mixed-cbt',
        title: 'Mixed All-Module OA Speed Mock (10-Test Cooldown)',
      },
      lesson: {
        ...baseLesson,
        id: targetStage === 4 ? 'full-oa-mcq-sprint' : 'full-oa-mixed-cbt',
        moduleId: targetStage === 4 ? 'full-oa-mcq-sprint' : 'full-oa-mixed-cbt',
        title:
          targetStage === 4
            ? '15-Q MCQ Chess-Clock Blitz Sprint'
            : '15-Q Randomized OA & GATE Full Mock Simulator',
        subtitle:
          'Drawn across all 5 modules & 26 lessons with 10-test no-repeat rotation, progressive chess-clock timing, and mutated repeats.',
        timedQuestions: sampled,
      },
    });
  }, []);

  const activeLessonBundle = useMemo(() => {
    if (mixedSprintBundle) return mixedSprintBundle;
    if (!activeLessonId) return null;
    const found = getAptitudeLessonById(activeLessonId);
    return found ? { ...found, runKey: found.lesson.id } : null;
  }, [activeLessonId, mixedSprintBundle]);

  const aggregateStats = useMemo(() => {
    const entries = Object.values(resultsMap);
    if (entries.length === 0) {
      return {
        completedLessons: 0,
        avgAccuracy: 0,
        avgSolveSec: 0,
        totalTimeSaved: 0,
      };
    }
    const avgAccuracy = Math.round(
      entries.reduce((sum, e) => sum + e.accuracyPercent, 0) / entries.length,
    );
    const avgSolveSec = Number(
      (
        entries.reduce((sum, e) => sum + e.avgTimeSec, 0) / entries.length
      ).toFixed(1),
    );
    const totalTimeSaved = entries.reduce((sum, e) => sum + e.timeSavedSec, 0);
    return {
      completedLessons: entries.length,
      avgAccuracy,
      avgSolveSec,
      totalTimeSaved,
    };
  }, [resultsMap]);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APTITUDE_MODULES.filter(
      (m) => selectedModuleFilter === 'ALL' || m.id === selectedModuleFilter,
    )
      .map((mod) => ({
        ...mod,
        lessons: mod.lessons.filter(
          (l) =>
            !q ||
            l.title.toLowerCase().includes(q) ||
            l.subtitle.toLowerCase().includes(q) ||
            l.highYieldTags.some((t) => t.toLowerCase().includes(q)),
        ),
      }))
      .filter((mod) => mod.lessons.length > 0);
  }, [selectedModuleFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {activeLessonBundle ? (
        <AptitudeSpeedWorkspace
          key={activeLessonBundle.runKey}
          module={activeLessonBundle.module}
          lesson={activeLessonBundle.lesson}
          initialStage={mixedSprintBundle ? mixedSprintBundle.targetStage : 1}
          examMode={examMode}
          onExamModeChange={setExamMode}
          onOpenCheatSheet={() => setCheatSheetOpen(true)}
          onToggleCalculator={() => setCalculatorOpen((o) => !o)}
          calculatorOpen={calculatorOpen}
          cheatSheetOpen={cheatSheetOpen}
          onBackToCurriculum={() => {
            setMixedSprintBundle(null);
            setActiveLessonId(null);
          }}
          onSelectSiblingLesson={(id) => {
            setMixedSprintBundle(null);
            setActiveLessonId(id);
          }}
          onSaveResult={handleSaveResult}
        />
      ) : (
        <div className="space-y-6 rounded-2xl border border-emerald-500/30 bg-[#0F171A] p-5 sm:p-6">
          {/* Course Header + Global Power Controls */}
          <div className="flex flex-col gap-5 border-b border-[#30363D] pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="gap-1 border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
                  <Gauge className="h-3.5 w-3.5" />
                  OA &amp; COMPETITIVE APTITUDE SPEED-MASTERY
                </Badge>
                <Badge className="border-amber-500/30 bg-amber-500/15 font-mono text-[11px] text-amber-300">
                  {APTITUDE_COURSE_META.moduleCount} Modules ·{' '}
                  {APTITUDE_COURSE_META.lessonCount} Lessons ·{' '}
                  {APTITUDE_COURSE_META.questionCount}+ Timed Qs
                </Badge>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-[#F0F6FC] sm:text-2xl">
                Sub-30s Heuristic Engine for Amazon, Goldman Sachs, TCS NQT, Cisco &amp; GATE GA
              </h2>
              <p className="text-xs leading-relaxed text-[#8B949E] sm:text-sm">
                Every lesson follows a 5-Step Speed Engine:{' '}
                <strong className="text-[#F0F6FC]">Trap vs. Trick</strong> -&gt;{' '}
                <strong className="text-[#F0F6FC]">Chess-Clock Reflex</strong> -&gt;{' '}
                <strong className="text-[#F0F6FC]">Walkthroughs</strong> -&gt;{' '}
                <strong className="text-amber-300">MCQ Chess Sprint</strong> -&gt;{' '}
                <strong className="text-[#F0F6FC]">Speed Simulator</strong>.
              </p>
            </div>

            {/* Right Controls */}
            <div className="flex flex-col gap-2.5 sm:items-end">
              {/* Exam-Target Filter */}
              <div className="flex items-center rounded-xl border border-[#30363D] bg-[#0D1117] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setExamMode('oa-speed')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-all ${
                    examMode === 'oa-speed'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-[#8B949E] hover:text-[#F0F6FC]'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  OA Speed Mode
                </button>
                <button
                  type="button"
                  onClick={() => setExamMode('gate-entrance')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-all ${
                    examMode === 'gate-entrance'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-[#8B949E] hover:text-[#F0F6FC]'
                  }`}
                >
                  <Target className="h-3.5 w-3.5" />
                  GATE / Entrance Mode
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => launchMixedFullSprint(4)}
                  className="h-9 bg-amber-400 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <Zap className="mr-1.5 h-3.5 w-3.5" />
                  15-Q MCQ Chess Sprint
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => launchMixedFullSprint(5)}
                  className="h-9 border-amber-500/40 bg-amber-500/10 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                >
                  <Flame className="mr-1.5 h-3.5 w-3.5" />
                  15-Q Full Speed Mock
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCheatSheetOpen(true)}
                  className="h-9 border-emerald-500/40 bg-emerald-500/10 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
                >
                  <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                  Global Cheat-Sheet Drawer
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCalculatorOpen((o) => !o)}
                  className={`h-9 text-xs font-bold ${
                    calculatorOpen
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-[#30363D] bg-[#0D1117] text-[#F0F6FC] hover:bg-[#21262D]'
                  }`}
                >
                  <Calculator className="mr-1.5 h-3.5 w-3.5 text-sky-400" />
                  TCS iON / GATE Calc
                </Button>
              </div>
            </div>
          </div>

          {/* Live Course Telemetry Ribbon */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-3.5">
              <div className="text-[11px] text-[#8B949E]">Drills Completed</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-300">
                {aggregateStats.completedLessons} / {APTITUDE_COURSE_META.lessonCount}
              </div>
            </div>
            <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-3.5">
              <div className="text-[11px] text-[#8B949E]">Overall Accuracy</div>
              <div className="mt-1 font-mono text-xl font-bold text-sky-300">
                {aggregateStats.completedLessons > 0
                  ? `${aggregateStats.avgAccuracy}%`
                  : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-3.5">
              <div className="text-[11px] text-[#8B949E]">Avg Solve Pace</div>
              <div className="mt-1 font-mono text-xl font-bold text-amber-300">
                {aggregateStats.completedLessons > 0
                  ? `${aggregateStats.avgSolveSec}s/Q`
                  : 'Target <25s'}
              </div>
            </div>
            <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-3.5">
              <div className="text-[11px] text-[#8B949E]">Time Saved vs. Brute</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-300">
                {aggregateStats.completedLessons > 0
                  ? `${aggregateStats.totalTimeSaved >= 0 ? '+' : ''}${aggregateStats.totalTimeSaved}s`
                  : '0s'}
              </div>
            </div>
          </div>

          {/* Search & Module Filter Pills */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedModuleFilter('ALL')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-all ${
                  selectedModuleFilter === 'ALL'
                    ? 'border-emerald-500/60 bg-emerald-500 text-slate-950'
                    : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#F0F6FC]'
                }`}
              >
                All 5 Modules
              </button>
              {APTITUDE_MODULES.map((mod) => {
                const active = selectedModuleFilter === mod.id;
                const styles = ACCENT_MAP[mod.accentColor];
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedModuleFilter(mod.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-all ${
                      active
                        ? `${styles.border} ${styles.pill}`
                        : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#F0F6FC]'
                    }`}
                  >
                    M{mod.moduleNumber}: {mod.title.split(' ')[0]}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8B949E]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lessons, tricks, GATE..."
                className="h-9 border-[#30363D] bg-[#0D1117] pl-9 text-xs text-[#F0F6FC]"
              />
            </div>
          </div>

          {/* 5 Intensive Modules & Lesson Grid */}
          <div className="space-y-6">
            {filteredModules.map((mod) => {
              const accent = ACCENT_MAP[mod.accentColor];
              return (
                <section
                  key={mod.id}
                  className={`space-y-4 rounded-2xl border ${accent.border} bg-[#161B22]/90 p-5`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className={`font-mono text-[10px] ${accent.badge}`}>
                          MODULE 0{mod.moduleNumber}
                        </Badge>
                        <Badge className="border-[#30363D] bg-[#0D1117] font-mono text-[10px] text-[#8B949E]">
                          {mod.lessons.length} Granular Lessons · ~{mod.estimatedMinutes}m
                        </Badge>
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-[#F0F6FC]">
                        {mod.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#8B949E]">
                        {mod.focusOutcome}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {mod.lessons.map((lesson) => {
                      const savedResult = resultsMap[lesson.id];
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setActiveLessonId(lesson.id)}
                          className="group flex flex-col justify-between rounded-xl border border-[#30363D] bg-[#0D1117] p-4 text-left transition-all hover:border-emerald-500/60 hover:bg-[#131B20]"
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-bold text-[#8B949E]">
                                {mod.moduleNumber}.{lesson.lessonNumber}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {lesson.isCoreDeepDive && (
                                  <Badge className="border-amber-500/40 bg-amber-500/15 text-[9px] font-bold text-amber-300">
                                    <Flame className="mr-1 h-2.5 w-2.5" />
                                    10-Q DEEP DIVE
                                  </Badge>
                                )}
                                <Badge className="border-[#30363D] bg-[#161B22] font-mono text-[10px] text-emerald-300">
                                  <Clock className="mr-1 h-2.5 w-2.5" />
                                  {lesson.targetTimePerQuestionSec}s/Q
                                </Badge>
                              </div>
                            </div>

                            <h4 className="mt-2 text-sm font-bold text-[#F0F6FC] group-hover:text-emerald-300">
                              {lesson.title}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#8B949E]">
                              {lesson.subtitle}
                            </p>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#30363D]/70 pt-3">
                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#8B949E]">
                              <span className="flex items-center gap-1">
                                <Layers className="h-3 w-3 text-sky-400" />
                                5 Steps · MCQ Sprint
                              </span>
                              <span>·</span>
                              <span className="flex items-center gap-1">
                                <Sparkles className="h-3 w-3 text-amber-400" />
                                {lesson.timedQuestions.length} Timed Qs
                              </span>
                            </div>

                            {savedResult ? (
                              <span className="flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-300">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {savedResult.accuracyPercent}% · {savedResult.avgTimeSec}s
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-300 group-hover:translate-x-0.5 transition-transform">
                                Launch Drill
                                <ChevronRight className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {filteredModules.length === 0 && (
              <div className="rounded-xl border border-[#30363D] bg-[#161B22] py-10 text-center text-xs text-[#8B949E]">
                No lessons matched &ldquo;{searchQuery}&rdquo;. Try clearing your
                filter or search the{' '}
                <button
                  type="button"
                  onClick={() => setCheatSheetOpen(true)}
                  className="font-bold text-emerald-300 underline"
                >
                  Cheat-Sheet Drawer
                </button>
                .
              </div>
            )}
          </div>
        </div>
      )}

      {/* Global Cheat-Sheet Drawer & Floating Scientific Calculator */}
      <CheatSheetDrawer
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
      />
      <VirtualScientificCalculator
        open={calculatorOpen}
        onClose={() => setCalculatorOpen(false)}
        examMode={examMode}
      />
    </div>
  );
}
