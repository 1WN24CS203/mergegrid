'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import type { GateQuestionType } from '@/lib/micro-courses/gate-cbt-types';
import type { VerificationCheckResult } from '@/app/api/courses/verify/route';
import type { CourseGovernanceRole, StoredMicroCourseSubmission } from '@/lib/course-governance-types';

interface DraftQuestion {
  type: GateQuestionType;
  marks: 1 | 2;
  prompt: string;
  options: [string, string, string, string];
  correctMcqIndex: number;
  correctMsqIndices: number[];
  correctNatValue: string;
  explanation: string;
}

interface DraftTopic {
  title: string;
  description: string;
  youtubeUrl: string;
  tagsText: string;
  questions: DraftQuestion[];
  showJsonImport: boolean;
  jsonDraft: string;
}

interface AddVerifiedCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingTitles: string[];
  myRole: CourseGovernanceRole;
  onSubmissionComplete: (submission: StoredMicroCourseSubmission) => void;
}

function createEmptyQuestion(): DraftQuestion {
  return {
    type: 'MCQ',
    marks: 1,
    prompt: '',
    options: ['', '', '', ''],
    correctMcqIndex: 0,
    correctMsqIndices: [0],
    correctNatValue: '',
    explanation: '',
  };
}

function createEmptyTopic(order: number): DraftTopic {
  return {
    title: order === 1 ? '' : `Topic ${order}`,
    description: '',
    youtubeUrl: '',
    tagsText: 'Concept, GATE PYQ',
    questions: [createEmptyQuestion()],
    showJsonImport: false,
    jsonDraft: '',
  };
}

