'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Flame,
  ListChecks,
  Lock,
  Play,
  PlayCircle,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GateVideoPlayer } from '@/components/gate/gate-video-player';
import { useToast } from '@/components/ui/toast';
import {
  GATE_VIDEO_UNLOCK_PCT,
  readTopicVideoProgress,
  type TopicVideoWatchState,
} from '@/lib/micro-courses/gate-video-progress';
import {
  prepareRandomizedGateQuestions,
  type RandomizedGateQuestion,
} from '@/lib/micro-courses/question-randomizer';
import type { GateCbtQuestion, GateQuestionType, GateSubTopic } from '@/lib/micro-courses/gate-cbt-types';
import { RotateCcw } from 'lucide-react';
import type { GateTopicBank } from '@/lib/micro-courses/gate-mcq';

type AnswerValue = number | number[] | string;

interface GateTopicPracticeProps {
  course: GateTopicBank;
  topic: GateSubTopic;
  solvedIds: Set<string>;
  onMarkSolved: (questionId: string) => void;
  onExit: () => void;
  onSwitchSubTopic: (subTopic: GateSubTopic) => void;
  onLaunchCbtExam: (topic: GateSubTopic, limit?: number) => void;
  onVideoProgressUpdated?: (topicId: string, state: TopicVideoWatchState) => void;
}

