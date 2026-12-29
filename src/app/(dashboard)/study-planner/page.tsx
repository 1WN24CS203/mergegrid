'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  ExternalLink,
  Plus,
  RotateCcw,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import {
  AcademicProfileConfig,
  BMSCE_SEM5_CSE_PRESET,
  BMSCE_SEM5_SPRINT_PRESET,
  computeCumulativeCgpa,
  computeRequiredCurrentSgpa,
  computeSemesterStats,
  getGradeForMarks,
  optimizeSeeForTargetSgpa,
  PastSemesterRecord,
  PlannerCourse,
  SprintTaskSession,
} from '@/lib/study-planner-data';

const DEFAULT_CONFIG: AcademicProfileConfig = {
  college: '',
  department: 'CSE',
  startYear: 2024,
  endYear: 2028,
  currentSem: 5,
  targetCgpa: 9.0,
};

interface SavedPlannerPayload {
  config: AcademicProfileConfig;
  pastSemesters: PastSemesterRecord[];
  courses: PlannerCourse[];
  sessions: SprintTaskSession[];
}

export default function StudyPlannerPage() {
  const { toast } = useToast();
  const [storageKey, setStorageKey] = useState('mergegrid_study_planner_guest');
  const [hydrated, setHydrated] = useState(false);

  const [config, setConfig] = useState<AcademicProfileConfig>(DEFAULT_CONFIG);
  const [pastSemesters, setPastSemesters] = useState<PastSemesterRecord[]>([]);
  const [courses, setCourses] = useState<PlannerCourse[]>(BMSCE_SEM5_CSE_PRESET);
  const [sessions, setSessions] = useState<SprintTaskSession[]>(BMSCE_SEM5_SPRINT_PRESET);

  const [activeTab, setActiveTab] = useState<'gpa' | 'history' | 'timetable' | 'materials'>('gpa');

  // Add new course form
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({ code: '', name: '', credits: '3', ciePattern: 'CIE (50) + SEE (50)' });

  // Add past semester form
  const [newPastSem, setNewPastSem] = useState({ semester: '1', sgpa: '8.00', credits: '20' });

  // Add timetable session form
  const [newSession, setNewSession] = useState({ dayLabel: 'Day 1', time: '6:00 PM – 7:30 PM', subjectCode: '', focus: '' });

  // Compact Focus Timer (25:00)
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      let key = 'mergegrid_study_planner_guest';
      let profileCollege = '';
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.id) {
          key = `mergegrid_study_planner_${user.id}`;
          const { data: prof } = await supabase
            .from('profiles')
            .select('college')
            .eq('id', user.id)
            .maybeSingle();
          if (prof?.college) profileCollege = prof.college;
        }
      } catch {
        // Offline guest fallback
      }
      if (!active) return;
      setStorageKey(key);

      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SavedPlannerPayload>;
          if (parsed.config) {
            setConfig({
              ...DEFAULT_CONFIG,
              ...parsed.config,
              college: parsed.config.college || profileCollege,
            });
          } else if (profileCollege) {
            setConfig((prev) => ({ ...prev, college: profileCollege }));
          }
          if (Array.isArray(parsed.pastSemesters)) setPastSemesters(parsed.pastSemesters);
          if (Array.isArray(parsed.courses) && parsed.courses.length > 0) setCourses(parsed.courses);
          if (Array.isArray(parsed.sessions)) setSessions(parsed.sessions);
        } else if (profileCollege) {
          setConfig((prev) => ({ ...prev, college: profileCollege }));
        }
      } catch {
        // Ignore malformed cache
      }
      setHydrated(true);
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  // Auto-save state whenever anything changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: SavedPlannerPayload = { config, pastSemesters, courses, sessions };
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, storageKey, config, pastSemesters, courses, sessions]);

  // Focus timer tick
  useEffect(() => {
    if (!pomoRunning) return;
    const id = setInterval(() => {
      setPomoSeconds((s) => {
        if (s <= 1) {
          setPomoRunning(false);
          toast({ type: 'success', title: 'Focus session complete' });
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pomoRunning, toast]);

  const totalSemesters = Math.max(2, (config.endYear - config.startYear) * 2 || 8);
  const semStats = useMemo(() => computeSemesterStats(courses), [courses]);
  const cgpaStats = useMemo(
    () => computeCumulativeCgpa(pastSemesters, semStats.sgpa, semStats.totalCredits),
    [pastSemesters, semStats.sgpa, semStats.totalCredits]
  );

  const requiredSgpa = useMemo(
    () =>
      computeRequiredCurrentSgpa(
        config.targetCgpa,
        cgpaStats.prevWeightedPoints,
        cgpaStats.prevCredits,
        semStats.totalCredits
      ),
    [config.targetCgpa, cgpaStats.prevWeightedPoints, cgpaStats.prevCredits, semStats.totalCredits]
  );

  const highestLeverageCourses = useMemo(
    () => [...courses].sort((a, b) => b.credits - a.credits || a.cie + a.see - (b.cie + b.see)).slice(0, 3),
    [courses]
  );

  const handleOptimizeForTarget = () => {
    const targetForCurrentSem =
      requiredSgpa !== null ? Math.min(10, Math.max(semStats.sgpa, requiredSgpa)) : config.targetCgpa;
    const optimized = optimizeSeeForTargetSgpa(courses, targetForCurrentSem);
    setCourses(optimized);
    const nextStats = computeSemesterStats(optimized);
    toast({
      type: 'success',
      title: `Simulated Sem ${config.currentSem} SGPA: ${nextStats.sgpa.toFixed(2)}`,
      message:
        requiredSgpa !== null && nextStats.sgpa < requiredSgpa
          ? `Max achievable this semester is ${nextStats.sgpa.toFixed(2)}; remaining gap carries to later semesters.`
          : 'SEE targets adjusted on high-credit courses.',
    });
  };

  const handleCompleteSemester = () => {
    if (courses.length === 0 || semStats.totalCredits <= 0) {
      toast({ type: 'error', title: 'Add at least one course before completing the semester' });
      return;
    }

    const record: PastSemesterRecord = {
      semester: config.currentSem,
      sgpa: Number(semStats.sgpa.toFixed(2)),
      credits: semStats.totalCredits,
      completedAt: new Date().toISOString().slice(0, 10),
    };

    setPastSemesters((prev) =>
      [...prev.filter((p) => p.semester !== config.currentSem), record].sort(
        (a, b) => a.semester - b.semester
      )
    );

    const nextSem = Math.min(totalSemesters, config.currentSem + 1);
    setConfig((prev) => ({ ...prev, currentSem: nextSem }));
    setCourses((prev) => prev.map((c) => ({ ...c, cie: 0, see: 40 })));

    toast({
      type: 'success',
      title: `Semester ${record.semester} archived (${record.sgpa.toFixed(2)} SGPA)`,
      message:
        nextSem > record.semester
          ? `Advanced to Semester ${nextSem}. Update your course list for the new semester.`
          : 'Final semester recorded in your academic ledger.',
    });
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourse.code.trim() || !newCourse.name.trim()) return;
    const credits = Math.min(10, Math.max(1, Number(newCourse.credits) || 3));
    const item: PlannerCourse = {
      id: `${newCourse.code.trim().toUpperCase()}-${Date.now()}`,
      code: newCourse.code.trim().toUpperCase(),
      name: newCourse.name.trim(),
      credits,
      ltp: `${credits}-0-0`,
      ciePattern: newCourse.ciePattern.trim() || 'CIE (50) + SEE (50)',
      cie: 0,
      see: 40,
      desc: 'Custom semester course.',
      resources: [],
    };
    setCourses((prev) => [...prev, item]);
    setNewCourse({ code: '', name: '', credits: '3', ciePattern: 'CIE (50) + SEE (50)' });
    setShowAddCourse(false);
  };

  const handleAddPastSemester = (e: React.FormEvent) => {
    e.preventDefault();
    const semNum = Math.min(totalSemesters, Math.max(1, Math.round(Number(newPastSem.semester) || 1)));
    const sgpa = Math.min(10, Math.max(0, Number(newPastSem.sgpa) || 0));
    const credits = Math.min(40, Math.max(1, Math.round(Number(newPastSem.credits) || 20)));
    setPastSemesters((prev) =>
      [...prev.filter((p) => p.semester !== semNum), { semester: semNum, sgpa, credits }].sort(
        (a, b) => a.semester - b.semester
      )
    );
    toast({ type: 'success', title: `Saved Semester ${semNum} (${sgpa.toFixed(2)} SGPA)` });
  };

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSession.focus.trim()) return;
    setSessions((prev) => [
      ...prev,
      {
        id: `sess-${Date.now()}`,
        dayLabel: newSession.dayLabel.trim() || 'Study Sprint',
        time: newSession.time.trim() || 'Flexible',
        subjectCode: newSession.subjectCode.trim().toUpperCase() || 'GEN',
        focus: newSession.focus.trim(),
        tasks: [],
        done: false,
      },
    ]);
    setNewSession({ dayLabel: 'Day 1', time: '6:00 PM – 7:30 PM', subjectCode: '', focus: '' });
  };

  const groupedDays = useMemo(() => {
    const map = new Map<string, SprintTaskSession[]>();
    for (const s of sessions) {
      const list = map.get(s.dayLabel) || [];
      list.push(s);
      map.set(s.dayLabel, list);
    }
    return Array.from(map.entries());
  }, [sessions]);

  return (
    <div className="space-y-6">
      {/* Header + Inline Focus Timer */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)] mb-1">
            {config.college || 'Set College'} · {config.department || 'Department'} · {config.startYear}–{config.endYear} · Sem {config.currentSem}/{totalSemesters}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl text-[var(--text)]">
            Academic &amp; CGPA Planner
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Track past semesters, simulate CIE/SEE targets, and compute exact SGPA needed to raise your CGPA.
          </p>
        </div>

        {/* Inline Focus Timer Bar (no floating glass widget) */}
        <div className="flex items-center gap-3 border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 shrink-0">
          <Clock className="w-4 h-4 text-[var(--text-muted)]" />
          <span className="font-mono text-base font-bold text-[var(--text)] tabular-nums">
            {String(Math.floor(pomoSeconds / 60)).padStart(2, '0')}:{String(pomoSeconds % 60).padStart(2, '0')}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setPomoRunning((r) => !r)}
            className="h-7 px-2.5 text-xs"
          >
            {pomoRunning ? 'Pause' : 'Start'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setPomoRunning(false);
              setPomoSeconds(25 * 60);
            }}
            className="h-7 px-2 text-xs"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Academic Setup Strip */}
      <Card className="p-4 border border-[var(--border)] bg-[var(--surface)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="lg:col-span-2">
            <Input
              label="College / University"
              placeholder="e.g. BMS College of Engineering"
              value={config.college}
              onChange={(e) => setConfig((prev) => ({ ...prev, college: e.target.value }))}
            />
          </div>
          <div>
            <Input
              label="Department"
              placeholder="e.g. CSE"
              value={config.department}
              onChange={(e) => setConfig((prev) => ({ ...prev, department: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Start Yr"
              type="number"
              min={2018}
              max={2035}
              value={config.startYear}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, startYear: Number(e.target.value) || 2024 }))
              }
            />
            <Input
              label="End Yr"
              type="number"
              min={2020}
              max={2040}
              value={config.endYear}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, endYear: Number(e.target.value) || 2028 }))
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
              Current Sem
            </label>
            <select
              value={config.currentSem}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, currentSem: Number(e.target.value) || 1 }))
              }
              className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--text)] font-mono"
            >
              {Array.from({ length: totalSemesters }, (_, i) => i + 1).map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Input
              label="Target CGPA"
              type="number"
              step="0.05"
              min={4}
              max={10}
              value={config.targetCgpa}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  targetCgpa: Math.min(10, Math.max(0, Number(e.target.value) || 0)),
                }))
              }
            />
          </div>
        </div>
      </Card>

      {/* Top Metrics Strip — 0px hairline grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Previous CGPA ({pastSemesters.length} sems)
          </p>
          <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
            {cgpaStats.prevCredits > 0 ? cgpaStats.prevCgpa.toFixed(2) : '—'}
          </p>
        </div>
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Sem {config.currentSem} SGPA (Sim)
          </p>
          <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
            {semStats.sgpa.toFixed(2)}
          </p>
        </div>
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Projected CGPA
          </p>
          <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
            {cgpaStats.combinedCredits > 0 ? cgpaStats.projectedCgpa.toFixed(2) : '—'}
          </p>
        </div>
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Required Sem {config.currentSem} SGPA
          </p>
          <p className="font-mono text-2xl font-bold text-[var(--accent-text)] mt-1 tabular-nums">
            {requiredSgpa === null
              ? '—'
              : requiredSgpa > 10
              ? `>10 (${requiredSgpa.toFixed(2)})`
              : Math.max(0, requiredSgpa).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[var(--border)]">
        {[
          { id: 'gpa', label: `Sem ${config.currentSem} Simulator (${courses.length})` },
          { id: 'history', label: `Previous Semesters (${pastSemesters.length})` },
          { id: 'timetable', label: `Sprint Timetable (${sessions.length})` },
          { id: 'materials', label: 'Course Materials' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              activeTab === t.id
                ? 'border-[var(--text)] text-[var(--text)] font-bold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CURRENT SEMESTER SIMULATOR + CGPA IMPROVEMENT */}
      {activeTab === 'gpa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowAddCourse((v) => !v)} icon={<Plus className="w-3.5 h-3.5" />}>
                  Add Course
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCourses(BMSCE_SEM5_CSE_PRESET);
                    toast({ type: 'info', title: 'Loaded BMSCE 5th Sem CSE preset' });
                  }}
                >
                  Load BMSCE Sem 5 Preset
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setCourses((prev) => prev.map((c) => ({ ...c, cie: 0 })))}
                  icon={<RotateCcw className="w-3.5 h-3.5" />}
                >
                  Reset CIE
                </Button>
              </div>

              {/* Single --accent CTA on /study-planner */}
              <Button size="sm" variant="primary" onClick={handleOptimizeForTarget}>
                Optimize for {config.targetCgpa.toFixed(2)} CGPA
              </Button>
            </div>

            {showAddCourse && (
              <form
                onSubmit={handleAddCourse}
                className="p-4 border border-[var(--border-strong)] bg-[var(--surface)] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <Input
                  label="Code"
                  placeholder="23CS5PCAIN"
                  value={newCourse.code}
                  onChange={(e) => setNewCourse((p) => ({ ...p, code: e.target.value }))}
                  required
                />
                <Input
                  label="Course Name"
                  placeholder="Artificial Intelligence"
                  value={newCourse.name}
                  onChange={(e) => setNewCourse((p) => ({ ...p, name: e.target.value }))}
                  required
                />
                <Input
                  label="Credits"
                  type="number"
                  min={1}
                  max={10}
                  value={newCourse.credits}
                  onChange={(e) => setNewCourse((p) => ({ ...p, credits: e.target.value }))}
                  required
                />
                <Button type="submit" variant="outline" size="md">
                  Save Course
                </Button>
              </form>
            )}

            <Card padding="none" className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] table-fixed text-left text-xs border-collapse">
                  <thead className="bg-[var(--bg)] border-b border-[var(--border)] font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    <tr>
                      <th className="py-2.5 px-3">Course &amp; Credits</th>
                      <th className="py-2.5 px-3 w-24 text-center">CIE (0–50)</th>
                      <th className="py-2.5 px-3 w-48">SEE (0–50)</th>
                      <th className="py-2.5 px-3 w-16 text-right">Total</th>
                      <th className="py-2.5 px-3 w-20 text-center">Grade</th>
                      <th className="py-2.5 px-3 w-12" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {courses.map((c, idx) => {
                      const total = Math.min(100, c.cie + c.see);
                      const g = getGradeForMarks(total);
                      const pillCls =
                        g.tier === 'high'
                          ? 'bg-[var(--diff-easy-bg)] text-[var(--diff-easy)] border-[var(--diff-easy-border)]'
                          : g.tier === 'mid'
                          ? 'bg-[var(--diff-medium-bg)] text-[var(--diff-medium)] border-[var(--diff-medium-border)]'
                          : 'bg-[var(--diff-hard-bg)] text-[var(--diff-hard)] border-[var(--diff-hard-border)]';

                      return (
                        <tr key={c.id} className="hover:bg-[var(--surface-muted)]/50">
                          <td className="py-2.5 px-3">
                            <div className="font-mono text-[10px] text-[var(--text-subtle)]">
                              {c.code} · {c.credits} cr
                            </div>
                            <div className="font-semibold text-sm text-[var(--text)] truncate">{c.name}</div>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="number"
                              min={0}
                              max={50}
                              value={c.cie}
                              aria-label={`${c.name} CIE marks`}
                              onChange={(e) => {
                                const val = Math.min(50, Math.max(0, Number(e.target.value) || 0));
                                setCourses((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, cie: val } : item))
                                );
                              }}
                              className="w-14 h-8 text-center font-mono font-bold border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)] rounded-[6px]"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                min={0}
                                max={50}
                                value={c.see}
                                aria-label={`${c.name} SEE slider`}
                                onChange={(e) => {
                                  const val = Math.min(50, Math.max(0, Number(e.target.value) || 0));
                                  setCourses((prev) =>
                                    prev.map((item, i) => (i === idx ? { ...item, see: val } : item))
                                  );
                                }}
                                className="flex-1 accent-[var(--text)] cursor-pointer"
                              />
                              <span className="font-mono font-bold text-[var(--text)] w-6 text-right tabular-nums">
                                {c.see}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--text)] tabular-nums">
                            {total}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className={`inline-block font-mono text-[11px] font-bold px-2 py-0.5 border ${pillCls}`}>
                              {g.letter} ({g.gp})
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => setCourses((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] p-1 cursor-pointer"
                              title="Remove course"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Right Column: CGPA Improvement Strategy & Complete Semester */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  CGPA Improvement Advisor
                </p>
                <h2 className="font-display text-lg uppercase text-[var(--text)] mt-1">
                  Target: {config.targetCgpa.toFixed(2)} CGPA
                </h2>
              </div>

              <div className="space-y-2 text-xs font-mono border-t border-[var(--border)] pt-3">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Prior Credits</span>
                  <span className="text-[var(--text)]">{cgpaStats.prevCredits}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Sem {config.currentSem} Credits</span>
                  <span className="text-[var(--text)]">{semStats.totalCredits}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Sem {config.currentSem} Points</span>
                  <span className="text-[var(--text)]">
                    {semStats.totalCreditPoints} / {semStats.totalCredits * 10}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Projected CGPA</span>
                  <span className="font-bold text-[var(--text)]">
                    {cgpaStats.projectedCgpa.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text-muted)] leading-relaxed">
                {requiredSgpa === null ? (
                  <span>Add courses to compute required SGPA.</span>
                ) : requiredSgpa > 10 ? (
                  <span>
                    Reaching <strong>{config.targetCgpa.toFixed(2)}</strong> in a single semester needs{' '}
                    <strong className="font-mono text-[var(--text)]">{requiredSgpa.toFixed(2)}</strong> SGPA (&gt;10). Aim for 9.5+ this semester and spread the gain across remaining semesters.
                  </span>
                ) : (
                  <span>
                    <TrendingUp className="w-3.5 h-3.5 inline mr-1" />
                    Scoring <strong className="font-mono text-[var(--text)]">{Math.max(0, requiredSgpa).toFixed(2)} SGPA</strong> in Sem {config.currentSem} puts your cumulative CGPA at <strong>{config.targetCgpa.toFixed(2)}</strong>.
                  </span>
                )}
              </div>

              {highestLeverageCourses.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Highest Credit Leverage
                  </div>
                  {highestLeverageCourses.map((c) => (
                    <div key={c.id} className="flex justify-between text-xs font-mono border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5">
                      <span className="truncate text-[var(--text)]">{c.code}</span>
                      <span className="text-[var(--text-muted)] shrink-0">{c.credits} cr</span>
                    </div>
                  ))}
                </div>
              )}

              <Button
                variant="outline"
                onClick={handleCompleteSemester}
                className="w-full bg-[var(--text)] text-[var(--bg)] border-[var(--text)] font-semibold text-xs"
              >
                Complete Sem {config.currentSem} &amp; Archive
              </Button>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: PREVIOUS SEMESTERS LEDGER */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddPastSemester}
            className="p-4 border border-[var(--border)] bg-[var(--surface)] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <Input
              label="Semester #"
              type="number"
              min={1}
              max={totalSemesters}
              value={newPastSem.semester}
              onChange={(e) => setNewPastSem((p) => ({ ...p, semester: e.target.value }))}
              required
            />
            <Input
              label="SGPA (0–10)"
              type="number"
              step="0.01"
              min={0}
              max={10}
              value={newPastSem.sgpa}
              onChange={(e) => setNewPastSem((p) => ({ ...p, sgpa: e.target.value }))}
              required
            />
            <Input
              label="Credits"
              type="number"
              min={1}
              max={40}
              value={newPastSem.credits}
              onChange={(e) => setNewPastSem((p) => ({ ...p, credits: e.target.value }))}
              required
            />
            <Button type="submit" variant="outline" size="md" icon={<Plus className="w-3.5 h-3.5" />}>
              Save Semester
            </Button>
          </form>

          <Card padding="none" className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            {pastSemesters.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-muted)] font-mono">
                No previous semesters recorded yet. Add Sem 1–{Math.max(1, config.currentSem - 1)} above to compute your live cumulative CGPA.
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[var(--bg)] border-b border-[var(--border)] font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 px-4">Semester</th>
                    <th className="py-2.5 px-4 text-right">Credits</th>
                    <th className="py-2.5 px-4 text-right">SGPA</th>
                    <th className="py-2.5 px-4 text-right">Credit Points</th>
                    <th className="py-2.5 px-4 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] font-mono">
                  {pastSemesters.map((s) => (
                    <tr key={s.semester} className="hover:bg-[var(--surface-muted)]/50">
                      <td className="py-3 px-4 font-semibold text-[var(--text)]">Semester {s.semester}</td>
                      <td className="py-3 px-4 text-right text-[var(--text-muted)]">{s.credits}</td>
                      <td className="py-3 px-4 text-right font-bold text-[var(--text)]">{s.sgpa.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right text-[var(--text-muted)]">
                        {(s.sgpa * s.credits).toFixed(1)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setPastSemesters((prev) => prev.filter((p) => p.semester !== s.semester))
                          }
                          className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      )}

      {/* TAB 3: TIMETABLE */}
      {activeTab === 'timetable' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddSession}
            className="p-4 border border-[var(--border)] bg-[var(--surface)] grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <Input
              label="Day Group"
              placeholder="Day 1"
              value={newSession.dayLabel}
              onChange={(e) => setNewSession((p) => ({ ...p, dayLabel: e.target.value }))}
            />
            <Input
              label="Time Slot"
              placeholder="6:00 PM – 7:30 PM"
              value={newSession.time}
              onChange={(e) => setNewSession((p) => ({ ...p, time: e.target.value }))}
            />
            <Input
              label="Subject"
              placeholder="CN / AI"
              value={newSession.subjectCode}
              onChange={(e) => setNewSession((p) => ({ ...p, subjectCode: e.target.value }))}
            />
            <Input
              label="Focus Topic"
              placeholder="TCP congestion control"
              value={newSession.focus}
              onChange={(e) => setNewSession((p) => ({ ...p, focus: e.target.value }))}
              required
            />
            <Button type="submit" variant="outline" size="md" icon={<Plus className="w-3.5 h-3.5" />}>
              Add Sprint
            </Button>
          </form>

          {groupedDays.map(([dayLabel, daySessions]) => {
            const doneCount = daySessions.filter((s) => s.done).length;
            return (
              <Card key={dayLabel} padding="none" className="border border-[var(--border)] bg-[var(--surface)]">
                <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-between">
                  <h3 className="font-display text-sm uppercase text-[var(--text)]">{dayLabel}</h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {doneCount}/{daySessions.length} done
                  </span>
                </div>
                <div className="divide-y divide-[var(--border)]">
                  {daySessions.map((s) => (
                    <div key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                          <span className="px-1.5 py-0.5 border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)] font-bold">
                            {s.subjectCode}
                          </span>
                          <span className="text-[var(--text-subtle)]">{s.time}</span>
                        </div>
                        <div className="text-sm font-semibold text-[var(--text)]">{s.focus}</div>
                        {s.tasks.length > 0 && (
                          <div className="text-xs text-[var(--text-muted)]">
                            {s.tasks.join(' · ')}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setSessions((prev) =>
                              prev.map((item) => (item.id === s.id ? { ...item, done: !item.done } : item))
                            )
                          }
                          className={s.done ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--text)]' : ''}
                          icon={<Check className="w-3.5 h-3.5" />}
                        >
                          {s.done ? 'Completed' : 'Mark Done'}
                        </Button>
                        <button
                          type="button"
                          onClick={() => setSessions((prev) => prev.filter((item) => item.id !== s.id))}
                          className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] p-1.5 cursor-pointer"
                          title="Delete session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* TAB 4: STUDY MATERIALS */}
      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <Card key={c.id} className="p-5 flex flex-col justify-between border border-[var(--border)] bg-[var(--surface)]">
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-subtle)]">
                  <span>{c.code}</span>
                  <span>{c.credits} Credits ({c.ltp})</span>
                </div>
                <h3 className="font-display text-base uppercase text-[var(--text)]">{c.name}</h3>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">{c.ciePattern}</p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{c.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border)] flex flex-wrap gap-2">
                {c.resources.length > 0 ? (
                  c.resources.map((r) => (
                    <a
                      key={r.label}
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg)] text-xs font-mono text-[var(--text)] hover:bg-[var(--surface-muted)]"
                    >
                      {r.label} <ExternalLink className="w-3 h-3" />
                    </a>
                  ))
                ) : (
                  <span className="font-mono text-[11px] text-[var(--text-subtle)]">
                    Syllabus &amp; lab evaluation track
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