export function AddVerifiedCourseModal({
  isOpen,
  onClose,
  existingTitles,
  myRole,
  onSubmissionComplete,
}: AddVerifiedCourseModalProps) {
  const { toast } = useToast();
  const [programType, setProgramType] = useState<'gate' | 'dsa'>('gate');
  const [title, setTitle] = useState('');
  const [subjectLabel, setSubjectLabel] = useState('');
  const [description, setDescription] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [topics, setTopics] = useState<DraftTopic[]>([createEmptyTopic(1)]);

  const [isVerifying, setIsVerifying] = useState(false);
  const [checks, setChecks] = useState<VerificationCheckResult[] | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const isReviewer =
    myRole === 'founder' || myRole === 'annual_head' || myRole === 'curriculum_head';

  if (!isOpen) return null;

  const updateTopic = (tIdx: number, updater: (prev: DraftTopic) => DraftTopic) => {
    setTopics((prev) => prev.map((t, i) => (i === tIdx ? updater(t) : t)));
    setChecks(null);
    setVerifyError(null);
  };

  const updateQuestion = (
    tIdx: number,
    qIdx: number,
    updater: (prev: DraftQuestion) => DraftQuestion
  ) => {
    updateTopic(tIdx, (t) => ({
      ...t,
      questions: t.questions.map((q, j) => (j === qIdx ? updater(q) : q)),
    }));
  };

  const handleBulkJsonImport = (tIdx: number) => {
    const raw = topics[tIdx].jsonDraft.trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Array<{
        type?: GateQuestionType;
        marks?: 1 | 2;
        prompt?: string;
        options?: string[];
        correctMcqIndex?: number;
        correctMsqIndices?: number[];
        correctNatValue?: number;
        explanation?: string;
      }>;
      if (!Array.isArray(parsed) || parsed.length === 0) {
        toast({ type: 'error', title: 'Invalid JSON', message: 'Provide a non-empty JSON array of questions.' });
        return;
      }
      const imported: DraftQuestion[] = parsed.map((item) => ({
        type: item.type === 'MSQ' || item.type === 'NAT' ? item.type : 'MCQ',
        marks: item.marks === 2 ? 2 : 1,
        prompt: String(item.prompt ?? ''),
        options: [
          String(item.options?.[0] ?? ''),
          String(item.options?.[1] ?? ''),
          String(item.options?.[2] ?? ''),
          String(item.options?.[3] ?? ''),
        ],
        correctMcqIndex: typeof item.correctMcqIndex === 'number' ? item.correctMcqIndex : 0,
        correctMsqIndices: Array.isArray(item.correctMsqIndices) ? item.correctMsqIndices : [0],
        correctNatValue: item.correctNatValue !== undefined ? String(item.correctNatValue) : '',
        explanation: String(item.explanation ?? ''),
      }));
      updateTopic(tIdx, (t) => ({
        ...t,
        questions: [...t.questions.filter((q) => q.prompt.trim().length > 0), ...imported],
        showJsonImport: false,
        jsonDraft: '',
      }));
      toast({
        type: 'success',
        title: `Imported ${imported.length} question(s)`,
        message: 'Questions queued for server-side verification.',
      });
    } catch {
      toast({ type: 'error', title: 'JSON Parse Error', message: 'Check your JSON syntax and try again.' });
    }
  };

  const handleVerifyAndAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setChecks(null);
    setVerifyError(null);

    try {
      const payload = {
        programType,
        title: title.trim(),
        subjectLabel: subjectLabel.trim(),
        description: description.trim(),
        sourceUrl: sourceUrl.trim(),
        existingCustomTitles: existingTitles,
        topics: topics.map((t) => ({
          title: t.title.trim(),
          description: t.description.trim(),
          youtubeUrl: t.youtubeUrl.trim(),
          syllabusTags: t.tagsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          questions: t.questions.map((q) => ({
            type: q.type,
            marks: q.marks,
            prompt: q.prompt.trim(),
            ...(q.type !== 'NAT' ? { options: q.options.map((o) => o.trim()) } : {}),
            ...(q.type === 'MCQ' ? { correctMcqIndex: q.correctMcqIndex } : {}),
            ...(q.type === 'MSQ' ? { correctMsqIndices: q.correctMsqIndices } : {}),
            ...(q.type === 'NAT' && q.correctNatValue.trim() !== ''
              ? { correctNatValue: Number(q.correctNatValue.trim()) }
              : {}),
            explanation: q.explanation.trim(),
          })),
        })),
      };

      const res = await fetch('/api/courses/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        verified: boolean;
        status?: 'approved' | 'pending_approval';
        checks?: VerificationCheckResult[];
        submission?: StoredMicroCourseSubmission;
        error?: string;
      };

      if (data.checks) setChecks(data.checks);

      if (!res.ok || !data.verified || !data.submission) {
        setVerifyError(data.error || 'Course verification failed. Fix highlighted checks and retry.');
        toast({
          type: 'error',
          title: 'Verification Rejected',
          message: data.error || 'One or more legitimacy checks did not pass.',
        });
        return;
      }

      onSubmissionComplete(data.submission);
      toast({
        type: 'success',
        title:
          data.submission.status === 'approved'
            ? 'Verified & Published!'
            : 'Verified & Queued for Head Approval',
        message:
          data.submission.status === 'approved'
            ? `${data.submission.title} passed all verification checks and is now live.`
            : `${data.submission.title} passed all verification checks and is awaiting approval by the Course Head.`,
      });
      onClose();
    } catch {
      setVerifyError('Network error while contacting the verification service.');
      toast({
        type: 'error',
        title: 'Verification Unavailable',
        message: 'Could not reach /api/courses/submissions.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="dark w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-[#30363D] bg-[#0D1117] text-[#E6EDF3] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#30363D] bg-[#161B22] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Submit Whole Verified Micro-Course</h2>
              <p className="text-xs text-[#8B949E]">
                {isReviewer
                  ? 'As Course Leadership, verified courses publish immediately after passing URL, YouTube oEmbed & question checks.'
                  : 'Verified courses pass live URL, YouTube oEmbed & question checks, then go to Leadership for final approval.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8B949E] hover:bg-[#21262D] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleVerifyAndAdd} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Course Core Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#C9D1D9] mr-1">Micro-Course Track:</span>
              {(['gate', 'dsa'] as const).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => setProgramType(pt)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                    programType === pt
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                      : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-white'
                  }`}
                >
                  {pt === 'gate' ? 'GATE CSE Objective Track' : 'DSA / CS Core Track'}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#C9D1D9]">Course Title *</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. GATE DA: Machine Learning & Statistics"
                className="bg-[#161B22] border-[#30363D] text-sm text-white"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#C9D1D9]">Subject Badge *</label>
              <Input
                value={subjectLabel}
                onChange={(e) => setSubjectLabel(e.target.value)}
                placeholder="e.g. Machine Learning"
                className="bg-[#161B22] border-[#30363D] text-sm text-white"
                required
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-[#C9D1D9] flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-sky-400" />
                Official Syllabus / Authority Reference URL (HTTPS) *
              </label>
              <Input
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://nptel.ac.in/courses/... or https://gate2027.iitk.ac.in/..."
                className="bg-[#161B22] border-[#30363D] text-sm text-white"
                required
              />
              <p className="text-[11px] text-[#8B949E]">
                Verified live via DNS + HTTPS reachability. Academic domains (.edu, .ac.in, NPTEL, IIT, MIT OCW) receive an Academic Authority badge.
              </p>
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-[#C9D1D9]">Course Description *</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Summarize the syllabus scope, exam relevance, and topics covered (min 20 chars)..."
                className="w-full rounded-md border border-[#30363D] bg-[#161B22] px-3 py-2 text-sm text-white placeholder:text-[#6E7681] focus:outline-none focus:border-sky-500"
                required
              />
            </div>
          </div>

          {/* Topics Builder */}
          <div className="space-y-4 border-t border-[#30363D] pt-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Course Topics ({topics.length})</h3>
                <p className="text-xs text-[#8B949E]">
                  Each topic requires a public, embeddable YouTube video/playlist link and at least 1 valid MCQ/MSQ/NAT question.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setTopics((prev) => [...prev, createEmptyTopic(prev.length + 1)])}
                className="border-[#30363D] bg-[#161B22] text-xs text-sky-300 hover:bg-[#21262D] gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Topic
              </Button>
            </div>

            {topics.map((topic, tIdx) => (
              <div key={tIdx} className="rounded-xl border border-[#30363D] bg-[#161B22]/70 p-4 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge className="border-rose-500/30 bg-rose-500/15 text-rose-300 font-mono text-[11px]">
                    TOPIC {String(tIdx + 1).padStart(2, '0')}
                  </Badge>
                  {topics.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setTopics((prev) => prev.filter((_, i) => i !== tIdx))}
                      className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Topic
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#C9D1D9]">Topic Title *</label>
                    <Input
                      value={topic.title}
                      onChange={(e) => updateTopic(tIdx, (t) => ({ ...t, title: e.target.value }))}
                      placeholder="e.g. Gradient Descent & Linear Regression"
                      className="h-9 bg-[#0D1117] border-[#30363D] text-xs text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#C9D1D9]">Syllabus Tags (comma-separated)</label>
                    <Input
                      value={topic.tagsText}
                      onChange={(e) => updateTopic(tIdx, (t) => ({ ...t, tagsText: e.target.value }))}
                      placeholder="Linear Regression, Optimization, Loss"
                      className="h-9 bg-[#0D1117] border-[#30363D] text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[11px] font-medium text-[#C9D1D9]">YouTube Video or Playlist Link (Embeddable) *</label>
                    <Input
                      value={topic.youtubeUrl}
                      onChange={(e) => updateTopic(tIdx, (t) => ({ ...t, youtubeUrl: e.target.value }))}
                      placeholder="https://www.youtube.com/watch?v=... or https://www.youtube.com/playlist?list=..."
                      className="h-9 bg-[#0D1117] border-[#30363D] text-xs text-white"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[11px] font-medium text-[#C9D1D9]">Topic Description *</label>
                    <Input
                      value={topic.description}
                      onChange={(e) => updateTopic(tIdx, (t) => ({ ...t, description: e.target.value }))}
                      placeholder="Brief overview of what this topic tests..."
                      className="h-9 bg-[#0D1117] border-[#30363D] text-xs text-white"
                      required
                    />
                  </div>
                </div>

                {/* Questions for Topic */}
                <div className="space-y-3 border-t border-[#30363D] pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      Objective Questions ({topic.questions.length})
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateTopic(tIdx, (t) => ({ ...t, showJsonImport: !t.showJsonImport }))
                        }
                        className="h-7 border-[#30363D] bg-[#0D1117] text-[11px] text-amber-300 hover:bg-[#21262D] gap-1 cursor-pointer"
                      >
                        <Upload className="h-3 w-3" />
                        Bulk Import JSON
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateTopic(tIdx, (t) => ({
                            ...t,
                            questions: [...t.questions, createEmptyQuestion()],
                          }))
                        }
                        className="h-7 border-[#30363D] bg-[#0D1117] text-[11px] text-emerald-300 hover:bg-[#21262D] gap-1 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        Add Question
                      </Button>
                    </div>
                  </div>

                  {topic.showJsonImport && (
                    <div className="rounded-lg border border-amber-500/30 bg-[#0D1117] p-3 space-y-2">
                      <p className="text-[11px] text-amber-200">
                        Paste a JSON array of questions: <code className="text-white">{`[{"type":"MCQ","marks":1,"prompt":"...","options":["A","B","C","D"],"correctMcqIndex":0,"explanation":"..."}]`}</code>
                      </p>
                      <textarea
                        value={topic.jsonDraft}
                        onChange={(e) => updateTopic(tIdx, (t) => ({ ...t, jsonDraft: e.target.value }))}
                        rows={4}
                        className="w-full rounded border border-[#30363D] bg-[#161B22] p-2 font-mono text-xs text-white"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleBulkJsonImport(tIdx)}
                        className="h-7 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer"
                      >
                        Import Questions
                      </Button>
                    </div>
                  )}

                  {topic.questions.map((q, qIdx) => (
                    <div key={qIdx} className="rounded-lg border border-[#30363D] bg-[#0D1117] p-3 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-sky-300">Q{qIdx + 1}</span>
                          <select
                            value={q.type}
                            onChange={(e) =>
                              updateQuestion(tIdx, qIdx, (prev) => ({
                                ...prev,
                                type: e.target.value as GateQuestionType,
                              }))
                            }
                            className="h-7 rounded border border-[#30363D] bg-[#161B22] px-2 text-xs text-white"
                          >
                            <option value="MCQ">MCQ</option>
                            <option value="MSQ">MSQ</option>
                            <option value="NAT">NAT</option>
                          </select>
                          <select
                            value={q.marks}
                            onChange={(e) =>
                              updateQuestion(tIdx, qIdx, (prev) => ({
                                ...prev,
                                marks: Number(e.target.value) === 2 ? 2 : 1,
                              }))
                            }
                            className="h-7 rounded border border-[#30363D] bg-[#161B22] px-2 text-xs text-white"
                          >
                            <option value={1}>1 Mark</option>
                            <option value={2}>2 Marks</option>
                          </select>
                        </div>
                        {topic.questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateTopic(tIdx, (t) => ({
                                ...t,
                                questions: t.questions.filter((_, idx) => idx !== qIdx),
                              }))
                            }
                            className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <Input
                        value={q.prompt}
                        onChange={(e) =>
                          updateQuestion(tIdx, qIdx, (prev) => ({ ...prev, prompt: e.target.value }))
                        }
                        placeholder="Question prompt (min 10 chars)..."
                        className="h-8 bg-[#161B22] border-[#30363D] text-xs text-white"
                        required
                      />

                      {q.type === 'NAT' ? (
                        <Input
                          type="number"
                          step="any"
                          value={q.correctNatValue}
                          onChange={(e) =>
                            updateQuestion(tIdx, qIdx, (prev) => ({
                              ...prev,
                              correctNatValue: e.target.value,
                            }))
                          }
                          placeholder="Exact numeric answer (e.g. 42)"
                          className="h-8 bg-[#161B22] border-[#30363D] text-xs text-emerald-300 font-mono"
                          required
                        />
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const isSelected =
                              q.type === 'MCQ'
                                ? q.correctMcqIndex === oIdx
                                : q.correctMsqIndices.includes(oIdx);
                            return (
                              <div key={oIdx} className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuestion(tIdx, qIdx, (prev) => {
                                      if (prev.type === 'MCQ') {
                                        return { ...prev, correctMcqIndex: oIdx };
                                      }
                                      const exists = prev.correctMsqIndices.includes(oIdx);
                                      const next = exists
                                        ? prev.correctMsqIndices.filter((x) => x !== oIdx)
                                        : [...prev.correctMsqIndices, oIdx];
                                      return { ...prev, correctMsqIndices: next };
                                    })
                                  }
                                  className={`h-8 w-8 shrink-0 rounded border text-xs font-bold cursor-pointer ${
                                    isSelected
                                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                                      : 'border-[#30363D] bg-[#161B22] text-[#8B949E]'
                                  }`}
                                  title="Mark as correct option"
                                >
                                  {String.fromCharCode(65 + oIdx)}
                                </button>
                                <Input
                                  value={opt}
                                  onChange={(e) =>
                                    updateQuestion(tIdx, qIdx, (prev) => {
                                      const nextOpts = [...prev.options] as [string, string, string, string];
                                      nextOpts[oIdx] = e.target.value;
                                      return { ...prev, options: nextOpts };
                                    })
                                  }
                                  placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                                  className="h-8 bg-[#161B22] border-[#30363D] text-xs text-white"
                                  required
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <Input
                        value={q.explanation}
                        onChange={(e) =>
                          updateQuestion(tIdx, qIdx, (prev) => ({
                            ...prev,
                            explanation: e.target.value,
                          }))
                        }
                        placeholder="Step-by-step explanation (min 8 chars)..."
                        className="h-8 bg-[#161B22] border-[#30363D] text-xs text-white"
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Live Server Verification Results */}
          {(checks || verifyError) && (
            <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                {verifyError ? (
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                )}
                Server Verification Report
              </div>
              {checks?.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                    c.passed
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {c.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-semibold">{c.label}</div>
                    <div className="text-[11px] opacity-90">{c.detail}</div>
                  </div>
                </div>
              ))}
              {verifyError && !checks && (
                <p className="text-xs text-rose-300">{verifyError}</p>
              )}
            </div>
          )}

          {/* Footer Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#30363D] pt-4">
            <span className="text-[11px] text-[#8B949E]">
              Unverified, broken, or non-embeddable links are automatically rejected.
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="border-[#30363D] bg-[#161B22] text-xs text-[#C9D1D9] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isVerifying}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold gap-1.5 cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Verifying URL, YouTube &amp; Questions...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {isReviewer
                      ? 'Verify & Publish Course'
                      : 'Verify & Submit for Approval'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