function evaluateSciExpr(raw: string): string {
  try {
    const cleaned = raw
      .replace(/π/g, String(Math.PI))
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/√\(/g, 'Math.sqrt(')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/log2\(/g, 'Math.log2(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/\^/g, '**');
    if (!/^[0-9+\-*/().,\sMathsqrtincoagl2E]+$/.test(cleaned)) {
      return 'Err';
    }
    const fn = new Function(`return (${cleaned});`);
    const val = fn();
    if (typeof val !== 'number' || !Number.isFinite(val)) return 'Err';
    return String(Math.round(val * 1e8) / 1e8);
  } catch {
    return 'Err';
  }
}

function checkGateAnswer(q: GateCbtQuestion, ans: AnswerValue | undefined): boolean | null {
  if (ans === undefined) return null;
  if (q.type === 'MCQ') {
    if (typeof ans !== 'number') return null;
    return ans === q.correctMcqIndex;
  }
  if (q.type === 'MSQ') {
    if (!Array.isArray(ans) || ans.length === 0) return null;
    const expected = [...(q.correctMsqIndices ?? [])].sort((a, b) => a - b);
    const actual = [...ans].sort((a, b) => a - b);
    return (
      actual.length === expected.length &&
      actual.every((v, idx) => v === expected[idx])
    );
  }
  if (typeof ans !== 'string' || ans.trim() === '' || ans.trim() === '-' || ans.trim() === '.') {
    return null;
  }
  const num = Number(ans.trim());
  if (!Number.isFinite(num) || q.correctNatValue === undefined) return null;
  const tol = q.natTolerance ?? 0.01;
  return Math.abs(num - q.correctNatValue) <= tol;
}

function formatCorrectAnswer(q: GateCbtQuestion): string {
  if (q.type === 'MCQ' && q.correctMcqIndex !== undefined && q.options) {
    return `Option ${String.fromCharCode(65 + q.correctMcqIndex)} (${q.options[q.correctMcqIndex]})`;
  }
  if (q.type === 'MSQ' && q.correctMsqIndices && q.options) {
    return q.correctMsqIndices
      .map((i) => `${String.fromCharCode(65 + i)} (${q.options?.[i] ?? ''})`)
      .join(' , ');
  }
  return String(q.correctNatValue ?? '');
}

export function GateTopicPractice({
  course,
  topic,
  solvedIds,
  onMarkSolved,
  onExit,
  onSwitchSubTopic,
  onLaunchCbtExam,
  onVideoProgressUpdated,
}: GateTopicPracticeProps) {
  const { toast } = useToast();
  const [videoProgress, setVideoProgress] = useState<TopicVideoWatchState>(() =>
    readTopicVideoProgress(topic.id)
  );
  const [activeStep, setActiveStep] = useState<'video' | 'questions'>('video');
  const [practiceQuestions, setPracticeQuestions] = useState<RandomizedGateQuestion[]>(() =>
    prepareRandomizedGateQuestions(`gate-practice:${topic.id}`, topic.questions)
  );
  const [filterType, setFilterType] = useState<'ALL' | GateQuestionType | 'SOLVED' | 'TODO'>('ALL');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [checkedState, setCheckedState] = useState<Record<string, boolean>>({});
  const [showCalc, setShowCalc] = useState(false);
  const [calcExpr, setCalcExpr] = useState('');
  const [calcOut, setCalcOut] = useState('0');

  const isQuestionsUnlocked = videoProgress.unlocked || videoProgress.watchedPct >= GATE_VIDEO_UNLOCK_PCT;

  const handleVideoProgress = (nextState: TopicVideoWatchState) => {
    const justUnlocked = !isQuestionsUnlocked && nextState.unlocked;
    setVideoProgress(nextState);
    onVideoProgressUpdated?.(topic.id, nextState);
    if (justUnlocked) {
      toast({
        type: 'success',
        title: 'Questions Unlocked!',
        message: `You watched ${nextState.watchedPct}% of "${topic.title}". Proceed to practice all ${topic.questions.length} questions.`,
      });
    }
  };

  const handleStepSelect = (step: 'video' | 'questions') => {
    if (step === 'questions' && !isQuestionsUnlocked) {
      toast({
        type: 'error',
        title: 'Watch Video First',
        message: `Watch at least ${GATE_VIDEO_UNLOCK_PCT}% of the topic lecture video (${videoProgress.watchedPct}% watched so far) to unlock questions.`,
      });
      return;
    }
    setActiveStep(step);
  };

  const filteredQuestions = useMemo(() => {
    return practiceQuestions.filter((q) => {
      if (filterType === 'ALL') return true;
      if (filterType === 'SOLVED') return solvedIds.has(q.id);
      if (filterType === 'TODO') return !solvedIds.has(q.id);
      return q.type === filterType;
    });
  }, [practiceQuestions, filterType, solvedIds]);

  const handleReshuffleSet = () => {
    setPracticeQuestions(
      prepareRandomizedGateQuestions(`gate-practice:${topic.id}`, topic.questions)
    );
    setCurrentIndex(0);
    setAnswers({});
    setCheckedState({});
    toast({
      type: 'success',
      title: 'Randomized Question Set Loaded',
      message: 'Questions reshuffled with 10-test repeat suppression & updated values on repeats.',
    });
  };

  const safeIdx = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const currentQ = filteredQuestions[safeIdx];

  const solvedCount = useMemo(
    () => topic.questions.filter((q) => solvedIds.has(q.id)).length,
    [topic.questions, solvedIds]
  );

  const stats = useMemo(() => {
    let mcq = 0, msq = 0, nat = 0;
    for (const q of topic.questions) {
      if (q.type === 'MCQ') mcq++;
      else if (q.type === 'MSQ') msq++;
      else nat++;
    }
    return { mcq, msq, nat };
  }, [topic.questions]);

  const curAnswer = currentQ ? answers[currentQ.id] : undefined;
  const isVerified = currentQ ? Boolean(checkedState[currentQ.id]) : false;
  const evalResult = currentQ && isVerified ? checkGateAnswer(currentQ, curAnswer) : null;

  const selectFilter = (f: typeof filterType) => {
    setFilterType(f);
    setCurrentIndex(0);
  };

  const handleSelectMcq = (idx: number) => {
    if (!currentQ) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }));
    setCheckedState((prev) => ({ ...prev, [currentQ.id]: false }));
  };

  const handleToggleMsq = (idx: number) => {
    if (!currentQ) return;
    setAnswers((prev) => {
      const existing = Array.isArray(prev[currentQ.id]) ? (prev[currentQ.id] as number[]) : [];
      const next = existing.includes(idx) ? existing.filter((i) => i !== idx) : [...existing, idx];
      return { ...prev, [currentQ.id]: next };
    });
    setCheckedState((prev) => ({ ...prev, [currentQ.id]: false }));
  };

  const handleNatChange = (val: string) => {
    if (!currentQ) return;
    if (!/^-?\d*\.?\d*$/.test(val)) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
    setCheckedState((prev) => ({ ...prev, [currentQ.id]: false }));
  };

  const handleNatKey = (key: string) => {
    if (!currentQ) return;
    const prevStr = typeof curAnswer === 'string' ? curAnswer : '';
    if (key === 'CLEAR') {
      handleNatChange('');
    } else if (key === 'BKSP') {
      handleNatChange(prevStr.slice(0, -1));
    } else if (key === '-') {
      if (prevStr.startsWith('-')) handleNatChange(prevStr.slice(1));
      else handleNatChange('-' + prevStr);
    } else if (key === '.') {
      if (!prevStr.includes('.')) handleNatChange(prevStr === '' || prevStr === '-' ? prevStr + '0.' : prevStr + '.');
    } else {
      handleNatChange(prevStr + key);
    }
  };

  const handleCheck = () => {
    if (!currentQ) return;
    const res = checkGateAnswer(currentQ, curAnswer);
    if (res === null) return;
    setCheckedState((prev) => ({ ...prev, [currentQ.id]: true }));
    if (res) {
      onMarkSolved(currentQ.id);
    }
  };

  const handleClear = () => {
    if (!currentQ) return;
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentQ.id];
      return copy;
    });
    setCheckedState((prev) => {
      const copy = { ...prev };
      delete copy[currentQ.id];
      return copy;
    });
  };

  const handleJumpNextUnsolved = () => {
    const nextIdx = filteredQuestions.findIndex((q, i) => i > safeIdx && !solvedIds.has(q.id));
    if (nextIdx !== -1) setCurrentIndex(nextIdx);
    else if (safeIdx + 1 < filteredQuestions.length) setCurrentIndex(safeIdx + 1);
  };

  const handleCalcButton = (tok: string) => {
    if (tok === 'C') {
      setCalcExpr('');
      setCalcOut('0');
      return;
    }
    if (tok === 'DEL') {
      setCalcExpr((e) => e.slice(0, -1));
      return;
    }
    if (tok === '=') {
      setCalcOut(evaluateSciExpr(calcExpr));
      return;
    }
    setCalcExpr((e) => e + tok);
  };

  const negScheme =
    currentQ?.type === 'MCQ'
      ? currentQ.marks === 1
        ? '+1 / -1/3 Neg'
        : '+2 / -2/3 Neg'
      : currentQ
        ? `+${currentQ.marks} / 0 Neg`
        : '';

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b1120]/95 backdrop-blur px-4 sm:px-6 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onExit}
              className="text-slate-300 hover:text-white hover:bg-slate-800/80 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              {course.subject} Topics
            </Button>
            <div className="h-5 w-px bg-slate-800 hidden sm:block" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-rose-500/15 text-rose-300 border-rose-500/30 text-[10px] font-mono">
                  TOPIC {String(topic.order).padStart(2, '0')}
                </Badge>
                <h1 className="text-sm sm:text-base font-bold text-white leading-tight">{topic.title}</h1>
                <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30 text-[10px]">
                  {topic.questions.length} Objective Qs
                </Badge>
              </div>
              <p className="text-[11px] text-slate-400">
                {course.title} · {solvedCount}/{topic.questions.length} Solved
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Separated 2-Step Learning Flow Tabs */}
            <div className="flex items-center rounded-lg border border-slate-700 bg-slate-900/90 p-0.5">
              <button
                type="button"
                onClick={() => handleStepSelect('video')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  activeStep === 'video'
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <PlayCircle className="h-3.5 w-3.5" />
                1. Watch Video ({videoProgress.watchedPct}%)
              </button>
              <button
                type="button"
                onClick={() => handleStepSelect('questions')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  activeStep === 'questions'
                    ? 'bg-emerald-600 text-white'
                    : isQuestionsUnlocked
                      ? 'text-emerald-300 hover:bg-emerald-500/15'
                      : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {isQuestionsUnlocked ? (
                  <ListChecks className="h-3.5 w-3.5" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                2. Questions ({topic.questions.length})
              </button>
            </div>

            {activeStep === 'questions' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCalc((v) => !v)}
                className={`border-slate-700 text-xs cursor-pointer ${showCalc ? 'bg-violet-600/20 text-violet-200 border-violet-500/50' : 'bg-slate-900 text-slate-300 hover:text-white'}`}
              >
                <Calculator className="h-3.5 w-3.5 mr-1.5" />
                GATE Calculator
              </Button>
            )}

            <Button
              size="sm"
              disabled={!isQuestionsUnlocked}
              onClick={() => onLaunchCbtExam(topic, 30)}
              className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs cursor-pointer"
              title={isQuestionsUnlocked ? 'Launch 30-Q CBT Mock' : `Watch ${GATE_VIDEO_UNLOCK_PCT}% of video to unlock CBT`}
            >
              {isQuestionsUnlocked ? (
                <Play className="h-3.5 w-3.5 mr-1.5" />
              ) : (
                <Lock className="h-3 w-3 mr-1.5" />
              )}
              30-Q CBT Mock
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!isQuestionsUnlocked}
              onClick={() => onLaunchCbtExam(topic)}
              className="border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 disabled:opacity-50 text-xs cursor-pointer"
              title={isQuestionsUnlocked ? 'Launch Full CBT' : `Watch ${GATE_VIDEO_UNLOCK_PCT}% of video to unlock CBT`}
            >
              Full {topic.questions.length}-Q CBT
            </Button>
          </div>
        </div>

        {/* Sibling Topics Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {course.subTopics.map((st) => {
            const stSolved = st.questions.filter((q) => solvedIds.has(q.id)).length;
            const active = st.id === topic.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSwitchSubTopic(st)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-rose-500 bg-rose-500/15 text-rose-200 font-semibold'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                {st.order}. {st.title.split('(')[0].trim()} ({stSolved}/{st.questions.length})
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content: Separated Step 1 (Video) vs Step 2 (Questions) */}
      {activeStep === 'video' ? (
        <div className="flex-1 p-4 sm:p-6 max-w-5xl w-full mx-auto space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Step 1 of 2 · Learn Concept Video First
              </div>
              <p className="text-xs sm:text-sm text-slate-300">
                Watch at least <strong className="text-white">{GATE_VIDEO_UNLOCK_PCT}%</strong> of the lecture video below to unlock all{' '}
                <strong className="text-emerald-300">{topic.questions.length} objective questions</strong> and the topic CBT exam.
              </p>
            </div>
            <Button
              size="sm"
              disabled={!isQuestionsUnlocked}
              onClick={() => setActiveStep('questions')}
              className={`text-xs font-semibold gap-1.5 cursor-pointer ${
                isQuestionsUnlocked
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {isQuestionsUnlocked ? (
                <>
                  Proceed to {topic.questions.length} Questions
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Locked ({videoProgress.watchedPct}% / {GATE_VIDEO_UNLOCK_PCT}%)
                </>
              )}
            </Button>
          </div>

          <GateVideoPlayer
            key={topic.id}
            scopeId={topic.id}
            topicTitle={topic.title}
            videos={topic.videos}
            onProgressChange={handleVideoProgress}
          />
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6 max-w-[1520px] w-full mx-auto">
          {/* Left/Center Question Canvas */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-emerald-200 flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Step 2 of 2 · Randomized Qs ({videoProgress.watchedPct}% watched)
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleReshuffleSet}
                  className="text-amber-300 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  New Randomized Set
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep('video')}
                  className="text-sky-300 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  Review Lecture Video
                </button>
              </div>
            </div>
          {currentQ ? (
            <div className="rounded-2xl border border-slate-800/90 bg-[#0d1424] p-5 sm:p-6 shadow-xl">
              {/* Meta Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-slate-800 text-white font-mono text-xs font-bold">
                    Q{safeIdx + 1} / {filteredQuestions.length}
                  </span>
                  <Badge
                    className={
                      currentQ.type === 'MCQ'
                        ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                        : currentQ.type === 'MSQ'
                          ? 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }
                  >
                    {currentQ.type}
                  </Badge>
                  <Badge variant="outline" className="border-slate-700 text-slate-300 text-xs">
                    {currentQ.marks} Mark{currentQ.marks > 1 ? 's' : ''} ({negScheme})
                  </Badge>
                  {currentQ.variantBadge && (
                    <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30 font-mono text-[10px]">
                      {currentQ.variantBadge}
                    </Badge>
                  )}
                  {solvedIds.has(currentQ.id) && (
                    <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Solved
                    </Badge>
                  )}
                </div>
                <span className="text-[11px] font-mono text-slate-500">{currentQ.id.toUpperCase()}</span>
              </div>

              {/* Prompt */}
              <div className="space-y-4 mb-6">
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed whitespace-pre-wrap font-medium">
                  {currentQ.prompt}
                </p>

                {currentQ.codeSnippet && (
                  <pre className="rounded-xl border border-slate-800 bg-[#070b14] p-4 text-xs sm:text-sm font-mono text-sky-200 overflow-x-auto leading-relaxed">
                    {currentQ.codeSnippet}
                  </pre>
                )}
              </div>

              {/* Format Hint */}
              <p className="text-xs text-slate-400 mb-3">
                {currentQ.type === 'MCQ' && 'Single Choice MCQ — Select exactly ONE option:'}
                {currentQ.type === 'MSQ' && 'Multiple Select Question (MSQ) — Select ALL correct options (no negative marking):'}
                {currentQ.type === 'NAT' && 'Numerical Answer Type (NAT) — Enter exact numeric value using keyboard or keypad below:'}
              </p>

              {/* Answer Input Area */}
              {currentQ.type === 'MCQ' && currentQ.options && (
                <div className="space-y-2.5">
                  {currentQ.options.map((opt, idx) => {
                    const selected = curAnswer === idx;
                    const isRightOpt = isVerified && idx === currentQ.correctMcqIndex;
                    const isWrongSelected = isVerified && selected && idx !== currentQ.correctMcqIndex;

                    let cardCls = 'border-slate-800 bg-slate-900/50 hover:border-slate-600 text-slate-200';
                    if (isRightOpt) {
                      cardCls = 'border-emerald-500/70 bg-emerald-500/15 text-emerald-100';
                    } else if (isWrongSelected) {
                      cardCls = 'border-rose-500/70 bg-rose-500/15 text-rose-100';
                    } else if (selected) {
                      cardCls = 'border-violet-500 bg-violet-500/15 text-white';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectMcq(idx)}
                        className={`w-full text-left flex items-start gap-3.5 rounded-xl border px-4 py-3.5 transition-all ${cardCls}`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                            selected ? 'border-violet-400 bg-violet-500 text-white' : 'border-slate-700 text-slate-400'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-sm sm:text-base leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.type === 'MSQ' && currentQ.options && (
                <div className="space-y-2.5">
                  {currentQ.options.map((opt, idx) => {
                    const selectedArr = Array.isArray(curAnswer) ? curAnswer : [];
                    const selected = selectedArr.includes(idx);
                    const inExpected = isVerified && (currentQ.correctMsqIndices ?? []).includes(idx);
                    const missed = isVerified && inExpected && !selected;
                    const wrongPick = isVerified && selected && !inExpected;

                    let cardCls = 'border-slate-800 bg-slate-900/50 hover:border-slate-600 text-slate-200';
                    if (isVerified && inExpected && selected) {
                      cardCls = 'border-emerald-500/70 bg-emerald-500/15 text-emerald-100';
                    } else if (missed) {
                      cardCls = 'border-amber-500/60 bg-amber-500/10 text-amber-100';
                    } else if (wrongPick) {
                      cardCls = 'border-rose-500/70 bg-rose-500/15 text-rose-100';
                    } else if (selected) {
                      cardCls = 'border-fuchsia-500 bg-fuchsia-500/15 text-white';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleToggleMsq(idx)}
                        className={`w-full text-left flex items-start gap-3.5 rounded-xl border px-4 py-3.5 transition-all ${cardCls}`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                            selected ? 'border-fuchsia-400 bg-fuchsia-500 text-white' : 'border-slate-700 text-slate-400'
                          }`}
                        >
                          {selected ? '✓' : String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-sm sm:text-base leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.type === 'NAT' && (
                <div className="max-w-sm space-y-3">
                  <input
                    type="text"
                    value={typeof curAnswer === 'string' ? curAnswer : ''}
                    onChange={(e) => handleNatChange(e.target.value)}
                    placeholder="Enter numerical answer (e.g. -12.5)"
                    className="w-full rounded-xl border border-slate-700 bg-[#070b14] px-4 py-3 text-lg font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    {['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '.'].map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleNatKey(k)}
                        className="rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 py-2.5 text-sm font-mono font-bold text-slate-200 transition-colors"
                      >
                        {k}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleNatKey('BKSP')}
                      className="col-span-2 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 py-2 text-xs font-semibold text-amber-300"
                    >
                      ← Backspace
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNatKey('CLEAR')}
                      className="rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 py-2 text-xs font-semibold text-rose-300"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-6 mt-6 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    onClick={handleCheck}
                    disabled={checkGateAnswer(currentQ, curAnswer) === null}
                    className="bg-violet-600 hover:bg-violet-500 text-white font-semibold"
                  >
                    <Sparkles className="h-4 w-4 mr-1.5" />
                    Check Answer
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleClear}
                    className="border-slate-700 text-slate-300 hover:text-white"
                  >
                    <Eraser className="h-4 w-4 mr-1.5" />
                    Clear
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={safeIdx === 0}
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    className="border-slate-700 text-slate-300"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={safeIdx >= filteredQuestions.length - 1}
                    onClick={() => setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))}
                    className="border-slate-700 text-slate-300"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleJumpNextUnsolved}
                    className="text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 text-xs"
                  >
                    Next Unsolved →
                  </Button>
                </div>
              </div>

              {/* Feedback & Explanation */}
              {isVerified && evalResult !== null && (
                <div
                  className={`mt-5 rounded-xl border p-4 ${
                    evalResult
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-rose-500/40 bg-rose-500/10'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    {evalResult ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-400" />
                    )}
                    <span className={`font-bold text-sm ${evalResult ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {evalResult ? `Correct! (+${currentQ.marks} Marks)` : 'Incorrect'}
                    </span>
                    <span className="text-xs text-slate-300 ml-2">
                      Expected: <strong className="text-white">{formatCorrectAnswer(currentQ)}</strong>
                    </span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed mt-2">
                    <span className="font-semibold text-slate-100">Explanation: </span>
                    {currentQ.explanation}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-[#0d1424] p-10 text-center">
              <p className="text-slate-300 mb-3">No questions match this filter.</p>
              <Button variant="outline" onClick={() => selectFilter('ALL')}>
                Reset Filter
              </Button>
            </div>
          )}
        </div>

        {/* Right Sidebar: Palette + Calculator */}
        <div className="lg:col-span-4 space-y-4">
          {showCalc && (
            <div className="rounded-2xl border border-violet-500/40 bg-[#0d1424] p-4 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                  <Calculator className="h-3.5 w-3.5" /> GATE Virtual Calculator
                </span>
                <button
                  type="button"
                  onClick={() => setShowCalc(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#070b14] p-2.5 mb-3 text-right font-mono">
                <div className="text-xs text-slate-400 truncate min-h-[16px]">{calcExpr || '0'}</div>
                <div className="text-lg font-bold text-emerald-300">{calcOut}</div>
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-xs font-mono">
                {[
                  'sin(', 'cos(', 'tan(', 'log2(', 'C',
                  'ln(', 'log(', '√(', '^', 'DEL',
                  '7', '8', '9', '÷', '(',
                  '4', '5', '6', '×', ')',
                  '1', '2', '3', '-', 'π',
                  '0', '.', '+', '=', ' ',
                ].map((tok, i) =>
                  tok === ' ' ? (
                    <div key={i} />
                  ) : (
                    <button
                      key={tok}
                      type="button"
                      onClick={() => handleCalcButton(tok)}
                      className={`rounded-md py-2 font-semibold transition-colors ${
                        tok === '='
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : tok === 'C' || tok === 'DEL'
                            ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                            : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {tok}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {/* Filter & Palette Card */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0d1424] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-amber-400" />
                Question Palette ({topic.questions.length})
              </h2>
              <span className="text-xs text-emerald-400 font-semibold">
                {Math.round((solvedCount / Math.max(1, topic.questions.length)) * 100)}% Done
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden mb-4">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all"
                style={{ width: `${(solvedCount / Math.max(1, topic.questions.length)) * 100}%` }}
              />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {(
                [
                  { id: 'ALL', label: `All (${topic.questions.length})` },
                  { id: 'MCQ', label: `MCQ (${stats.mcq})` },
                  { id: 'MSQ', label: `MSQ (${stats.msq})` },
                  { id: 'NAT', label: `NAT (${stats.nat})` },
                  { id: 'TODO', label: 'Todo' },
                  { id: 'SOLVED', label: 'Solved' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => selectFilter(f.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                    filterType === f.id
                      ? 'bg-amber-500/20 border-amber-500/60 text-amber-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* 1..100+ Grid */}
            <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredQuestions.map((q, idx) => {
                const isActive = idx === safeIdx;
                const isSolved = solvedIds.has(q.id);
                const isCheckedWrong = Boolean(checkedState[q.id]) && !isSolved;

                let cls = 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-600';
                if (isSolved) cls = 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300';
                else if (isCheckedWrong) cls = 'border-rose-500/60 bg-rose-500/20 text-rose-300';
                if (isActive) cls += ' ring-2 ring-amber-400 text-white font-bold';

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    title={`${q.id} (${q.type}, ${q.marks}M)`}
                    className={`h-8 rounded-md border text-[11px] font-mono transition-all ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/30 border border-emerald-500/60 inline-block" /> Solved
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/30 border border-rose-500/60 inline-block" /> Incorrect
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-900 border border-slate-700 inline-block" /> Pending
              </span>
            </div>
          </div>
        </div>
        </div>
      )}
    </div>
  );
}
