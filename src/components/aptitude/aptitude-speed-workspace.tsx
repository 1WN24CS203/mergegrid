'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Flame,
  Gauge,
  Keyboard,
  Layers,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type {
  AptitudeLesson,
  AptitudeModule,
  AptitudeTimedQuestion,
  ExamTargetMode,
} from '@/data/aptitudeCourseData';
import {
  prepareRandomizedAptitudeAttempt,
  shuffleArray,
  type RandomizedAptitudeQuestion,
} from '@/lib/micro-courses/question-randomizer';

export type WorkspaceStage = 1 | 2 | 3 | 4;

export interface LessonDrillResult {
  lessonId: string;
  accuracyPercent: number;
  avgTimeSec: number;
  timeSavedSec: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: string;
}

interface AptitudeSpeedWorkspaceProps {
  module: AptitudeModule;
  lesson: AptitudeLesson;
  initialStage?: WorkspaceStage;
  examMode: ExamTargetMode;
  onExamModeChange: (mode: ExamTargetMode) => void;
  onOpenCheatSheet: () => void;
  onToggleCalculator: () => void;
  calculatorOpen: boolean;
  cheatSheetOpen: boolean;
  onBackToCurriculum: () => void;
  onSelectSiblingLesson: (lessonId: string) => void;
  onSaveResult: (result: LessonDrillResult) => void;
}

interface AttemptRecord {
  questionId: string;
  questionText: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  elapsedSec: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  companyTag: string;
  eliminationHint: string;
  speedSolution: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const TEXTBOOK_BASELINE_SEC_PER_Q = 75;

function normalizeDrillText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '');
}

