'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  FileText,
  ListChecks,
  RotateCcw,
  Send,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type {
  GateCbtAttemptRecord,
  GateCbtExam,
  GateCbtQuestion,
  GateSectionId,
} from '@/lib/micro-courses/gate-cbt-types';

type AnswerValue = number | number[] | string; // MCQ: index, MSQ: sorted indices, NAT: numeric string

interface QuestionEval {
  question: GateCbtQuestion;
  userAnswer: AnswerValue | undefined;
  isAttempted: boolean;
  isCorrect: boolean;
  marksAwarded: number;
}

interface GateCbtSimulatorProps {
  exam: GateCbtExam;
  onExit: () => void;
  onCompleteAttempt: (record: GateCbtAttemptRecord) => void;
  onRetake?: () => void;
}

function roundTwo(val: number): number {
  return Math.round(val * 100) / 100;
}

function formatHms(totalSec: number): string {
  const s = Math.max(0, totalSec);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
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

export function GateCbtSimulator({ exam, onExit, onCompleteAttempt, onRetake }: GateCbtSimulatorProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [visitedIds, setVisitedIds] = useState<Set<string>>(() =>
    exam.questions[0] ? new Set([exam.questions[0].id]) : new Set()
  );
  const [markedIds, setMarkedIds] = useState<Set<string>>(new Set());

  const totalSeconds = exam.durationMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [showAllPaper, setShowAllPaper] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'ALL' | 'WRONG' | 'CORRECT' | 'SKIP'>('ALL');

  // Scientific calculator state
  const [calcExpr, setCalcExpr] = useState('');
  const [calcMemory, setCalcMemory] = useState(0);

  const currentQ = exam.questions[currentIdx];

  const hasGa = useMemo(() => exam.questions.some((q) => q.section === 'GA'), [exam.questions]);
  const hasCs = useMemo(() => exam.questions.some((q) => q.section === 'CS'), [exam.questions]);

  // Countdown timer
  useEffect(() => {
    if (isSubmitted) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isSubmitted]);

  const jumpToQuestion = (idx: number) => {
    if (idx < 0 || idx >= exam.questions.length) return;
    setCurrentIdx(idx);
    const q = exam.questions[idx];
    setVisitedIds((prev) => {
      const next = new Set(prev);
      next.add(q.id);
      return next;
    });
  };

  const jumpToSection = (sec: GateSectionId) => {
    const idx = exam.questions.findIndex((q) => q.section === sec);
    if (idx !== -1) jumpToQuestion(idx);
  };

  const isQuestionAnswered = (q: GateCbtQuestion, ans: AnswerValue | undefined): boolean => {
    if (ans === undefined) return false;
    if (q.type === 'MCQ') return typeof ans === 'number';
    if (q.type === 'MSQ') return Array.isArray(ans) && ans.length > 0;
    return typeof ans === 'string' && ans.trim() !== '' && ans.trim() !== '-' && ans.trim() !== '.';
  };

  const setMcqAnswer = (qId: string, optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const toggleMsqAnswer = (qId: string, optIdx: number) => {
    setAnswers((prev) => {
      const cur = Array.isArray(prev[qId]) ? (prev[qId] as number[]) : [];
      const next = cur.includes(optIdx)
        ? cur.filter((x) => x !== optIdx)
        : [...cur, optIdx].sort((a, b) => a - b);
      return { ...prev, [qId]: next };
    });
  };

  const setNatAnswer = (qId: string, nextVal: string) => {
    if (nextVal !== '' && !/^-?\d*\.?\d*$/.test(nextVal)) return;
    setAnswers((prev) => ({ ...prev, [qId]: nextVal }));
  };

  const appendNatKey = (qId: string, key: string) => {
    const cur = typeof answers[qId] === 'string' ? (answers[qId] as string) : '';
    if (key === 'CLR') {
      setNatAnswer(qId, '');
    } else if (key === 'BKSP') {
      setNatAnswer(qId, cur.slice(0, -1));
    } else if (key === '-') {
      setNatAnswer(qId, cur.startsWith('-') ? cur.slice(1) : '-' + cur);
    } else if (key === '.') {
      if (!cur.includes('.')) setNatAnswer(qId, (cur === '' || cur === '-' ? `${cur}0` : cur) + '.');
    } else {
      setNatAnswer(qId, cur + key);
    }
  };

  const handleClearResponse = () => {
    if (!currentQ) return;
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentQ.id];
      return copy;
    });
    setMarkedIds((prev) => {
      const next = new Set(prev);
      next.delete(currentQ.id);
      return next;
    });
  };

  const handleMarkAndNext = () => {
    if (!currentQ) return;
    setMarkedIds((prev) => {
      const next = new Set(prev);
      next.add(currentQ.id);
      return next;
    });
    if (currentIdx + 1 < exam.questions.length) {
      jumpToQuestion(currentIdx + 1);
    }
  };

  const handleSaveAndNext = () => {
    if (!currentQ) return;
    // Unmark pure review flag if answered so Save & Next moves cleanly forward like TCS iON
    if (currentIdx + 1 < exam.questions.length) {
      jumpToQuestion(currentIdx + 1);
    }
  };

  const paletteCounts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let markedOnly = 0;
    let answeredAndMarked = 0;

    for (const q of exam.questions) {
      const ans = isQuestionAnswered(q, answers[q.id]);
      const mk = markedIds.has(q.id);
      const vis = visitedIds.has(q.id);

      if (ans && mk) answeredAndMarked++;
      else if (mk) markedOnly++;
      else if (ans) answered++;
      else if (vis) notAnswered++;
      else notVisited++;
    }
    return { answered, notAnswered, notVisited, markedOnly, answeredAndMarked };
  }, [exam.questions, answers, markedIds, visitedIds]);

  const evalSummary = useMemo(() => {
    if (!isSubmitted) return null;
    const items: QuestionEval[] = exam.questions.map((q) => {
      const ua = answers[q.id];
      const attempted = isQuestionAnswered(q, ua);
      if (!attempted) {
        return { question: q, userAnswer: ua, isAttempted: false, isCorrect: false, marksAwarded: 0 };
      }

      let correct = false;
      if (q.type === 'MCQ') {
        correct = ua === q.correctMcqIndex;
      } else if (q.type === 'MSQ') {
        const expected = [...(q.correctMsqIndices || [])].sort((a, b) => a - b);
        const got = Array.isArray(ua) ? [...ua].sort((a, b) => a - b) : [];
        correct = expected.length === got.length && expected.every((v, i) => v === got[i]);
      } else {
        const num = Number(ua);
        const target = q.correctNatValue ?? 0;
        const tol = q.natTolerance ?? 0;
        correct = !Number.isNaN(num) && Math.abs(num - target) <= tol + 1e-9;
      }

      let marksAwarded = 0;
      if (correct) {
        marksAwarded = q.marks;
      } else if (q.type === 'MCQ') {
        marksAwarded = -(q.marks / 3);
      } else {
        marksAwarded = 0; // No negative marking for MSQ & NAT in official GATE
      }

      return { question: q, userAnswer: ua, isAttempted: true, isCorrect: correct, marksAwarded };
    });

    const totalScore = roundTwo(items.reduce((s, r) => s + r.marksAwarded, 0));
    const positiveScore = roundTwo(items.filter((r) => r.marksAwarded > 0).reduce((s, r) => s + r.marksAwarded, 0));
    const negativeLost = roundTwo(Math.abs(items.filter((r) => r.marksAwarded < 0).reduce((s, r) => s + r.marksAwarded, 0)));
    const correctCount = items.filter((r) => r.isCorrect).length;
    const wrongCount = items.filter((r) => r.isAttempted && !r.isCorrect).length;
    const unattemptedCount = items.filter((r) => !r.isAttempted).length;

    const bySubject = new Map<string, { score: number; max: number; correct: number; total: number }>();
    for (const r of items) {
      const sub = r.question.subject;
      const cur = bySubject.get(sub) || { score: 0, max: 0, correct: 0, total: 0 };
      cur.score = roundTwo(cur.score + r.marksAwarded);
      cur.max += r.question.marks;
      if (r.isCorrect) cur.correct++;
      cur.total++;
      bySubject.set(sub, cur);
    }

    return {
      items,
      totalScore,
      positiveScore,
      negativeLost,
      correctCount,
      wrongCount,
      unattemptedCount,
      bySubject: [...bySubject.entries()],
    };
  }, [isSubmitted, exam.questions, answers]);

  const finalizeExam = () => {
    setShowSubmitModal(false);
    setShowCalc(false);
    setShowAllPaper(false);
    setIsSubmitted(true);

    // Compute record synchronously
    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unattemptedCount = 0;

    for (const q of exam.questions) {
      const ua = answers[q.id];
      const att = isQuestionAnswered(q, ua);
      if (!att) {
        unattemptedCount++;
        continue;
      }
      let ok = false;
      if (q.type === 'MCQ') ok = ua === q.correctMcqIndex;
      else if (q.type === 'MSQ') {
        const exp = [...(q.correctMsqIndices || [])].sort((a, b) => a - b);
        const got = Array.isArray(ua) ? [...ua].sort((a, b) => a - b) : [];
        ok = exp.length === got.length && exp.every((v, i) => v === got[i]);
      } else {
        const num = Number(ua);
        ok = !Number.isNaN(num) && Math.abs(num - (q.correctNatValue ?? 0)) <= (q.natTolerance ?? 0) + 1e-9;
      }
      if (ok) {
        correctCount++;
        score += q.marks;
      } else {
        wrongCount++;
        if (q.type === 'MCQ') score -= q.marks / 3;
      }
    }

    onCompleteAttempt({
      examId: exam.id,
      examTitle: exam.title,
      submittedAt: new Date().toISOString(),
      score: roundTwo(score),
      maxScore: exam.totalMarks,
      correctCount,
      wrongCount,
      unattemptedCount,
      timeTakenSec: totalSeconds - secondsLeft,
    });
  };

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (!isSubmitted && secondsLeft === 0) {
      const t = window.setTimeout(() => {
        finalizeExam();
      }, 0);
      return () => window.clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, isSubmitted]);

  const resetExam = () => {
    setAnswers({});
    setMarkedIds(new Set());
    setVisitedIds(exam.questions[0] ? new Set([exam.questions[0].id]) : new Set());
    setCurrentIdx(0);
    setSecondsLeft(totalSeconds);
    setIsSubmitted(false);
    setReviewFilter('ALL');
  };

  // =========================================================================
  // SCORECARD & SOLUTION REVIEW MODE
  // =========================================================================
  if (isSubmitted && evalSummary) {
    const pct = exam.totalMarks > 0 ? Math.max(0, Math.round((evalSummary.totalScore / exam.totalMarks) * 100)) : 0;
    const filteredReview = evalSummary.items.filter((it) => {
      if (reviewFilter === 'CORRECT') return it.isCorrect;
      if (reviewFilter === 'WRONG') return it.isAttempted && !it.isCorrect;
      if (reviewFilter === 'SKIP') return !it.isAttempted;
      return true;
    });

    const formatAnswerText = (q: GateCbtQuestion, ua: AnswerValue | undefined): string => {
      if (!isQuestionAnswered(q, ua)) return 'Unattempted';
      if (q.type === 'MCQ' && typeof ua === 'number' && q.options) {
        return `(${String.fromCharCode(65 + ua)}) ${q.options[ua]}`;
      }
      if (q.type === 'MSQ' && Array.isArray(ua) && q.options) {
        return ua.map((i) => `(${String.fromCharCode(65 + i)}) ${q.options![i]}`).join(', ');
      }
      return String(ua);
    };

    const formatCorrectText = (q: GateCbtQuestion): string => {
      if (q.type === 'MCQ' && q.correctMcqIndex !== undefined && q.options) {
        return `(${String.fromCharCode(65 + q.correctMcqIndex)}) ${q.options[q.correctMcqIndex]}`;
      }
      if (q.type === 'MSQ' && q.correctMsqIndices && q.options) {
        return q.correctMsqIndices.map((i) => `(${String.fromCharCode(65 + i)}) ${q.options![i]}`).join(', ');
      }
      return String(q.correctNatValue ?? '');
    };

    return (
      <div className="dark space-y-6">
        {/* Top Result Summary Card */}
        <Card className="border-[#30363D] bg-gradient-to-br from-[#161B22] via-[#121927] to-[#0D1117] p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300 gap-1">
                  <Trophy className="h-3.5 w-3.5" />
                  GATE CBT Scorecard
                </Badge>
                <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 font-mono">
                  Time Taken: {formatHms(totalSeconds - secondsLeft)}
                </Badge>
              </div>
              <h1 className="text-2xl font-extrabold text-white">{exam.title}</h1>
              <p className="text-sm text-[#8B949E]">
                Official GATE Marking Applied: MCQ (+1/-0.33, +2/-0.67) • MSQ &amp; NAT (0 Negative Marking).
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-emerald-500/30 bg-[#0D1117] px-4 py-3 text-center">
                <div className="font-mono text-2xl font-extrabold text-emerald-400">
                  {evalSummary.totalScore.toFixed(2)}
                </div>
                <div className="text-[11px] text-[#8B949E]">Out of {exam.totalMarks} ({pct}%)</div>
              </div>
              <div className="rounded-xl border border-[#30363D] bg-[#0D1117] px-4 py-3 text-center">
                <div className="font-mono text-2xl font-extrabold text-sky-400">{evalSummary.correctCount}</div>
                <div className="text-[11px] text-[#8B949E]">Correct</div>
              </div>
              <div className="rounded-xl border border-[#30363D] bg-[#0D1117] px-4 py-3 text-center">
                <div className="font-mono text-2xl font-extrabold text-rose-400">{evalSummary.wrongCount}</div>
                <div className="text-[11px] text-[#8B949E]">Wrong (-{evalSummary.negativeLost})</div>
              </div>
              <div className="rounded-xl border border-[#30363D] bg-[#0D1117] px-4 py-3 text-center">
                <div className="font-mono text-2xl font-extrabold text-[#8B949E]">
                  {evalSummary.unattemptedCount}
                </div>
                <div className="text-[11px] text-[#8B949E]">Unattempted</div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#30363D] pt-4">
            <Button
              size="sm"
              variant="outline"
              onClick={onExit}
              className="border-[#30363D] bg-[#0D1117] text-xs text-[#E6EDF3] gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to GATE Hub
            </Button>
            <Button
              size="sm"
              onClick={() => (onRetake ? onRetake() : resetExam())}
              className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold gap-1.5 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake (New Randomized Set)
            </Button>
          </div>
        </Card>

        {/* Subject Breakdown */}
        <Card className="border-[#30363D] bg-[#161B22] p-5 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#C9D1D9]">
            Subject-Wise Performance
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {evalSummary.bySubject.map(([sub, stat]) => {
              const spct = stat.max > 0 ? Math.max(0, Math.round((stat.score / stat.max) * 100)) : 0;
              return (
                <div key={sub} className="rounded-xl border border-[#30363D] bg-[#0D1117] p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{sub}</span>
                    <span className="font-mono text-emerald-400">
                      {stat.score}/{stat.max} ({stat.correct}/{stat.total} Q)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500"
                      style={{ width: `${spct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Detailed Question Review */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">Detailed Answer Key &amp; Explanations</h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'ALL', label: `All (${evalSummary.items.length})` },
                  { id: 'CORRECT', label: `Correct (${evalSummary.correctCount})` },
                  { id: 'WRONG', label: `Wrong (${evalSummary.wrongCount})` },
                  { id: 'SKIP', label: `Skipped (${evalSummary.unattemptedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setReviewFilter(tab.id)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                      : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredReview.map((item) => {
            const qNum = exam.questions.findIndex((x) => x.id === item.question.id) + 1;
            const q = item.question;
            return (
              <Card
                key={q.id}
                className={`border p-5 space-y-3 ${
                  item.isCorrect
                    ? 'border-emerald-500/30 bg-[#101C18]'
                    : item.isAttempted
                    ? 'border-rose-500/30 bg-[#1D1216]'
                    : 'border-[#30363D] bg-[#161B22]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="border-[#30363D] bg-[#0D1117] font-mono text-xs text-white">
                      Q{qNum}
                    </Badge>
                    <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 text-[11px]">
                      {q.subject}
                    </Badge>
                    <Badge className="border-violet-500/30 bg-violet-500/15 text-violet-300 text-[11px]">
                      {q.type} • {q.marks}M
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold">
                    {item.isCorrect ? (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4" />+{item.marksAwarded}
                      </span>
                    ) : item.isAttempted ? (
                      <span className="text-rose-400 flex items-center gap-1">
                        <XCircle className="h-4 w-4" />
                        {roundTwo(item.marksAwarded)}
                      </span>
                    ) : (
                      <span className="text-[#8B949E]">0 (Skipped)</span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-[#E6EDF3] whitespace-pre-wrap leading-relaxed">{q.prompt}</p>
                {q.codeSnippet && (
                  <pre className="rounded-lg border border-[#30363D] bg-[#0D1117] p-3 font-mono text-xs text-sky-200 overflow-x-auto">
                    {q.codeSnippet}
                  </pre>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs font-mono">
                  <div className="rounded-lg border border-[#30363D] bg-[#0D1117] p-2.5">
                    <span className="text-[#8B949E]">Your Answer: </span>
                    <span className={item.isCorrect ? 'text-emerald-400' : item.isAttempted ? 'text-rose-400' : 'text-[#8B949E]'}>
                      {formatAnswerText(q, item.userAnswer)}
                    </span>
                  </div>
                  <div className="rounded-lg border border-emerald-500/30 bg-[#0D1117] p-2.5">
                    <span className="text-[#8B949E]">Correct Answer: </span>
                    <span className="text-emerald-400">{formatCorrectText(q)}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-[#30363D] bg-[#0D1117]/70 p-3 text-xs text-[#C9D1D9] leading-relaxed">
                  <strong className="text-amber-300">Solution: </strong>
                  {q.explanation}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // ACTIVE TCS iON GATE CBT EXAM INTERFACE
  // =========================================================================
  const negText =
    currentQ.type === 'MCQ'
      ? currentQ.marks === 1
        ? '+1 / -0.33'
        : '+2 / -0.67'
      : `+${currentQ.marks} / 0 Negative`;

  return (
    <div className="dark fixed inset-0 z-50 flex flex-col bg-[#0D1117] text-[#E6EDF3] select-none">
      {/* Official CBT Top Exam Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] bg-[#161B22] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="sm"
            variant="ghost"
            onClick={onExit}
            className="h-8 px-2 text-xs text-[#8B949E] hover:text-white gap-1 cursor-pointer"
          >
            <X className="h-4 w-4" />
            Exit CBT
          </Button>
          <div className="h-4 w-px bg-[#30363D]" />
          <span className="text-sm font-bold text-white truncate max-w-[260px] sm:max-w-md">
            {exam.title}
          </span>
          {(hasGa || hasCs) && (
            <div className="flex items-center gap-1 ml-1">
              {hasGa && (
                <button
                  onClick={() => jumpToSection('GA')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    currentQ.section === 'GA'
                      ? 'bg-sky-600 text-white'
                      : 'border border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-white'
                  }`}
                >
                  General Aptitude
                </button>
              )}
              {hasCs && (
                <button
                  onClick={() => jumpToSection('CS')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    currentQ.section === 'CS'
                      ? 'bg-sky-600 text-white'
                      : 'border border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-white'
                  }`}
                >
                  Computer Science &amp; Math
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowCalc((v) => !v)}
            className={`h-8 border-[#30363D] text-xs gap-1.5 cursor-pointer ${
              showCalc ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-[#0D1117] text-[#C9D1D9]'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            Scientific Calc
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowAllPaper((v) => !v)}
            className="h-8 border-[#30363D] bg-[#0D1117] text-xs text-[#C9D1D9] gap-1.5 cursor-pointer hidden sm:inline-flex"
          >
            <FileText className="h-3.5 w-3.5" />
            Question Paper
          </Button>
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-sm font-bold ${
              secondsLeft <= 300
                ? 'border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse'
                : secondsLeft <= 900
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatHms(secondsLeft)}
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Left Question Area + Right TCS iON Palette */}
      <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12">
        {/* Left Question Column */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col min-h-0 border-r border-[#30363D]">
          {/* Question Sub-Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] bg-[#131820] px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-white">
                Question No. {currentIdx + 1} / {exam.questions.length}
              </span>
              <Badge className="border-sky-500/30 bg-sky-500/15 text-sky-300 text-xs">
                {currentQ.subject}
              </Badge>
              <Badge className="border-violet-500/30 bg-violet-500/15 text-violet-300 font-mono text-xs">
                {currentQ.type === 'MCQ'
                  ? 'MCQ (Single Choice)'
                  : currentQ.type === 'MSQ'
                  ? 'MSQ (Multiple Select)'
                  : 'NAT (Numerical Answer)'}
              </Badge>
              {(currentQ as { variantBadge?: string }).variantBadge && (
                <Badge className="border-amber-500/40 bg-amber-500/15 text-amber-300 font-mono text-[10px]">
                  {(currentQ as { variantBadge?: string }).variantBadge}
                </Badge>
              )}
            </div>
            <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300 font-mono text-xs">
              Marks: {negText}
            </Badge>
          </div>

          {/* Scrollable Question & Input Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 select-text">
            <p className="text-base leading-relaxed text-[#E6EDF3] whitespace-pre-wrap">
              {currentQ.prompt}
            </p>

            {currentQ.codeSnippet && (
              <pre className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 font-mono text-sm text-sky-200 overflow-x-auto">
                {currentQ.codeSnippet}
              </pre>
            )}

            {/* Answer Controls */}
            {currentQ.type === 'MCQ' && currentQ.options && (
              <div className="space-y-2.5 max-w-2xl">
                {currentQ.options.map((opt, oi) => {
                  const selected = answers[currentQ.id] === oi;
                  return (
                    <button
                      key={oi}
                      onClick={() => setMcqAnswer(currentQ.id, oi)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer ${
                        selected
                          ? 'border-sky-500 bg-sky-500/15 text-white shadow-sm'
                          : 'border-[#30363D] bg-[#161B22] text-[#C9D1D9] hover:border-[#484F58]'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold ${
                          selected
                            ? 'border-sky-400 bg-sky-500 text-white'
                            : 'border-[#484F58] bg-[#0D1117] text-[#8B949E]'
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'MSQ' && currentQ.options && (
              <div className="space-y-2.5 max-w-2xl">
                <div className="text-xs text-violet-300 font-medium flex items-center gap-1.5">
                  <ListChecks className="h-4 w-4" />
                  Select ALL correct options (exact full set required; 0 negative marks)
                </div>
                {currentQ.options.map((opt, oi) => {
                  const selList = Array.isArray(answers[currentQ.id]) ? (answers[currentQ.id] as number[]) : [];
                  const selected = selList.includes(oi);
                  return (
                    <button
                      key={oi}
                      onClick={() => toggleMsqAnswer(currentQ.id, oi)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer ${
                        selected
                          ? 'border-violet-500 bg-violet-500/15 text-white shadow-sm'
                          : 'border-[#30363D] bg-[#161B22] text-[#C9D1D9] hover:border-[#484F58]'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                          selected
                            ? 'border-violet-400 bg-violet-500 text-white'
                            : 'border-[#484F58] bg-[#0D1117] text-[#8B949E]'
                        }`}
                      >
                        {selected ? '✓' : String.fromCharCode(65 + oi)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'NAT' && (
              <div className="max-w-xs space-y-3 rounded-2xl border border-[#30363D] bg-[#161B22] p-4">
                <div className="text-xs font-semibold text-amber-300">
                  Numerical Answer Entry (GATE Virtual Keypad)
                </div>
                <input
                  type="text"
                  value={typeof answers[currentQ.id] === 'string' ? (answers[currentQ.id] as string) : ''}
                  onChange={(e) => setNatAnswer(currentQ.id, e.target.value)}
                  placeholder="Enter numeric value..."
                  className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 font-mono text-base font-bold text-emerald-300 focus:border-sky-500 focus:outline-none"
                />
                <div className="grid grid-cols-3 gap-2">
                  {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '-'].map((k) => (
                    <button
                      key={k}
                      onClick={() => appendNatKey(currentQ.id, k)}
                      className="rounded-lg border border-[#30363D] bg-[#0D1117] py-2 font-mono text-sm font-bold text-white hover:bg-[#21262D] active:scale-95 cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                  <button
                    onClick={() => appendNatKey(currentQ.id, 'BKSP')}
                    className="col-span-2 rounded-lg border border-[#30363D] bg-[#0D1117] py-2 text-xs font-semibold text-amber-300 hover:bg-[#21262D] cursor-pointer"
                  >
                    Backspace
                  </button>
                  <button
                    onClick={() => appendNatKey(currentQ.id, 'CLR')}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Official TCS iON Button Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#30363D] bg-[#161B22] px-5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleMarkAndNext}
                className="border-purple-500/40 bg-purple-500/15 text-purple-200 hover:bg-purple-500/25 text-xs gap-1.5 cursor-pointer"
              >
                <Bookmark className="h-3.5 w-3.5" />
                Mark for Review &amp; Next
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleClearResponse}
                className="border-[#30363D] bg-[#0D1117] text-[#C9D1D9] hover:text-white text-xs gap-1.5 cursor-pointer"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear Response
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={currentIdx === 0}
                onClick={() => jumpToQuestion(currentIdx - 1)}
                className="border-[#30363D] bg-[#0D1117] text-xs text-[#E6EDF3] gap-1 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <Button
                size="sm"
                onClick={handleSaveAndNext}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold gap-1 cursor-pointer"
              >
                Save &amp; Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right TCS iON Question Palette Panel */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col min-h-0 bg-[#131820]">
          {/* 5-State Official Legend */}
          <div className="border-b border-[#30363D] p-4 grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-600 font-mono font-bold text-white">
                {paletteCounts.answered}
              </span>
              <span className="text-[#C9D1D9]">Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-600 font-mono font-bold text-white">
                {paletteCounts.notAnswered}
              </span>
              <span className="text-[#C9D1D9]">Not Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#484F58] bg-[#21262D] font-mono font-bold text-[#8B949E]">
                {paletteCounts.notVisited}
              </span>
              <span className="text-[#C9D1D9]">Not Visited</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 font-mono font-bold text-white">
                {paletteCounts.markedOnly}
              </span>
              <span className="text-[#C9D1D9]">Marked Review</span>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 font-mono font-bold text-white">
                {paletteCounts.answeredAndMarked}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-[#131820] bg-emerald-400" />
              </span>
              <span className="text-[#C9D1D9]">Answered &amp; Marked (Evaluated)</span>
            </div>
          </div>

          {/* Question Grid Palette */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#8B949E]">
              Question Palette ({currentQ.section === 'GA' ? 'General Aptitude' : 'Core CS & Math'})
            </div>
            <div className="grid grid-cols-5 gap-2">
              {exam.questions.map((q, idx) => {
                const ans = isQuestionAnswered(q, answers[q.id]);
                const mk = markedIds.has(q.id);
                const vis = visitedIds.has(q.id);
                const isCur = idx === currentIdx;

                let cls = 'border border-[#484F58] bg-[#21262D] text-[#C9D1D9] rounded-md';
                if (ans && mk) cls = 'bg-purple-600 text-white rounded-full relative';
                else if (mk) cls = 'bg-purple-600 text-white rounded-full';
                else if (ans) cls = 'bg-emerald-600 text-white rounded-md';
                else if (vis) cls = 'bg-rose-600 text-white rounded-md';

                return (
                  <button
                    key={q.id}
                    onClick={() => jumpToQuestion(idx)}
                    className={`h-9 font-mono text-xs font-bold transition-transform hover:scale-105 cursor-pointer ${cls} ${
                      isCur ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#131820]' : ''
                    }`}
                  >
                    {idx + 1}
                    {ans && mk && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-[#131820] bg-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Exam Action */}
          <div className="border-t border-[#30363D] p-4">
            <Button
              onClick={() => setShowSubmitModal(true)}
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold gap-2 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Submit Exam
            </Button>
          </div>
        </div>
      </div>

      {/* Virtual GATE Scientific Calculator Floating Modal */}
      {showCalc && (
        <div className="fixed bottom-16 right-6 z-50 w-80 rounded-2xl border border-amber-500/40 bg-[#161B22] p-4 shadow-2xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Calculator className="h-4 w-4" />
              GATE Virtual Scientific Calculator
            </span>
            <button onClick={() => setShowCalc(false)} className="text-[#8B949E] hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            value={calcExpr}
            onChange={(e) => setCalcExpr(e.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 text-right font-mono text-sm font-bold text-white"
          />
          <div className="grid grid-cols-5 gap-1.5 font-mono text-xs">
            {[
              'sin(', 'cos(', 'tan(', 'log(', 'ln(',
              'log2(', '√(', '(', ')', '^',
              '7', '8', '9', '÷', 'MC',
              '4', '5', '6', '×', 'MR',
              '1', '2', '3', '-', 'M+',
              '0', '.', 'π', '+', 'C',
            ].map((btn) => (
              <button
                key={btn}
                onClick={() => {
                  if (btn === 'C') setCalcExpr('');
                  else if (btn === 'MC') setCalcMemory(0);
                  else if (btn === 'MR') setCalcExpr((p) => p + String(calcMemory));
                  else if (btn === 'M+') {
                    const v = Number(evaluateSciExpr(calcExpr));
                    if (!Number.isNaN(v)) setCalcMemory((m) => m + v);
                  } else setCalcExpr((p) => p + btn);
                }}
                className="rounded-md border border-[#30363D] bg-[#0D1117] py-1.5 font-semibold text-[#E6EDF3] hover:bg-[#21262D] cursor-pointer"
              >
                {btn}
              </button>
            ))}
            <button
              onClick={() => setCalcExpr((p) => p.slice(0, -1))}
              className="col-span-2 rounded-md border border-[#30363D] bg-[#21262D] py-1.5 font-semibold text-amber-300 cursor-pointer"
            >
              BKSP
            </button>
            <button
              onClick={() => setCalcExpr(evaluateSciExpr(calcExpr))}
              className="col-span-3 rounded-md bg-emerald-600 py-1.5 font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              = Evaluate
            </button>
          </div>
        </div>
      )}

      {/* Question Paper Overview Modal */}
      {showAllPaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-[#30363D] bg-[#161B22]">
            <div className="flex items-center justify-between border-b border-[#30363D] px-5 py-3">
              <span className="font-bold text-white text-sm">Full Question Paper View ({exam.questions.length} Questions)</span>
              <button onClick={() => setShowAllPaper(false)} className="text-[#8B949E] hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {exam.questions.map((q, idx) => (
                <div key={q.id} className="rounded-xl border border-[#30363D] bg-[#0D1117] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-sky-400">
                      Q{idx + 1} · {q.subject} · {q.type} ({q.marks}M)
                    </span>
                    <button
                      onClick={() => {
                        setShowAllPaper(false);
                        jumpToQuestion(idx);
                      }}
                      className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
                    >
                      Jump to Q{idx + 1}
                    </button>
                  </div>
                  <p className="text-sm text-[#E6EDF3] whitespace-pre-wrap">{q.prompt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Final Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <Card className="w-full max-w-md border-[#30363D] bg-[#161B22] p-6 space-y-4">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-base">
              <AlertTriangle className="h-5 w-5" />
              Submit GATE CBT Exam?
            </div>
            <p className="text-xs text-[#8B949E]">
              Time Remaining: <strong className="text-white font-mono">{formatHms(secondsLeft)}</strong>. Once submitted, answers are locked and graded using official GATE negative marking.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-300">
                Answered: {paletteCounts.answered}
              </div>
              <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-2.5 text-purple-200">
                Ans + Marked: {paletteCounts.answeredAndMarked}
              </div>
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-300">
                Not Answered: {paletteCounts.notAnswered}
              </div>
              <div className="rounded-lg border border-[#30363D] bg-[#0D1117] p-2.5 text-[#8B949E]">
                Not Visited: {paletteCounts.notVisited}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowSubmitModal(false)}
                className="border-[#30363D] bg-[#0D1117] text-xs cursor-pointer"
              >
                Return to Test
              </Button>
              <Button
                size="sm"
                onClick={finalizeExam}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Submit &amp; Grade
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