export function AptitudeSpeedWorkspace({
  module,
  lesson,
  initialStage = 1,
  examMode,
  onExamModeChange,
  onOpenCheatSheet,
  onToggleCalculator,
  calculatorOpen,
  cheatSheetOpen,
  onBackToCurriculum,
  onSelectSiblingLesson,
  onSaveResult,
}: AptitudeSpeedWorkspaceProps) {
  const [stage, setStage] = useState<WorkspaceStage>(initialStage);

  // Key sibling transitions cleanly without setState-in-effect by letting parent
  // mount with key={lesson.id} OR resetting via explicit switch helper
  const switchStage = (nextStage: WorkspaceStage) => {
    setStage(nextStage);
  };

  // =========================================================================
  // STAGE 2 STATE: 30-Second Reflex Flash-Drill
  // =========================================================================
  const [drillRunning, setDrillRunning] = useState(false);
  const [drillFinished, setDrillFinished] = useState(false);
  const [drillTimeLeft, setDrillTimeLeft] = useState(30);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillInput, setDrillInput] = useState('');
  const [drillScore, setDrillScore] = useState(0);
  const [drillAttempts, setDrillAttempts] = useState(0);
  const [drillStreak, setDrillStreak] = useState(0);
  const [drillBestStreak, setDrillBestStreak] = useState(0);
  const [drillFeedback, setDrillFeedback] = useState<{
    isCorrect: boolean;
    message: string;
  } | null>(null);
  const drillInputRef = useRef<HTMLInputElement>(null);

  const [flashQueue, setFlashQueue] = useState(() =>
    shuffleArray(lesson.flashDrills),
  );
  const activeFlashPrompt = flashQueue[drillIdx % flashQueue.length];

  const startFlashDrill = useCallback(() => {
    setFlashQueue(shuffleArray(lesson.flashDrills));
    setDrillRunning(true);
    setDrillFinished(false);
    setDrillTimeLeft(30);
    setDrillIdx(0);
    setDrillInput('');
    setDrillScore(0);
    setDrillAttempts(0);
    setDrillStreak(0);
    setDrillBestStreak(0);
    setDrillFeedback(null);
    setTimeout(() => {
      drillInputRef.current?.focus();
    }, 30);
  }, [lesson.flashDrills]);

  useEffect(() => {
    if (!drillRunning) return;
    const timer = window.setInterval(() => {
      setDrillTimeLeft((prev) => {
        if (prev <= 1) {
          setDrillRunning(false);
          setDrillFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [drillRunning]);

  const submitFlashAnswer = useCallback(
    (rawSubmission: string) => {
      if (!drillRunning || !activeFlashPrompt) return;
      const cleaned = normalizeDrillText(rawSubmission);
      if (!cleaned) return;

      const validList = [
        activeFlashPrompt.answer,
        ...(activeFlashPrompt.acceptedAnswers ?? []),
      ].map(normalizeDrillText);

      const isCorrect = validList.includes(cleaned);
      setDrillAttempts((c) => c + 1);

      if (isCorrect) {
        setDrillScore((s) => s + 1);
        setDrillStreak((st) => {
          const next = st + 1;
          setDrillBestStreak((best) => Math.max(best, next));
          return next;
        });
        setDrillFeedback({
          isCorrect: true,
          message: `Hit! ${activeFlashPrompt.explanation}`,
        });
      } else {
        setDrillStreak(0);
        setDrillFeedback({
          isCorrect: false,
          message: `Expected "${activeFlashPrompt.answer}" — ${activeFlashPrompt.explanation}`,
        });
      }

      setDrillInput('');
      setDrillIdx((idx) => idx + 1);
      setTimeout(() => {
        drillInputRef.current?.focus();
      }, 15);
    },
    [drillRunning, activeFlashPrompt],
  );

  // Keyboard support for Stage 2 quick-choice mode (1-4 / A-D)
  useEffect(() => {
    if (
      stage !== 2 ||
      !drillRunning ||
      lesson.flashDrillMode !== 'quick-choice' ||
      cheatSheetOpen
    ) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('[data-aptitude-calc="true"]') ||
        target?.tagName === 'INPUT'
      ) {
        return;
      }
      const choices = activeFlashPrompt?.quickChoices;
      if (!choices) return;

      const key = e.key.toUpperCase();
      let idx = -1;
      if (key === '1' || key === 'A') idx = 0;
      else if (key === '2' || key === 'B') idx = 1;
      else if (key === '3' || key === 'C') idx = 2;
      else if (key === '4' || key === 'D') idx = 3;

      if (idx >= 0 && choices[idx] !== undefined) {
        e.preventDefault();
        submitFlashAnswer(choices[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    stage,
    drillRunning,
    lesson.flashDrillMode,
    activeFlashPrompt,
    cheatSheetOpen,
    submitFlashAnswer,
  ]);

  // =========================================================================
  // STAGE 3 STATE: Progressive Step-by-Step Walkthroughs
  // =========================================================================
  const [selectedWalkthroughIdx, setSelectedWalkthroughIdx] = useState(0);
  const [revealedStepsCount, setRevealedStepsCount] = useState<
    Record<string, number>
  >({});

  const activeWalkthrough = lesson.walkthroughs[selectedWalkthroughIdx];
  const currentRevealedSteps =
    revealedStepsCount[activeWalkthrough.id] ?? 1;

  // =========================================================================
  // STAGE 4 STATE: "Beat-the-OA-Clock" Speed Simulator (Randomized + 10-Test Cooldown)
  // =========================================================================
  const [simQueue, setSimQueue] = useState<RandomizedAptitudeQuestion[]>(() =>
    lesson.timedQuestions.map((q) => ({
      ...q,
      isRepeatWithin10: false,
      repeatAppearancesInLast10: 0,
      valuesChanged: false,
    })),
  );
  const [simStatus, setSimStatus] = useState<'ready' | 'running' | 'summary'>(
    'ready',
  );
  const [simIndex, setSimIndex] = useState(0);
  const [questionElapsedSec, setQuestionElapsedSec] = useState(0);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(
    null,
  );
  const [natInputValue, setNatInputValue] = useState('');
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [showElimHint, setShowElimHint] = useState(false);

  const currentQuestion = simQueue[simIndex];

  const startSimulator = useCallback(
    (customQueue?: AptitudeTimedQuestion[]) => {
      const sourcePool =
        customQueue && customQueue.length > 0
          ? customQueue
          : lesson.timedQuestions;
      const scopeId =
        customQueue && customQueue.length > 0 && customQueue !== lesson.timedQuestions
          ? `${lesson.id}:redrill`
          : lesson.id;
      const randomized = prepareRandomizedAptitudeAttempt(scopeId, sourcePool);
      setSimQueue(randomized);
      setSimStatus('running');
      setSimIndex(0);
      setQuestionElapsedSec(0);
      setSelectedOptionIdx(null);
      setNatInputValue('');
      setAttempts([]);
      setShowElimHint(false);
    },
    [lesson.id, lesson.timedQuestions],
  );

  // Per-question stopwatch ticking smoothly every 0.5s while awaiting selection
  useEffect(() => {
    if (stage !== 4 || simStatus !== 'running' || selectedOptionIdx !== null) {
      return;
    }
    const timer = window.setInterval(() => {
      setQuestionElapsedSec((prev) => Number((prev + 0.5).toFixed(1)));
    }, 500);
    return () => window.clearInterval(timer);
  }, [stage, simStatus, selectedOptionIdx]);

  const handleSelectOption = useCallback(
    (optIdx: number) => {
      if (
        simStatus !== 'running' ||
        selectedOptionIdx !== null ||
        !currentQuestion
      ) {
        return;
      }
      const isCorrect = optIdx === currentQuestion.correctIndex;
      setSelectedOptionIdx(optIdx);
      setAttempts((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          questionText: currentQuestion.question,
          selectedIndex: optIdx,
          correctIndex: currentQuestion.correctIndex,
          isCorrect,
          elapsedSec: Math.max(0.5, questionElapsedSec),
          difficulty: currentQuestion.difficulty,
          companyTag: currentQuestion.companyTag,
          eliminationHint: currentQuestion.eliminationHint,
          speedSolution: currentQuestion.speedSolution,
        },
      ]);
    },
    [simStatus, selectedOptionIdx, currentQuestion, questionElapsedSec],
  );

  const handleSubmitNat = useCallback(() => {
    if (
      simStatus !== 'running' ||
      selectedOptionIdx !== null ||
      !currentQuestion ||
      !currentQuestion.natAnswer
    ) {
      return;
    }
    const cleanedUser = normalizeDrillText(natInputValue);
    if (!cleanedUser) return;
    const expected = normalizeDrillText(currentQuestion.natAnswer);
    const isCorrect = cleanedUser === expected;
    const chosenIdx = isCorrect
      ? currentQuestion.correctIndex
      : (currentQuestion.correctIndex + 1) % 4;
    handleSelectOption(chosenIdx);
  }, [
    simStatus,
    selectedOptionIdx,
    currentQuestion,
    natInputValue,
    handleSelectOption,
  ]);

  const handleNextQuestion = useCallback(() => {
    if (simStatus !== 'running') return;
    if (simIndex + 1 < simQueue.length) {
      setSimIndex((i) => i + 1);
      setQuestionElapsedSec(0);
      setSelectedOptionIdx(null);
      setNatInputValue('');
      setShowElimHint(false);
    } else {
      // Finalize drill telemetry and notify parent
      const totalQ = attempts.length || simQueue.length;
      const correctCount = attempts.filter((a) => a.isCorrect).length;
      const totalTime = attempts.reduce((acc, a) => acc + a.elapsedSec, 0);
      const avgTime = totalQ > 0 ? totalTime / totalQ : 0;
      const accuracy = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;
      const saved = Math.round(totalQ * TEXTBOOK_BASELINE_SEC_PER_Q - totalTime);

      onSaveResult({
        lessonId: lesson.id,
        accuracyPercent: accuracy,
        avgTimeSec: Number(avgTime.toFixed(1)),
        timeSavedSec: saved,
        correctCount,
        totalQuestions: totalQ,
        completedAt: new Date().toISOString(),
      });
      setSimStatus('summary');
    }
  }, [simStatus, simIndex, simQueue.length, attempts, onSaveResult, lesson.id]);

  // Keyboard shortcuts for Stage 4 Simulator: 1-4 / A-D to pick option, Space / Enter to advance!
  useEffect(() => {
    if (
      stage !== 4 ||
      simStatus !== 'running' ||
      cheatSheetOpen
    ) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-aptitude-calc="true"]')) return;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') {
        if (e.key === 'Enter' && selectedOptionIdx !== null) {
          e.preventDefault();
          handleNextQuestion();
        }
        return;
      }

      if (selectedOptionIdx === null) {
        const key = e.key.toUpperCase();
        if (key === '1' || key === 'A') {
          e.preventDefault();
          handleSelectOption(0);
        } else if (key === '2' || key === 'B') {
          e.preventDefault();
          handleSelectOption(1);
        } else if (key === '3' || key === 'C') {
          e.preventDefault();
          handleSelectOption(2);
        } else if (key === '4' || key === 'D') {
          e.preventDefault();
          handleSelectOption(3);
        } else if (key === 'H') {
          e.preventDefault();
          setShowElimHint((h) => !h);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNextQuestion();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    stage,
    simStatus,
    cheatSheetOpen,
    selectedOptionIdx,
    handleSelectOption,
    handleNextQuestion,
  ]);

  // Computed telemetry
  const telemetry = useMemo(() => {
    if (attempts.length === 0) {
      return {
        accuracy: 0,
        avgTime: 0,
        totalTime: 0,
        timeSaved: 0,
        correctCount: 0,
        slowestAndMissed: [] as AttemptRecord[],
      };
    }
    const correctCount = attempts.filter((a) => a.isCorrect).length;
    const totalTime = attempts.reduce((acc, a) => acc + a.elapsedSec, 0);
    const avgTime = totalTime / attempts.length;
    const accuracy = Math.round((correctCount / attempts.length) * 100);
    const timeSaved = Math.round(
      attempts.length * TEXTBOOK_BASELINE_SEC_PER_Q - totalTime,
    );
    const slowestAndMissed = [...attempts]
      .filter((a) => !a.isCorrect || a.elapsedSec > 25)
      .sort((a, b) => b.elapsedSec - a.elapsedSec);

    return {
      accuracy,
      avgTime: Number(avgTime.toFixed(1)),
      totalTime: Number(totalTime.toFixed(1)),
      timeSaved,
      correctCount,
      slowestAndMissed,
    };
  }, [attempts]);

  // Pace zone helper for decaying progress bar (60s full bar: <25s Topper Green, 25-45s Safe Yellow, >45s Danger Red)
  const paceZone = useMemo(() => {
    if (questionElapsedSec < 25) {
      return {
        label: 'TOPPER PACE (<25s)',
        barClass: 'bg-emerald-500',
        badgeClass:
          'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
      };
    }
    if (questionElapsedSec <= 45) {
      return {
        label: 'SAFE OA PACE (25–45s)',
        barClass: 'bg-amber-400',
        badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
      };
    }
    return {
      label: 'DANGER ZONE (>45s)',
      barClass: 'bg-rose-500',
      badgeClass: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    };
  }, [questionElapsedSec]);

  // Remaining bar width out of 60s window
  const decayingPercent = Math.max(
    4,
    Math.min(100, 100 - (questionElapsedSec / 60) * 100),
  );

  // Adjacent sibling lessons for quick navigation
  const lessonIndex = module.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIndex > 0 ? module.lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex >= 0 && lessonIndex + 1 < module.lessons.length
      ? module.lessons[lessonIndex + 1]
      : null;

  return (
    <div className="space-y-5">
      {/* Top Workspace Control Bar */}
      <div className="rounded-2xl border border-[#30363D] bg-[#161B22] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onBackToCurriculum}
              className="h-8 border-[#30363D] bg-[#0D1117] text-xs text-[#F0F6FC] hover:bg-[#21262D]"
            >
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              All 5 Modules
            </Button>
            <Badge className="border-emerald-500/30 bg-emerald-500/10 font-mono text-[10px] text-emerald-300">
              MODULE {module.moduleNumber} · LESSON {lesson.lessonNumber}
            </Badge>
            <Badge className="border-[#30363D] bg-[#0D1117] font-mono text-[10px] text-[#8B949E]">
              <Clock className="mr-1 h-3 w-3 text-amber-400" />
              Target {lesson.targetTimePerQuestionSec}s / Q
            </Badge>
          </div>

          {/* Power Tools + Exam-Target Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-[#30363D] bg-[#0D1117] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => onExamModeChange('oa-speed')}
                className={`rounded-md px-2.5 py-1 font-semibold transition-all ${
                  examMode === 'oa-speed'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-[#8B949E] hover:text-[#F0F6FC]'
                }`}
              >
                <Zap className="mr-1 inline h-3 w-3" />
                OA Speed Mode
              </button>
              <button
                type="button"
                onClick={() => onExamModeChange('gate-entrance')}
                className={`rounded-md px-2.5 py-1 font-semibold transition-all ${
                  examMode === 'gate-entrance'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-[#8B949E] hover:text-[#F0F6FC]'
                }`}
              >
                <Target className="mr-1 inline h-3 w-3" />
                GATE / Entrance
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={onOpenCheatSheet}
              className="h-8 border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
            >
              <BookOpen className="mr-1.5 h-3.5 w-3.5" />
              Formula Drawer
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onToggleCalculator}
              className={`h-8 text-xs font-semibold ${
                calculatorOpen
                  ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                  : 'border-[#30363D] bg-[#0D1117] text-[#F0F6FC] hover:bg-[#21262D]'
              }`}
            >
              <Calculator className="mr-1.5 h-3.5 w-3.5 text-sky-400" />
              Sci Calc
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <h2 className="text-xl font-bold tracking-tight text-[#F0F6FC] sm:text-2xl">
            {lesson.title}
          </h2>
          <p className="mt-1 text-xs text-[#8B949E] sm:text-sm">
            {lesson.subtitle}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {lesson.highYieldTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[#30363D] bg-[#0D1117] px-2 py-0.5 text-[10px] font-semibold text-[#8B949E]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* 4-Stage Navigation Stepper */}
        <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {[
            {
              id: 1 as WorkspaceStage,
              tag: 'STAGE 01',
              title: 'Trap vs. Trick Breakdown',
              icon: Layers,
            },
            {
              id: 2 as WorkspaceStage,
              tag: 'STAGE 02',
              title: '30s Reflex Flash-Drill',
              icon: Flame,
            },
            {
              id: 3 as WorkspaceStage,
              tag: 'STAGE 03',
              title: 'Graded Walkthroughs (3)',
              icon: Eye,
            },
            {
              id: 4 as WorkspaceStage,
              tag: 'STAGE 04',
              title: `Speed Simulator (${lesson.timedQuestions.length} Qs)`,
              icon: Gauge,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = stage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchStage(item.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                  active
                    ? 'border-emerald-500/70 bg-emerald-500/15 text-[#F0F6FC] shadow-sm'
                    : 'border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:border-[#8B949E]/50 hover:text-[#F0F6FC]'
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    active
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-[#21262D] text-[#8B949E]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-bold tracking-wider opacity-80">
                    {item.tag}
                  </div>
                  <div className="truncate text-xs font-bold">{item.title}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* STAGE 1: Trap vs. Trick Split-Screen Breakdown                        */}
      {/* ===================================================================== */}
      {stage === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Textbook Trap */}
            <div className="rounded-2xl border border-rose-500/35 bg-[#161B22] p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-rose-300">
                    Why Textbook Algebra Fails in OAs
                  </span>
                </div>
                <Badge className="border-rose-500/30 bg-rose-500/15 font-mono text-xs text-rose-300">
                  ~{lesson.trapVsTrick.textbookTrap.estimatedSeconds}s (TOO SLOW)
                </Badge>
              </div>
              <h3 className="mt-3 text-base font-bold text-[#F0F6FC]">
                {lesson.trapVsTrick.textbookTrap.headline}
              </h3>
              <ol className="mt-3 space-y-2">
                {lesson.trapVsTrick.textbookTrap.steps.map((step, i) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 text-xs text-[#8B949E]"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-500/20 font-mono text-[10px] font-bold text-rose-300">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {lesson.trapVsTrick.textbookTrap.painOrWinNote}
              </p>
            </div>

            {/* OA Speed Heuristic */}
            <div className="rounded-2xl border border-emerald-500/40 bg-[#161B22] p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-emerald-400" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                    The OA Speed Heuristic
                  </span>
                </div>
                <Badge className="border-emerald-500/40 bg-emerald-500/15 font-mono text-xs text-emerald-300">
                  ~{lesson.trapVsTrick.oaHeuristic.estimatedSeconds}s (TOPPER PACE)
                </Badge>
              </div>
              <h3 className="mt-3 text-base font-bold text-[#F0F6FC]">
                {lesson.trapVsTrick.oaHeuristic.headline}
              </h3>
              <ol className="mt-3 space-y-2">
                {lesson.trapVsTrick.oaHeuristic.steps.map((step, i) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 rounded-lg border border-emerald-500/25 bg-[#0D1117] px-3 py-2 text-xs text-[#F0F6FC]/90"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-slate-950">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                {lesson.trapVsTrick.oaHeuristic.painOrWinNote}
              </p>
            </div>
          </div>

          {/* When to Use + Edge-Case Traps */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#30363D] bg-[#161B22] p-4">
              <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                <CheckCircle2 className="h-4 w-4" />
                When To Trigger This Heuristic
              </h4>
              <ul className="mt-2.5 space-y-1.5">
                {lesson.trapVsTrick.whenToUse.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#F0F6FC]/90"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-500/35 bg-[#161B22] p-4">
              <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                <ShieldAlert className="h-4 w-4" />
                Edge-Case Traps (Avoid Silly Mistakes)
              </h4>
              <ul className="mt-2.5 space-y-1.5">
                {lesson.trapVsTrick.edgeCaseTraps.map((trap) => (
                  <li
                    key={trap}
                    className="flex items-start gap-2 text-xs text-amber-100/90"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>{trap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Exam-Target Contextual Note */}
          <div
            className={`rounded-xl border p-3.5 text-xs ${
              examMode === 'gate-entrance'
                ? 'border-sky-500/40 bg-sky-500/10 text-sky-200'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
            }`}
          >
            <strong className="font-bold">
              {examMode === 'gate-entrance'
                ? 'GATE / Entrance Precision Note: '
                : 'OA Elimination Advantage: '}
            </strong>
            {examMode === 'gate-entrance'
              ? lesson.trapVsTrick.gatePrecisionNote
              : `Saves ~${lesson.trapVsTrick.textbookTrap.estimatedSeconds - lesson.trapVsTrick.oaHeuristic.estimatedSeconds}s per problem compared to brute algebra — practice your reflex next in Stage 2!`}
          </div>

          <div className="flex justify-end">
            <Button
              onClick={() => switchStage(2)}
              className="bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Proceed to 30s Reflex Flash-Drill
              <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 2: 30-Second Reflex Flash-Drill Warmup                          */}
      {/* ===================================================================== */}
      {stage === 2 && (
        <div className="rounded-2xl border border-[#30363D] bg-[#161B22] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30363D] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-400" />
                <h3 className="text-base font-bold text-[#F0F6FC]">
                  {lesson.flashDrillTitle}
                </h3>
                <Badge className="border-amber-500/30 bg-amber-500/10 font-mono text-[10px] text-amber-300">
                  30s MUSCLE MEMORY
                </Badge>
              </div>
              <p className="mt-1 text-xs text-[#8B949E]">
                {lesson.flashDrillInstruction}
              </p>
            </div>

            <div className="flex items-center gap-3 font-mono">
              <div className="rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-1.5 text-xs">
                Timer:{' '}
                <strong
                  className={
                    drillTimeLeft <= 8 ? 'text-rose-400' : 'text-emerald-300'
                  }
                >
                  {drillTimeLeft}s
                </strong>
              </div>
              <div className="rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-1.5 text-xs">
                Score:{' '}
                <strong className="text-sky-300">
                  {drillScore}/{drillAttempts}
                </strong>
              </div>
              <div className="rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-1.5 text-xs">
                Streak: <strong className="text-amber-300">{drillStreak}🔥</strong>
              </div>
            </div>
          </div>

          {!drillRunning && !drillFinished && (
            <div className="py-10 text-center">
              <p className="mx-auto max-w-md text-xs text-[#8B949E]">
                Build raw reflex before word problems.{' '}
                {lesson.flashDrillMode === 'text-input'
                  ? 'Type answers directly using keyboard number keys and press Enter.'
                  : 'Tap 1–4 or A–D on your keyboard for instant choice reflexes.'}
              </p>
              <Button
                onClick={startFlashDrill}
                className="mt-4 bg-amber-400 font-bold text-slate-950 hover:bg-amber-300"
              >
                <Play className="mr-1.5 h-4 w-4" />
                Start 30s Reflex Sprint
              </Button>
            </div>
          )}

          {drillRunning && activeFlashPrompt && (
            <div className="py-6">
              {/* Countdown Progress Bar */}
              <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-[#0D1117]">
                <div
                  className={`h-full transition-all duration-1000 ${
                    drillTimeLeft <= 8 ? 'bg-rose-500' : 'bg-amber-400'
                  }`}
                  style={{ width: `${(drillTimeLeft / 30) * 100}%` }}
                />
              </div>

              <div className="rounded-xl border border-[#30363D] bg-[#0D1117] p-5 text-center">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#8B949E]">
                  Reflex Prompt #{drillAttempts + 1}
                </div>
                <div className="mt-2 text-xl font-bold text-[#F0F6FC] sm:text-2xl">
                  {activeFlashPrompt.prompt}
                </div>
                {activeFlashPrompt.hint && (
                  <div className="mt-1.5 text-[11px] text-amber-300/80">
                    Hint: {activeFlashPrompt.hint}
                  </div>
                )}

                {lesson.flashDrillMode === 'text-input' ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitFlashAnswer(drillInput);
                    }}
                    className="mx-auto mt-5 flex max-w-sm items-center gap-2"
                  >
                    <input
                      ref={drillInputRef}
                      type="text"
                      value={drillInput}
                      onChange={(e) => setDrillInput(e.target.value)}
                      placeholder="Type answer + press Enter..."
                      className="h-11 w-full rounded-md border border-[#30363D] bg-[#161B22] px-3 text-center font-mono text-base font-bold text-[#F0F6FC] outline-none placeholder:text-[#8B949E]/70 focus:border-emerald-500"
                    />
                    <Button
                      type="submit"
                      className="h-11 bg-emerald-500 px-5 font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      Enter
                    </Button>
                  </form>
                ) : (
                  <div className="mx-auto mt-5 grid max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(activeFlashPrompt.quickChoices ?? []).map((choice, idx) => (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => submitFlashAnswer(choice)}
                        className="flex items-center gap-2.5 rounded-xl border border-[#30363D] bg-[#161B22] px-4 py-3 text-left text-xs font-semibold text-[#F0F6FC] transition-all hover:border-emerald-500/60 hover:bg-emerald-500/10"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#21262D] font-mono text-[11px] font-bold text-amber-300">
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span>{choice}</span>
                      </button>
                    ))}
                  </div>
                )}

                {drillFeedback && (
                  <div
                    className={`mx-auto mt-4 max-w-lg rounded-lg border px-3 py-2 text-xs ${
                      drillFeedback.isCorrect
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                    }`}
                  >
                    {drillFeedback.message}
                  </div>
                )}
              </div>
            </div>
          )}

          {drillFinished && (
            <div className="py-6 text-center">
              <Trophy className="mx-auto h-9 w-9 text-amber-400" />
              <h4 className="mt-2 text-lg font-bold text-[#F0F6FC]">
                30s Warmup Complete!
              </h4>
              <p className="mt-1 text-xs text-[#8B949E]">
                You solved{' '}
                <strong className="text-emerald-300">{drillScore}</strong> /{' '}
                {drillAttempts} reflex prompts · Best Streak:{' '}
                <strong className="text-amber-300">{drillBestStreak}</strong>
              </p>
              <div className="mt-5 flex justify-center gap-2.5">
                <Button
                  variant="outline"
                  onClick={startFlashDrill}
                  className="border-[#30363D] bg-[#0D1117] text-xs text-[#F0F6FC] hover:bg-[#21262D]"
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  Run Another 30s Sprint
                </Button>
                <Button
                  onClick={() => switchStage(3)}
                  className="bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Continue to Graded Walkthroughs
                  <ChevronRight className="ml-1.5 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 3: Annotated 3-Graded Step-by-Step Walkthroughs                 */}
      {/* ===================================================================== */}
      {stage === 3 && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {lesson.walkthroughs.map((wt, idx) => {
              const active = idx === selectedWalkthroughIdx;
              return (
                <button
                  key={wt.id}
                  type="button"
                  onClick={() => setSelectedWalkthroughIdx(idx)}
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                    active
                      ? 'border-sky-500/60 bg-sky-500/15 text-sky-200'
                      : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#F0F6FC]'
                  }`}
                >
                  <span>Example {idx + 1}:</span>
                  <span>{wt.level}</span>
                  <Badge className="border-[#30363D] bg-[#0D1117] text-[10px] text-[#8B949E]">
                    {wt.companyTag}
                  </Badge>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#30363D] bg-[#161B22] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge className="border-sky-500/40 bg-sky-500/15 text-[11px] font-bold text-sky-300">
                  {activeWalkthrough.level}
                </Badge>
                <Badge className="border-[#30363D] bg-[#0D1117] text-[11px] text-[#8B949E]">
                  {activeWalkthrough.companyTag}
                </Badge>
              </div>
              <span className="font-mono text-xs text-emerald-300">
                Target Solve Time: {activeWalkthrough.targetTimeSec}s
              </span>
            </div>

            <p className="mt-3 text-sm font-semibold leading-relaxed text-[#F0F6FC] sm:text-base">
              {activeWalkthrough.question}
            </p>

            {/* Options Preview */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {activeWalkthrough.options.map((opt, idx) => {
                const fullyRevealed =
                  currentRevealedSteps >= activeWalkthrough.steps.length;
                const isWinner =
                  fullyRevealed && idx === activeWalkthrough.correctIndex;
                return (
                  <div
                    key={opt}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                      isWinner
                        ? 'border-emerald-500/60 bg-emerald-500/15 font-bold text-emerald-300'
                        : 'border-[#30363D] bg-[#0D1117] text-[#8B949E]'
                    }`}
                  >
                    <span className="font-mono font-bold text-[#F0F6FC]">
                      ({OPTION_LETTERS[idx]})
                    </span>
                    <span>{opt}</span>
                  </div>
                );
              })}
            </div>

            {/* Progressive Steps */}
            <div className="mt-5 space-y-2.5">
              {activeWalkthrough.steps
                .slice(0, currentRevealedSteps)
                .map((step, sIdx) => (
                  <div
                    key={step.label}
                    className="rounded-xl border border-[#30363D] bg-[#0D1117] p-3.5"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/20 font-mono text-[10px]">
                        {sIdx + 1}
                      </span>
                      <span>{step.label}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F0F6FC]/90">
                      {step.detail}
                    </p>
                    {step.eliminationCallout && (
                      <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>
                          <strong>Option Elimination:</strong>{' '}
                          {step.eliminationCallout}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
            </div>

            {/* Reveal Controls + Final Takeaway */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {currentRevealedSteps < activeWalkthrough.steps.length ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() =>
                      setRevealedStepsCount((prev) => ({
                        ...prev,
                        [activeWalkthrough.id]: currentRevealedSteps + 1,
                      }))
                    }
                    className="bg-sky-500 text-xs font-bold text-slate-950 hover:bg-sky-400"
                  >
                    Reveal Step {currentRevealedSteps + 1} of{' '}
                    {activeWalkthrough.steps.length}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setRevealedStepsCount((prev) => ({
                        ...prev,
                        [activeWalkthrough.id]:
                          activeWalkthrough.steps.length,
                      }))
                    }
                    className="border-[#30363D] bg-[#0D1117] text-xs text-[#8B949E] hover:text-[#F0F6FC]"
                  >
                    Reveal All Steps
                  </Button>
                </div>
              ) : (
                <div className="w-full rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <strong className="text-emerald-300">Key Takeaway: </strong>
                  {activeWalkthrough.finalTakeaway}
                </div>
              )}

              <Button
                onClick={() => {
                  switchStage(4);
                  startSimulator(lesson.timedQuestions);
                }}
                className="ml-auto bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                Launch Beat-the-OA-Clock Simulator
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 4: Beat-the-OA-Clock Speed Simulator + Post-Drill Telemetry     */}
      {/* ===================================================================== */}
      {stage === 4 && (
        <div className="rounded-2xl border border-[#30363D] bg-[#161B22] p-5">
          {simStatus === 'ready' && (
            <div className="py-10 text-center">
              <Timer className="mx-auto h-10 w-10 text-emerald-400" />
              <h3 className="mt-3 text-lg font-bold text-[#F0F6FC]">
                Beat-the-OA-Clock Speed Simulator
              </h3>
              <p className="mx-auto mt-1.5 max-w-xl text-xs text-[#8B949E]">
                {lesson.timedQuestions.length} realistic OA &amp; GATE/ISRO
                questions with a live decaying pace bar (
                <span className="text-emerald-300">Green &lt;25s</span> ·{' '}
                <span className="text-amber-300">Yellow 25–45s</span> ·{' '}
                <span className="text-rose-400">Red &gt;45s</span>). Use{' '}
                <kbd className="rounded border border-[#30363D] bg-[#0D1117] px-1.5 py-0.5 font-mono text-[10px]">
                  1-4
                </kbd>{' '}
                /{' '}
                <kbd className="rounded border border-[#30363D] bg-[#0D1117] px-1.5 py-0.5 font-mono text-[10px]">
                  A-D
                </kbd>{' '}
                to select and{' '}
                <kbd className="rounded border border-[#30363D] bg-[#0D1117] px-1.5 py-0.5 font-mono text-[10px]">
                  Space
                </kbd>{' '}
                or{' '}
                <kbd className="rounded border border-[#30363D] bg-[#0D1117] px-1.5 py-0.5 font-mono text-[10px]">
                  Enter
                </kbd>{' '}
                to advance.
              </p>
              <Button
                onClick={() => startSimulator(lesson.timedQuestions)}
                className="mt-5 bg-emerald-500 px-6 font-bold text-slate-950 hover:bg-emerald-400"
              >
                <Play className="mr-1.5 h-4 w-4" />
                Begin Timed Simulator ({lesson.timedQuestions.length} Qs)
              </Button>
            </div>
          )}

          {simStatus === 'running' && currentQuestion && (
            <div className="space-y-4">
              {/* Simulator Header + Decaying Progress Bar */}
              <div className="space-y-2.5 border-b border-[#30363D] pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="border-[#30363D] bg-[#0D1117] font-mono text-[11px] text-[#F0F6FC]">
                      Q {simIndex + 1} / {simQueue.length}
                    </Badge>
                    <Badge className="border-sky-500/30 bg-sky-500/10 text-[11px] text-sky-300">
                      {currentQuestion.companyTag}
                    </Badge>
                    <Badge className="border-[#30363D] bg-[#0D1117] text-[11px] text-[#8B949E]">
                      {currentQuestion.difficulty}
                    </Badge>
                    {currentQuestion.variantBadge && (
                      <Badge className="border-amber-500/40 bg-amber-500/15 font-mono text-[10px] text-amber-300">
                        {currentQuestion.variantBadge}
                      </Badge>
                    )}
                    {examMode === 'gate-entrance' && (
                      <Badge className="border-violet-500/40 bg-violet-500/15 font-mono text-[10px] text-violet-300">
                        FORMAT: {currentQuestion.format}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2 font-mono">
                    <Badge className={`text-[10px] ${paceZone.badgeClass}`}>
                      {paceZone.label}
                    </Badge>
                    <span className="rounded-lg border border-[#30363D] bg-[#0D1117] px-2.5 py-1 text-sm font-bold text-[#F0F6FC]">
                      {questionElapsedSec.toFixed(1)}s
                    </span>
                  </div>
                </div>

                {/* Decaying Time Bar */}
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0D1117]">
                  <div
                    className={`h-full transition-all duration-300 ${paceZone.barClass}`}
                    style={{ width: `${decayingPercent}%` }}
                  />
                </div>
              </div>

              {/* Question Text */}
              <div className="rounded-xl border border-[#30363D] bg-[#0D1117] p-4 sm:p-5">
                <p className="text-sm font-semibold leading-relaxed text-[#F0F6FC] sm:text-base">
                  {currentQuestion.question}
                </p>

                {/* Optional GATE NAT quick numeric entry when in gate-entrance mode and question is NAT */}
                {examMode === 'gate-entrance' &&
                  currentQuestion.format === 'NAT' &&
                  currentQuestion.natAnswer &&
                  selectedOptionIdx === null && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmitNat();
                      }}
                      className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 p-2.5"
                    >
                      <span className="font-mono text-[11px] font-bold text-sky-300">
                        NAT Input (Optional):
                      </span>
                      <Input
                        value={natInputValue}
                        onChange={(e) => setNatInputValue(e.target.value)}
                        placeholder="Type exact number..."
                        className="h-8 w-44 border-[#30363D] bg-[#0D1117] font-mono text-xs text-[#F0F6FC]"
                      />
                      <Button
                        type="submit"
                        size="sm"
                        className="h-8 bg-sky-500 text-xs font-bold text-slate-950 hover:bg-sky-400"
                      >
                        Check NAT
                      </Button>
                    </form>
                  )}

                {/* 4 Options with 1-4 / A-D Hotkey Badges */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentQuestion.options.map((opt, idx) => {
                    const isPicked = selectedOptionIdx === idx;
                    const isCorrectOpt = idx === currentQuestion.correctIndex;

                    let cardStyle =
                      'border-[#30363D] bg-[#161B22] text-[#F0F6FC] hover:border-emerald-500/60 hover:bg-emerald-500/10';
                    if (selectedOptionIdx !== null) {
                      if (isCorrectOpt) {
                        cardStyle =
                          'border-emerald-500 bg-emerald-500/15 text-emerald-200';
                      } else if (isPicked && !isCorrectOpt) {
                        cardStyle =
                          'border-rose-500 bg-rose-500/15 text-rose-200';
                      } else {
                        cardStyle =
                          'border-[#30363D]/60 bg-[#161B22]/40 text-[#8B949E] opacity-70';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={selectedOptionIdx !== null}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-xs font-medium transition-all ${cardStyle}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#30363D] bg-[#0D1117] font-mono text-[11px] font-bold text-amber-300">
                            {idx + 1} / {OPTION_LETTERS[idx]}
                          </span>
                          <span>{opt}</span>
                        </div>
                        {selectedOptionIdx !== null && isCorrectOpt && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        )}
                        {selectedOptionIdx !== null &&
                          isPicked &&
                          !isCorrectOpt && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                          )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pre-answer Hint OR Post-answer Speed Explanation */}
              {selectedOptionIdx === null ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] text-[#8B949E]">
                    <Keyboard className="h-3.5 w-3.5 text-sky-400" />
                    <span>
                      Keys <strong className="text-[#F0F6FC]">1–4</strong> or{' '}
                      <strong className="text-[#F0F6FC]">A–D</strong> select ·{' '}
                      <strong className="text-[#F0F6FC]">H</strong> hint
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowElimHint((h) => !h)}
                    className="h-8 border-amber-500/35 bg-amber-500/10 text-xs text-amber-300 hover:bg-amber-500/20"
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    {showElimHint ? 'Hide Elimination Clue' : 'Peek Elimination Clue (H)'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-emerald-500/35 bg-[#0D1117] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        selectedOptionIdx === currentQuestion.correctIndex
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {selectedOptionIdx === currentQuestion.correctIndex
                        ? `Correct in ${questionElapsedSec.toFixed(1)}s!`
                        : `Missed in ${questionElapsedSec.toFixed(1)}s — Correct is (${OPTION_LETTERS[currentQuestion.correctIndex]})`}
                    </span>
                    <span className="font-mono text-[11px] text-[#8B949E]">
                      Ideal Pace: {currentQuestion.idealSeconds}s
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#F0F6FC]/90">
                    <strong className="text-amber-300">Elimination Hook: </strong>
                    {currentQuestion.eliminationHint}
                  </p>
                  <p className="text-xs leading-relaxed text-emerald-200">
                    <strong className="text-emerald-300">Speed Solution: </strong>
                    {currentQuestion.speedSolution}
                  </p>
                  {examMode === 'gate-entrance' && currentQuestion.gateNote && (
                    <p className="text-xs text-sky-300">
                      <strong>GATE Precision Note: </strong>
                      {currentQuestion.gateNote}
                    </p>
                  )}
                  <div className="flex justify-end pt-1">
                    <Button
                      onClick={handleNextQuestion}
                      className="bg-emerald-500 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      {simIndex + 1 < simQueue.length
                        ? 'Next Question (Space / Enter)'
                        : 'View Telemetry Report (Enter)'}
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}

              {selectedOptionIdx === null && showElimHint && (
                <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                  <strong>Elimination Nudge:</strong>{' '}
                  {currentQuestion.eliminationHint}
                </div>
              )}
            </div>
          )}

          {/* Post-Drill Telemetry Dashboard */}
          {simStatus === 'summary' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30363D] pb-4">
                <div className="flex items-center gap-2.5">
                  <Award className="h-6 w-6 text-emerald-400" />
                  <div>
                    <h3 className="text-lg font-bold text-[#F0F6FC]">
                      Post-Drill OA Speed Telemetry
                    </h3>
                    <p className="text-xs text-[#8B949E]">
                      Compared against the {TEXTBOOK_BASELINE_SEC_PER_Q}s/Q
                      standard textbook baseline
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => startSimulator(lesson.timedQuestions)}
                    className="border-[#30363D] bg-[#0D1117] text-xs text-[#F0F6FC] hover:bg-[#21262D]"
                  >
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                    Full Re-Drill
                  </Button>
                  {telemetry.slowestAndMissed.length > 0 && (
                    <Button
                      size="sm"
                      onClick={() => {
                        const redrillIds = new Set(
                          telemetry.slowestAndMissed.map((a) => a.questionId),
                        );
                        const subset = lesson.timedQuestions.filter((q) =>
                          redrillIds.has(q.id),
                        );
                        startSimulator(subset);
                      }}
                      className="bg-amber-400 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      <Zap className="mr-1.5 h-3.5 w-3.5" />
                      Re-Drill {telemetry.slowestAndMissed.length} Slow/Missed Qs
                    </Button>
                  )}
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl border border-[#30363D] bg-[#0D1117] p-3.5">
                  <div className="text-[11px] font-medium text-[#8B949E]">
                    Accuracy %
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-emerald-300">
                    {telemetry.accuracy}%
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8B949E]">
                    {telemetry.correctCount} / {attempts.length} correct
                  </div>
                </div>

                <div className="rounded-xl border border-[#30363D] bg-[#0D1117] p-3.5">
                  <div className="text-[11px] font-medium text-[#8B949E]">
                    Avg Time / Question
                  </div>
                  <div
                    className={`mt-1 font-mono text-2xl font-bold ${
                      telemetry.avgTime < 25
                        ? 'text-emerald-300'
                        : telemetry.avgTime <= 45
                          ? 'text-amber-300'
                          : 'text-rose-400'
                    }`}
                  >
                    {telemetry.avgTime}s
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8B949E]">
                    Target: &le; {lesson.targetTimePerQuestionSec}s
                  </div>
                </div>

                <div className="rounded-xl border border-[#30363D] bg-[#0D1117] p-3.5">
                  <div className="text-[11px] font-medium text-[#8B949E]">
                    Time Saved vs. Average
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-sky-300">
                    {telemetry.timeSaved >= 0 ? '+' : ''}
                    {telemetry.timeSaved}s
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8B949E]">
                    vs {attempts.length * TEXTBOOK_BASELINE_SEC_PER_Q}s brute
                    baseline
                  </div>
                </div>

                <div className="rounded-xl border border-[#30363D] bg-[#0D1117] p-3.5">
                  <div className="text-[11px] font-medium text-[#8B949E]">
                    Flagged Slow/Missed
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-amber-300">
                    {telemetry.slowestAndMissed.length}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#8B949E]">
                    &gt;25s or incorrect
                  </div>
                </div>
              </div>

              {/* Slowest Topics & Missed Breakdown */}
              <div className="space-y-2">
                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
                  Question-by-Question Split &amp; Slowest Topics to Re-Drill
                </h4>
                <div className="space-y-2">
                  {attempts.map((a, idx) => {
                    const isSlow = a.elapsedSec > 25;
                    return (
                      <div
                        key={a.questionId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#30363D] bg-[#0D1117] px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {a.isCorrect ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                          )}
                          <span className="truncate font-medium text-[#F0F6FC]">
                            Q{idx + 1}: {a.questionText}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                          <Badge className="border-[#30363D] bg-[#161B22] text-[#8B949E]">
                            {a.companyTag}
                          </Badge>
                          <Badge
                            className={
                              isSlow
                                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            }
                          >
                            {a.elapsedSec.toFixed(1)}s{' '}
                            {isSlow ? '(SLOW)' : '(FAST)'}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Sibling Lesson Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#30363D] bg-[#161B22] px-4 py-3 text-xs">
        {prevLesson ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectSiblingLesson(prevLesson.id)}
            className="text-xs text-[#8B949E] hover:bg-[#21262D] hover:text-[#F0F6FC]"
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            Prev: {prevLesson.title}
          </Button>
        ) : (
          <span className="text-[#8B949E]">Start of Module {module.moduleNumber}</span>
        )}
        {nextLesson && (
          <Button
            size="sm"
            onClick={() => onSelectSiblingLesson(nextLesson.id)}
            className="ml-auto bg-[#21262D] text-xs font-semibold text-[#F0F6FC] hover:bg-[#30363D]"
          >
            Next: {nextLesson.title}
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
