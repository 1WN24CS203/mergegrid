'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Download,
  ExternalLink,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import {
  AcademicProfileConfig,
  ClassSlot,
  computeCumulativeCgpa,
  computeRequiredCurrentSgpa,
  computeSemesterStats,
  GeneratedPrepSession,
  generatePersonalizedPrepSchedule,
  getGradeForMarks,
  optimizeSeeForTargetSgpa,
  parseGradeCardText,
  PastSemesterRecord,
  PersonalBlock,
  PlannerCourse,
} from '@/lib/study-planner-data';

const DEFAULT_CONFIG: AcademicProfileConfig = {
  college: '',
  department: 'CSE',
  startYear: 2024,
  endYear: 2028,
  currentSem: 5,
  targetCgpa: 9.0,
  semStartDate: '',
  semEndDate: '',
};

interface SavedWorkflowState {
  config: AcademicProfileConfig;
  activeStep: number;
  unlockedStep: number;
  syllabusConfirmed: boolean;
  syllabusSourceLabel: string;
  onlineReferences: Array<{ title: string; url: string }>;
  courses: PlannerCourse[];
  classSlots: ClassSlot[];
  personalBlocks: PersonalBlock[];
  prepSchedule: GeneratedPrepSession[];
  pastSemesters: PastSemesterRecord[];
}

export default function StudyPlannerPage() {
  const { toast } = useToast();
  const [storageKey, setStorageKey] = useState('mergegrid_study_workflow_guest');
  const [hydrated, setHydrated] = useState(false);

  const [config, setConfig] = useState<AcademicProfileConfig>(DEFAULT_CONFIG);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [unlockedStep, setUnlockedStep] = useState<number>(1);

  // Step 1: Online Syllabus & Confirmation
  const [fetchingSyllabus, setFetchingSyllabus] = useState(false);
  const [syllabusConfirmed, setSyllabusConfirmed] = useState(false);
  const [syllabusSourceLabel, setSyllabusSourceLabel] = useState('');
  const [onlineReferences, setOnlineReferences] = useState<Array<{ title: string; url: string }>>([]);
  const [syllabusMessage, setSyllabusMessage] = useState<string | null>(null);
  const [courses, setCourses] = useState<PlannerCourse[]>([]);
  const [newCourseForm, setNewCourseForm] = useState({
    code: '',
    name: '',
    credits: '3',
    isElective: false,
  });

  // Step 3: Timetables & Personalized Schedule
  const [classSlots, setClassSlots] = useState<ClassSlot[]>([]);
  const [personalBlocks, setPersonalBlocks] = useState<PersonalBlock[]>([]);
  const [prepSchedule, setPrepSchedule] = useState<GeneratedPrepSession[]>([]);
  const [newClassForm, setNewClassForm] = useState<{
    day: ClassSlot['day'];
    startTime: string;
    endTime: string;
    subjectCode: string;
  }>({ day: 'Mon', startTime: '09:00', endTime: '11:00', subjectCode: '' });
  const [newPersonalForm, setNewPersonalForm] = useState<{
    day: PersonalBlock['day'];
    startTime: string;
    endTime: string;
    label: string;
  }>({ day: 'Daily', startTime: '19:00', endTime: '20:00', label: '' });

  // Step 5: Previous Semesters Grade Cards + Quick All-Subject View
  const [pastSemesters, setPastSemesters] = useState<PastSemesterRecord[]>([]);
  const [gradeEntrySem, setGradeEntrySem] = useState<number>(1);
  const [gradeCardText, setGradeCardText] = useState('');
  const [manualPastForm, setManualPastForm] = useState({ sgpa: '', credits: '20' });
  const [quickGradeFilterSem, setQuickGradeFilterSem] = useState<string>('ALL');

  // Inline Focus Timer (Step 6 extra)
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      let key = 'mergegrid_study_workflow_guest';
      let profileCollege = '';
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user?.id) {
          key = `mergegrid_study_workflow_${user.id}`;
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
          const parsed = JSON.parse(raw) as Partial<SavedWorkflowState>;
          if (parsed.config) {
            setConfig({
              ...DEFAULT_CONFIG,
              ...parsed.config,
              college: parsed.config.college || profileCollege,
            });
          } else if (profileCollege) {
            setConfig((p) => ({ ...p, college: profileCollege }));
          }
          if (typeof parsed.activeStep === 'number') setActiveStep(parsed.activeStep);
          if (typeof parsed.unlockedStep === 'number') setUnlockedStep(parsed.unlockedStep);
          if (typeof parsed.syllabusConfirmed === 'boolean') setSyllabusConfirmed(parsed.syllabusConfirmed);
          if (typeof parsed.syllabusSourceLabel === 'string') setSyllabusSourceLabel(parsed.syllabusSourceLabel);
          if (Array.isArray(parsed.onlineReferences)) setOnlineReferences(parsed.onlineReferences);
          if (Array.isArray(parsed.courses)) setCourses(parsed.courses);
          if (Array.isArray(parsed.classSlots)) setClassSlots(parsed.classSlots);
          if (Array.isArray(parsed.personalBlocks)) setPersonalBlocks(parsed.personalBlocks);
          if (Array.isArray(parsed.prepSchedule)) setPrepSchedule(parsed.prepSchedule);
          if (Array.isArray(parsed.pastSemesters)) setPastSemesters(parsed.pastSemesters);
        } else if (profileCollege) {
          setConfig((p) => ({ ...p, college: profileCollege }));
        }
      } catch {
        // Ignore malformed storage
      }
      setHydrated(true);
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: SavedWorkflowState = {
        config,
        activeStep,
        unlockedStep,
        syllabusConfirmed,
        syllabusSourceLabel,
        onlineReferences,
        courses,
        classSlots,
        personalBlocks,
        prepSchedule,
        pastSemesters,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    storageKey,
    config,
    activeStep,
    unlockedStep,
    syllabusConfirmed,
    syllabusSourceLabel,
    onlineReferences,
    courses,
    classSlots,
    personalBlocks,
    prepSchedule,
    pastSemesters,
  ]);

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
  const includedCourses = useMemo(() => courses.filter((c) => c.included), [courses]);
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

  // Exact semester duration calculations
  const semesterDuration = useMemo(() => {
    if (!config.semStartDate || !config.semEndDate) return null;
    const startMs = Date.parse(`${config.semStartDate}T00:00:00`);
    const endMs = Date.parse(`${config.semEndDate}T23:59:59`);
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) return null;
    const totalDays = Math.ceil((endMs - startMs) / 86400000);
    const nowMs = Date.now();
    const daysRemaining = Math.max(0, Math.ceil((endMs - nowMs) / 86400000));
    const hasEnded = nowMs > endMs;
    return { totalDays, daysRemaining, weeks: Math.ceil(totalDays / 7), hasEnded };
  }, [config.semStartDate, config.semEndDate]);

  // All-subject grade quick view across all past semesters + current simulated semester
  const allSubjectGrades = useMemo(() => {
    const rows: Array<{
      semester: number;
      code: string;
      name: string;
      credits: number;
      grade: string;
      gp: number;
      isCurrent: boolean;
    }> = [];

    for (const sem of pastSemesters) {
      if (sem.subjects.length > 0) {
        for (const sub of sem.subjects) {
          rows.push({
            semester: sem.semester,
            code: sub.code,
            name: sub.name,
            credits: sub.credits,
            grade: sub.grade,
            gp: sub.gp,
            isCurrent: false,
          });
        }
      } else {
        rows.push({
          semester: sem.semester,
          code: `SEM-${sem.semester}`,
          name: `Semester ${sem.semester} Aggregate`,
          credits: sem.credits,
          grade: sem.sgpa.toFixed(2),
          gp: sem.sgpa,
          isCurrent: false,
        });
      }
    }

    for (const c of includedCourses) {
      const g = getGradeForMarks(Math.min(100, c.cie + c.see));
      rows.push({
        semester: config.currentSem,
        code: c.code,
        name: c.name,
        credits: c.credits,
        grade: `${g.letter} (Sim)`,
        gp: g.gp,
        isCurrent: true,
      });
    }

    if (quickGradeFilterSem === 'ALL') return rows;
    return rows.filter((r) => String(r.semester) === quickGradeFilterSem);
  }, [pastSemesters, includedCourses, config.currentSem, quickGradeFilterSem]);

  // Step 1: Fetch syllabus from online API
  const handleFetchOnlineSyllabus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.college.trim() || !config.department.trim()) {
      toast({ type: 'error', title: 'Enter your college name and department first' });
      return;
    }

    setFetchingSyllabus(true);
    setSyllabusMessage(null);
    try {
      const res = await fetch('/api/study-planner/syllabus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          college: config.college.trim(),
          department: config.department.trim(),
          startYear: config.startYear,
          endYear: config.endYear,
          currentSem: config.currentSem,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Syllabus lookup failed', message: data?.error });
        return;
      }

      setSyllabusSourceLabel(data.sourceLabel || 'Syllabus Lookup');
      setOnlineReferences(Array.isArray(data.onlineReferences) ? data.onlineReferences : []);
      setSyllabusMessage(data.message || null);

      if (Array.isArray(data.courses) && data.courses.length > 0) {
        setCourses(data.courses as PlannerCourse[]);
        setSyllabusConfirmed(false);
        setUnlockedStep(1);
        toast({
          type: 'success',
          title: `Loaded ${data.courses.length} courses for Sem ${config.currentSem}`,
          message: 'Confirm electives and any missed/extra courses to unlock Step 2.',
        });
      } else {
        toast({
          type: 'info',
          title: 'Add your courses below',
          message: data.message || 'No pre-built scheme matched; add your courses and confirm.',
        });
      }
    } catch {
      toast({ type: 'error', title: 'Could not reach syllabus lookup endpoint' });
    } finally {
      setFetchingSyllabus(false);
    }
  };

  const handleAddCustomCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseForm.code.trim() || !newCourseForm.name.trim()) return;
    const credits = Math.min(10, Math.max(1, Number(newCourseForm.credits) || 3));
    const item: PlannerCourse = {
      id: `${newCourseForm.code.trim().toUpperCase()}-${Date.now()}`,
      code: newCourseForm.code.trim().toUpperCase(),
      name: newCourseForm.name.trim(),
      credits,
      ltp: `${credits}-0-0`,
      ciePattern: 'CIE (50) + SEE (50)',
      cie: 0,
      see: 40,
      isElective: newCourseForm.isElective,
      included: true,
      examDate: '',
      attendedClasses: 0,
      totalClasses: 0,
      desc: newCourseForm.isElective ? 'Student-confirmed elective' : 'Student-added core course',
      resources: [],
    };
    setCourses((prev) => [...prev, item]);
    setNewCourseForm({ code: '', name: '', credits: '3', isElective: false });
    setSyllabusConfirmed(false);
  };

  const handleConfirmSyllabus = () => {
    if (includedCourses.length === 0) {
      toast({ type: 'error', title: 'Include at least one course before continuing' });
      return;
    }
    setSyllabusConfirmed(true);
    setUnlockedStep((u) => Math.max(u, 2));
    setActiveStep(2);
    toast({
      type: 'success',
      title: `Syllabus confirmed (${includedCourses.length} courses · ${semStats.totalCredits} credits)`,
      message: 'Step 2 GPA Calculator is now unlocked.',
    });
  };

  // Step 2 -> Unlock Step 3
  const handleConfirmCalculator = () => {
    setUnlockedStep((u) => Math.max(u, 3));
    setActiveStep(3);
  };

  // Step 3: Personalized schedule + unlock Step 4
  const handleGeneratePrepSchedule = () => {
    const generated = generatePersonalizedPrepSchedule(
      courses,
      config.semStartDate,
      config.semEndDate,
      classSlots,
      personalBlocks,
      7
    );
    setPrepSchedule(generated);
    toast({
      type: 'success',
      title: `Generated ${generated.length} personalized study blocks`,
      message: 'Scheduled around your class & personal blocks, prioritizing upcoming exams and high-credit courses.',
    });
  };

  const handleConfirmTimetables = () => {
    setUnlockedStep((u) => Math.max(u, 4));
    setActiveStep(4);
  };

  // Step 4: Roll forward semester WITH explicit student permission
  const handleApproveAdvanceSemester = () => {
    const subjectsArchive = includedCourses.map((c) => {
      const g = getGradeForMarks(Math.min(100, c.cie + c.see));
      return {
        code: c.code,
        name: c.name,
        credits: c.credits,
        grade: g.letter,
        gp: g.gp,
      };
    });

    const record: PastSemesterRecord = {
      semester: config.currentSem,
      sgpa: Number(semStats.sgpa.toFixed(2)),
      credits: semStats.totalCredits,
      completedAt: new Date().toISOString().slice(0, 10),
      subjects: subjectsArchive,
    };

    setPastSemesters((prev) =>
      [...prev.filter((p) => p.semester !== config.currentSem), record].sort(
        (a, b) => a.semester - b.semester
      )
    );

    const nextSem = Math.min(totalSemesters, config.currentSem + 1);
    setConfig((prev) => ({
      ...prev,
      currentSem: nextSem,
      semStartDate: '',
      semEndDate: '',
    }));
    setCourses([]);
    setPrepSchedule([]);
    setSyllabusConfirmed(false);
    setUnlockedStep(1);
    setActiveStep(1);

    toast({
      type: 'success',
      title: `Semester ${record.semester} archived (${record.sgpa.toFixed(2)} SGPA)`,
      message: `Advanced to Semester ${nextSem}. Fetch and confirm your Semester ${nextSem} syllabus in Step 1.`,
    });
  };

  // Step 5: Grade card upload/parse + manual entry
  const handleParseGradeCard = () => {
    const parsed = parseGradeCardText(gradeCardText);
    if (parsed.subjects.length === 0) {
      toast({
        type: 'error',
        title: 'Could not parse grade card lines',
        message: 'Use format: CODE, Subject Name, Credits, Grade (e.g. 23CS3PCDSC, Data Structures, 4, O)',
      });
      return;
    }

    const record: PastSemesterRecord = {
      semester: gradeEntrySem,
      sgpa: parsed.sgpa,
      credits: parsed.credits,
      subjects: parsed.subjects,
    };

    setPastSemesters((prev) =>
      [...prev.filter((p) => p.semester !== gradeEntrySem), record].sort(
        (a, b) => a.semester - b.semester
      )
    );
    setGradeCardText('');
    toast({
      type: 'success',
      title: `Imported Semester ${gradeEntrySem} (${parsed.subjects.length} subjects · ${parsed.sgpa.toFixed(2)} SGPA)`,
    });
  };

  const handleSaveManualPastSem = (e: React.FormEvent) => {
    e.preventDefault();
    const sgpa = Math.min(10, Math.max(0, Number(manualPastForm.sgpa) || 0));
    const credits = Math.min(40, Math.max(1, Number(manualPastForm.credits) || 20));
    setPastSemesters((prev) =>
      [...prev.filter((p) => p.semester !== gradeEntrySem), { semester: gradeEntrySem, sgpa, credits, subjects: [] }].sort(
        (a, b) => a.semester - b.semester
      )
    );
    toast({ type: 'success', title: `Saved Semester ${gradeEntrySem} (${sgpa.toFixed(2)} SGPA)` });
  };

  const handleExportRecord = () => {
    const payload = {
      config,
      pastSemesters,
      currentCourses: includedCourses,
      currentSemesterStats: semStats,
      cumulativeCgpa: cgpaStats,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mergegrid-academic-record-sem${config.currentSem}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const coreSteps = [
    { num: 1, title: 'Setup & Syllabus' },
    { num: 2, title: 'GPA Calculator' },
    { num: 3, title: 'Timetables & Prep' },
  ];

  const independentTools = [
    { num: 5, title: 'Past Grades & CGPA', badge: 'Optional' },
    { num: 4, title: 'Sem Update', badge: 'Independent' },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Inline Focus Timer */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)] mb-1">
            {config.college || 'Academic Setup'} · {config.department || 'Dept'} · {config.startYear}–{config.endYear} · Sem {config.currentSem}/{totalSemesters}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl text-[var(--text)]">
            Study &amp; CGPA Planner
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Locked step-by-step workflow: confirm syllabus, simulate grades, schedule around timetables, and monitor cumulative CGPA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-2.5 border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
            <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span className="font-mono text-sm font-bold text-[var(--text)] tabular-nums">
              {String(Math.floor(pomoSeconds / 60)).padStart(2, '0')}:{String(pomoSeconds % 60).padStart(2, '0')}
            </span>
            <Button size="sm" variant="outline" onClick={() => setPomoRunning((r) => !r)} className="h-7 px-2 text-xs">
              {pomoRunning ? 'Pause' : 'Focus'}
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
          <Button size="sm" variant="outline" onClick={handleExportRecord} icon={<Download className="w-3.5 h-3.5" />}>
            Export
          </Button>
        </div>
      </div>

      {/* Core Locked 3-Step Flow + Separate Optional Independent Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <nav
          aria-label="Core locked study planner steps"
          className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]"
        >
          {coreSteps.map((step) => {
            const isLocked = step.num > Math.min(3, unlockedStep);
            const isActive = activeStep === step.num;
            const isDone = step.num < unlockedStep || (step.num === 1 && syllabusConfirmed);
            return (
              <button
                key={step.num}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (!isLocked) setActiveStep(step.num);
                }}
                className={`p-3 text-left transition-colors flex items-center justify-between gap-2 ${
                  isLocked
                    ? 'opacity-50 cursor-not-allowed bg-[var(--bg)]'
                    : isActive
                    ? 'bg-[var(--text)] text-[var(--bg)] cursor-pointer'
                    : 'hover:bg-[var(--surface-muted)] cursor-pointer'
                }`}
              >
                <div className="min-w-0">
                  <div className={`font-mono text-[10px] uppercase tracking-wider ${isActive ? 'text-[var(--bg)]/80' : 'text-[var(--text-subtle)]'}`}>
                    Locked · Step 0{step.num}
                  </div>
                  <div className="text-xs font-semibold truncate">{step.title}</div>
                </div>
                {isLocked ? (
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                ) : isDone ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : null}
              </button>
            );
          })}
        </nav>

        <nav
          aria-label="Optional independent tools"
          className="lg:col-span-5 grid grid-cols-2 border border-[var(--border)] bg-[var(--surface)] divide-x divide-[var(--border)]"
        >
          {independentTools.map((tool) => {
            const isActive = activeStep === tool.num;
            return (
              <button
                key={tool.num}
                type="button"
                onClick={() => setActiveStep(tool.num)}
                className={`p-3 text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--text)] text-[var(--bg)]'
                    : 'hover:bg-[var(--surface-muted)]'
                }`}
              >
                <div className="min-w-0">
                  <div className={`font-mono text-[10px] uppercase tracking-wider ${isActive ? 'text-[var(--bg)]/80' : 'text-[var(--text-subtle)]'}`}>
                    {tool.badge}
                  </div>
                  <div className="text-xs font-semibold truncate">{tool.title}</div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ============================================================
          STEP 1: DETAILS + ONLINE SYLLABUS FETCH + CONFIRMATION
      ============================================================ */}
      {activeStep === 1 && (
        <div className="space-y-6">
          <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Step 01 · Academic Profile &amp; Syllabus Lookup
              </p>
              <h2 className="font-display text-lg uppercase text-[var(--text)] mt-0.5">
                Enter Academic Details
              </h2>
            </div>

            <form onSubmit={handleFetchOnlineSyllabus} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div className="lg:col-span-2">
                <Input
                  label="College Name"
                  placeholder="e.g. BMS College of Engineering"
                  value={config.college}
                  onChange={(e) => setConfig((p) => ({ ...p, college: e.target.value }))}
                  required
                />
              </div>
              <Input
                label="Department"
                placeholder="e.g. CSE"
                value={config.department}
                onChange={(e) => setConfig((p) => ({ ...p, department: e.target.value }))}
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Start Year"
                  type="number"
                  min={2018}
                  max={2035}
                  value={config.startYear}
                  onChange={(e) => setConfig((p) => ({ ...p, startYear: Number(e.target.value) || 2024 }))}
                />
                <Input
                  label="End Year"
                  type="number"
                  min={2020}
                  max={2040}
                  value={config.endYear}
                  onChange={(e) => setConfig((p) => ({ ...p, endYear: Number(e.target.value) || 2028 }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text)] mb-1.5">Current Sem</label>
                <select
                  value={config.currentSem}
                  onChange={(e) => {
                    setConfig((p) => ({ ...p, currentSem: Number(e.target.value) || 1 }));
                    setSyllabusConfirmed(false);
                  }}
                  className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--text)] font-mono"
                >
                  {Array.from({ length: totalSemesters }, (_, i) => i + 1).map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="font-mono text-xs text-[var(--text-muted)]">
                  {syllabusSourceLabel ? `Source: ${syllabusSourceLabel}` : 'Click Fetch Online Syllabus to load core subjects & electives.'}
                </div>
                <Button type="submit" variant="primary" loading={fetchingSyllabus} icon={<Search className="w-3.5 h-3.5" />}>
                  {fetchingSyllabus ? 'Fetching Syllabus...' : 'Fetch Online Syllabus'}
                </Button>
              </div>
            </form>

            {syllabusMessage && (
              <div className="p-3 border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text-muted)] space-y-2">
                <p>{syllabusMessage}</p>
                {onlineReferences.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {onlineReferences.map((ref) => (
                      <a
                        key={ref.url}
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] px-2 py-1 border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-muted)]"
                      >
                        {ref.title} <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Confirm Electives, Missing Courses, or Extras */}
          <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base uppercase text-[var(--text)]">
                  Confirm Semester {config.currentSem} Courses &amp; Electives ({includedCourses.length} selected · {semStats.totalCredits} credits)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Toggle electives, add any missed subject, or remove extras before unlocking the calculator.
                </p>
              </div>
            </div>

            {courses.length > 0 && (
              <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
                {courses.map((c, idx) => (
                  <div key={c.id} className="p-3 flex flex-wrap items-center justify-between gap-3 bg-[var(--bg)]">
                    <label className="flex items-center gap-3 cursor-pointer min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={c.included}
                        onChange={(e) => {
                          setCourses((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, included: e.target.checked } : item))
                          );
                          setSyllabusConfirmed(false);
                        }}
                        className="w-4 h-4 accent-[var(--text)]"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--text)]">{c.code}</span>
                          <span className="text-sm font-medium text-[var(--text)] truncate">{c.name}</span>
                          {c.isElective && (
                            <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 border border-[var(--border-strong)] bg-[var(--surface-muted)] text-[var(--text-muted)]">
                              Elective
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-subtle)]">
                          {c.credits} credits · {c.ciePattern}
                        </div>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setCourses((prev) => prev.filter((_, i) => i !== idx));
                        setSyllabusConfirmed(false);
                      }}
                      className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] p-1 cursor-pointer"
                      title="Remove extra course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add missed / extra course */}
            <form onSubmit={handleAddCustomCourse} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end pt-2 border-t border-[var(--border)]">
              <Input
                label="Missed Course Code"
                placeholder="23CS5PE..."
                value={newCourseForm.code}
                onChange={(e) => setNewCourseForm((p) => ({ ...p, code: e.target.value }))}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Course Title"
                  placeholder="Cloud Computing (Elective)"
                  value={newCourseForm.name}
                  onChange={(e) => setNewCourseForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <Input
                label="Credits"
                type="number"
                min={1}
                max={10}
                value={newCourseForm.credits}
                onChange={(e) => setNewCourseForm((p) => ({ ...p, credits: e.target.value }))}
              />
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newCourseForm.isElective}
                    onChange={(e) => setNewCourseForm((p) => ({ ...p, isElective: e.target.checked }))}
                    className="accent-[var(--text)]"
                  />
                  Elective
                </label>
                <Button type="submit" variant="outline" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
                  Add
                </Button>
              </div>
            </form>

            <div className="flex justify-end pt-2 border-t border-[var(--border)]">
              <Button
                type="button"
                variant="outline"
                onClick={handleConfirmSyllabus}
                disabled={includedCourses.length === 0}
                className="bg-[var(--text)] text-[var(--bg)] border-[var(--text)] font-bold"
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Confirm Syllabus &amp; Unlock Step 2
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* ============================================================
          STEP 2: DYNAMIC GPA CALCULATOR (FROM CONFIRMED SYLLABUS)
      ============================================================ */}
      {activeStep === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Sem {config.currentSem} Credits</p>
              <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1">{semStats.totalCredits}</p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Simulated SGPA</p>
              <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">{semStats.sgpa.toFixed(2)}</p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Credit Points</p>
              <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
                {semStats.totalCreditPoints} / {semStats.totalCredits * 10}
              </p>
            </div>
            <div className="p-4">
              <label className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">Target CGPA</label>
              <input
                type="number"
                step="0.05"
                min={4}
                max={10}
                value={config.targetCgpa}
                onChange={(e) => setConfig((p) => ({ ...p, targetCgpa: Number(e.target.value) || 9 }))}
                className="mt-1 w-24 font-mono text-xl font-bold bg-[var(--bg)] border border-[var(--border-strong)] px-2 py-0.5 text-[var(--text)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCourses((prev) => prev.map((c) => ({ ...c, cie: 0 })))}
              icon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Reset CIE
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              {/* Single --accent CTA */}
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  const target = requiredSgpa !== null ? Math.min(10, Math.max(semStats.sgpa, requiredSgpa)) : config.targetCgpa;
                  setCourses(optimizeSeeForTargetSgpa(courses, target));
                }}
              >
                Optimize SEE for Target
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleConfirmCalculator}
                className="bg-[var(--text)] text-[var(--bg)] border-[var(--text)] font-bold"
                icon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Unlock Step 3: Timetables
              </Button>
            </div>
          </div>

          <Card padding="none" className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] table-fixed text-left text-xs border-collapse">
                <thead className="bg-[var(--bg)] border-b border-[var(--border)] font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 px-3">Confirmed Course</th>
                    <th className="py-2.5 px-3 w-24 text-center">CIE (0–50)</th>
                    <th className="py-2.5 px-3 w-48">SEE (0–50)</th>
                    <th className="py-2.5 px-3 w-16 text-right">Total</th>
                    <th className="py-2.5 px-3 w-24 text-center">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {includedCourses.map((c) => {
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
                            {c.code} · {c.credits} cr{c.isElective ? ' · Elective' : ''}
                          </div>
                          <div className="font-semibold text-sm text-[var(--text)] truncate">{c.name}</div>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="number"
                            min={0}
                            max={50}
                            value={c.cie}
                            onChange={(e) => {
                              const val = Math.min(50, Math.max(0, Number(e.target.value) || 0));
                              setCourses((prev) => prev.map((x) => (x.id === c.id ? { ...x, cie: val } : x)));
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
                              onChange={(e) => {
                                const val = Math.min(50, Math.max(0, Number(e.target.value) || 0));
                                setCourses((prev) => prev.map((x) => (x.id === c.id ? { ...x, see: val } : x)));
                              }}
                              className="flex-1 accent-[var(--text)] cursor-pointer"
                            />
                            <span className="font-mono font-bold w-6 text-right text-[var(--text)] tabular-nums">{c.see}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--text)] tabular-nums">{total}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-block font-mono text-[11px] font-bold px-2 py-0.5 border ${pillCls}`}>
                            {g.letter} ({g.gp})
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ============================================================
          STEP 3: EXAM, CLASS & PERSONAL TIMETABLES + SCHEDULE GENERATOR
      ============================================================ */}
      {activeStep === 3 && (
        <div className="space-y-6">
          {/* Exact Semester Duration & Exam Dates */}
          <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Exact Semester Duration
                </p>
                <h2 className="font-display text-lg uppercase text-[var(--text)]">
                  Semester &amp; Exam Dates
                </h2>
              </div>
              {semesterDuration && (
                <div className="font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-[var(--text)]">
                  <Calendar className="w-3.5 h-3.5 inline mr-1.5" />
                  {semesterDuration.totalDays} days total ({semesterDuration.weeks} weeks) ·{' '}
                  <strong>{semesterDuration.daysRemaining} days left</strong>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Semester Start Date"
                type="date"
                value={config.semStartDate}
                onChange={(e) => setConfig((p) => ({ ...p, semStartDate: e.target.value }))}
              />
              <Input
                label="Last Exam / Semester End Date"
                type="date"
                value={config.semEndDate}
                onChange={(e) => setConfig((p) => ({ ...p, semEndDate: e.target.value }))}
              />
            </div>

            <div className="border-t border-[var(--border)] pt-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Per-Course Exam Dates &amp; Attendance Tracker (75% Minimum)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {includedCourses.map((c) => {
                  const pct = c.totalClasses > 0 ? Math.round((c.attendedClasses / c.totalClasses) * 100) : 100;
                  return (
                    <div key={c.id} className="p-2.5 border border-[var(--border)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-[var(--text)]">{c.code}</span>
                        <span className="text-[var(--text-muted)] ml-1.5 truncate">{c.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="date"
                          value={c.examDate}
                          aria-label={`${c.code} exam date`}
                          onChange={(e) =>
                            setCourses((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, examDate: e.target.value } : x))
                            )
                          }
                          className="h-7 px-1.5 font-mono text-[11px] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
                        />
                        <input
                          type="number"
                          min={0}
                          placeholder="Att"
                          value={c.attendedClasses || ''}
                          onChange={(e) =>
                            setCourses((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, attendedClasses: Number(e.target.value) || 0 } : x))
                            )
                          }
                          className="w-12 h-7 px-1 font-mono text-[11px] text-center border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
                        />
                        <span className="font-mono text-[10px] text-[var(--text-subtle)]">/</span>
                        <input
                          type="number"
                          min={0}
                          placeholder="Tot"
                          value={c.totalClasses || ''}
                          onChange={(e) =>
                            setCourses((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, totalClasses: Number(e.target.value) || 0 } : x))
                            )
                          }
                          className="w-12 h-7 px-1 font-mono text-[11px] text-center border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
                        />
                        <span className={`font-mono text-[10px] font-bold ${pct < 75 ? 'text-[var(--mg-fail)]' : 'text-[var(--text-muted)]'}`}>
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Class Timetable + Personal Timetable */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-3">
              <h3 className="font-display text-sm uppercase text-[var(--text)]">Class Timetable</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newClassForm.subjectCode.trim()) return;
                  setClassSlots((p) => [...p, { id: `cls-${Date.now()}`, ...newClassForm, subjectCode: newClassForm.subjectCode.toUpperCase() }]);
                  setNewClassForm((p) => ({ ...p, subjectCode: '' }));
                }}
                className="grid grid-cols-4 gap-2 items-end"
              >
                <select
                  value={newClassForm.day}
                  onChange={(e) => setNewClassForm((p) => ({ ...p, day: e.target.value as ClassSlot['day'] }))}
                  className="h-9 px-2 font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)]"
                >
                  {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <Input type="time" value={newClassForm.startTime} onChange={(e) => setNewClassForm((p) => ({ ...p, startTime: e.target.value }))} />
                <Input type="time" value={newClassForm.endTime} onChange={(e) => setNewClassForm((p) => ({ ...p, endTime: e.target.value }))} />
                <div className="flex gap-1">
                  <Input placeholder="Code" value={newClassForm.subjectCode} onChange={(e) => setNewClassForm((p) => ({ ...p, subjectCode: e.target.value }))} />
                  <Button type="submit" size="sm" variant="outline">+</Button>
                </div>
              </form>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] max-h-48 overflow-y-auto">
                {classSlots.length === 0 ? (
                  <div className="p-3 text-xs font-mono text-[var(--text-subtle)]">No class blocks added yet.</div>
                ) : (
                  classSlots.map((cs) => (
                    <div key={cs.id} className="px-3 py-2 flex items-center justify-between text-xs font-mono bg-[var(--bg)]">
                      <span>{cs.day} · {cs.startTime}–{cs.endTime} · <strong>{cs.subjectCode}</strong></span>
                      <button type="button" onClick={() => setClassSlots((p) => p.filter((x) => x.id !== cs.id))} className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-3">
              <h3 className="font-display text-sm uppercase text-[var(--text)]">Personal Timetable</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newPersonalForm.label.trim()) return;
                  setPersonalBlocks((p) => [...p, { id: `per-${Date.now()}`, ...newPersonalForm }]);
                  setNewPersonalForm((p) => ({ ...p, label: '' }));
                }}
                className="grid grid-cols-4 gap-2 items-end"
              >
                <select
                  value={newPersonalForm.day}
                  onChange={(e) => setNewPersonalForm((p) => ({ ...p, day: e.target.value as PersonalBlock['day'] }))}
                  className="h-9 px-2 font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)]"
                >
                  {(['Daily', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <Input type="time" value={newPersonalForm.startTime} onChange={(e) => setNewPersonalForm((p) => ({ ...p, startTime: e.target.value }))} />
                <Input type="time" value={newPersonalForm.endTime} onChange={(e) => setNewPersonalForm((p) => ({ ...p, endTime: e.target.value }))} />
                <div className="flex gap-1">
                  <Input placeholder="Commute / Gym" value={newPersonalForm.label} onChange={(e) => setNewPersonalForm((p) => ({ ...p, label: e.target.value }))} />
                  <Button type="submit" size="sm" variant="outline">+</Button>
                </div>
              </form>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] max-h-48 overflow-y-auto">
                {personalBlocks.length === 0 ? (
                  <div className="p-3 text-xs font-mono text-[var(--text-subtle)]">No personal blocks added yet.</div>
                ) : (
                  personalBlocks.map((pb) => (
                    <div key={pb.id} className="px-3 py-2 flex items-center justify-between text-xs font-mono bg-[var(--bg)]">
                      <span>{pb.day} · {pb.startTime}–{pb.endTime} · {pb.label}</span>
                      <button type="button" onClick={() => setPersonalBlocks((p) => p.filter((x) => x.id !== pb.id))} className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Personalized Prep Schedule */}
          <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base uppercase text-[var(--text)]">
                  Personalized Study Schedule ({prepSchedule.length} blocks)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Generated from your free slots outside Class &amp; Personal timetables, weighted by exam dates and credits.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="primary" onClick={handleGeneratePrepSchedule}>
                  Generate Personalized Schedule
                </Button>
              </div>
            </div>

            {prepSchedule.length > 0 && (
              <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
                {prepSchedule.map((item) => (
                  <div key={item.id} className="p-3 bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[var(--text-muted)]">{item.date} ({item.dayName}) · {item.slot}</span>
                      <span className="font-mono font-bold text-[var(--text)]">{item.subjectCode}</span>
                      <span className="text-[var(--text)]">{item.subjectName}</span>
                      <span className="font-mono text-[10px] text-[var(--text-subtle)]">{item.priorityNote}</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setPrepSchedule((prev) => prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))
                      }
                      className={item.done ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--text)] h-7 text-xs' : 'h-7 text-xs'}
                    >
                      {item.done ? 'Done' : 'Mark Done'}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ============================================================
          STEP 4: AUTOMATIC SEMESTER ROLL-FORWARD (WITH PERMISSION)
      ============================================================ */}
      {activeStep === 4 && (
        <Card className="p-6 border border-[var(--border)] bg-[var(--surface)] space-y-5 max-w-3xl">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Independent Tool · Semester Transition
            </p>
            <h2 className="font-display text-xl uppercase text-[var(--text)] mt-1">
              Semester {config.currentSem} Completion &amp; Auto-Update
            </h2>
          </div>

          <div className="p-4 border border-[var(--border)] bg-[var(--bg)] space-y-2 text-xs font-mono">
            <div>
              Status:{' '}
              <strong>
                {semesterDuration?.hasEnded
                  ? `Semester ${config.currentSem} ended on ${config.semEndDate} — ready to advance.`
                  : config.semEndDate
                  ? `Semester ${config.currentSem} ends on ${config.semEndDate} (${semesterDuration?.daysRemaining ?? 0}d left).`
                  : `No end date set yet. You can still archive and advance manually with your confirmation.`}
              </strong>
            </div>
            <div>
              Will archive: <strong>{includedCourses.length} subjects</strong> ·{' '}
              <strong>{semStats.totalCredits} credits</strong> ·{' '}
              <strong>{semStats.sgpa.toFixed(2)} SGPA</strong>
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Nothing updates automatically without your explicit approval. Approving archives Semester {config.currentSem} into Step 5&apos;s Previous Semesters ledger and increments your active semester to Semester {Math.min(totalSemesters, config.currentSem + 1)}.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border)]">
            <Button
              variant="primary"
              onClick={handleApproveAdvanceSemester}
              icon={<Check className="w-4 h-4" />}
            >
              Approve &amp; Advance to Sem {Math.min(totalSemesters, config.currentSem + 1)}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setActiveStep(5);
              }}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Keep Sem {config.currentSem} &amp; Open Past Grades &amp; CGPA
            </Button>
          </div>
        </Card>
      )}

      {/* ============================================================
          STEP 5: PREVIOUS GRADE CARDS + ALL-SUBJECT QUICK VIEW + CGPA
      ============================================================ */}
      {activeStep === 5 && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Previous CGPA</p>
              <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
                {cgpaStats.prevCredits > 0 ? cgpaStats.prevCgpa.toFixed(2) : '—'}
              </p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Projected CGPA</p>
              <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
                {cgpaStats.combinedCredits > 0 ? cgpaStats.projectedCgpa.toFixed(2) : '—'}
              </p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Completed Credits</p>
              <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">{cgpaStats.prevCredits}</p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Req. Sem {config.currentSem} SGPA</p>
              <p className="font-mono text-2xl font-bold text-[var(--accent-text)] mt-1 tabular-nums">
                {requiredSgpa === null ? '—' : requiredSgpa > 10 ? `>10 (${requiredSgpa.toFixed(2)})` : Math.max(0, requiredSgpa).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Grade Card Import / Upload */}
            <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm uppercase text-[var(--text)]">Import Grade Card (Sem 1–{Math.max(1, config.currentSem - 1)})</h3>
                <select
                  value={gradeEntrySem}
                  onChange={(e) => setGradeEntrySem(Number(e.target.value) || 1)}
                  className="h-8 px-2 font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)]"
                >
                  {Array.from({ length: Math.max(1, config.currentSem - 1) }, (_, i) => i + 1).map((s) => (
                    <option key={s} value={s}>Sem {s}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows={4}
                placeholder={'Paste CSV/lines (CODE, Subject Name, Credits, Grade or Marks):\n23CS3PCDSC, Data Structures, 4, O\n23CS3PCOPS, Operating Systems, 3, A+'}
                value={gradeCardText}
                onChange={(e) => setGradeCardText(e.target.value)}
                className="w-full p-2.5 font-mono text-xs border border-[var(--border-strong)] rounded-[6px] bg-[var(--bg)] text-[var(--text)]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-mono border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 rounded-[6px] cursor-pointer hover:bg-[var(--surface-muted)]">
                  <Upload className="w-3.5 h-3.5" /> Upload .txt/.csv
                  <input
                    type="file"
                    accept=".txt,.csv"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) setGradeCardText(await f.text());
                    }}
                  />
                </label>
                <Button size="sm" variant="primary" onClick={handleParseGradeCard}>
                  Parse &amp; Save Grade Card
                </Button>
              </div>
            </Card>

            {/* Manual Semester Entry */}
            <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-3">
              <h3 className="font-display text-sm uppercase text-[var(--text)]">Manual Semester Entry</h3>
              <form onSubmit={handleSaveManualPastSem} className="grid grid-cols-3 gap-2 items-end">
                <Input
                  label="SGPA (0–10)"
                  type="number"
                  step="0.01"
                  min={0}
                  max={10}
                  value={manualPastForm.sgpa}
                  onChange={(e) => setManualPastForm((p) => ({ ...p, sgpa: e.target.value }))}
                  required
                />
                <Input
                  label="Credits"
                  type="number"
                  min={1}
                  max={40}
                  value={manualPastForm.credits}
                  onChange={(e) => setManualPastForm((p) => ({ ...p, credits: e.target.value }))}
                  required
                />
                <Button type="submit" variant="outline" size="md">Save Sem {gradeEntrySem}</Button>
              </form>

              <div className="divide-y divide-[var(--border)] border border-[var(--border)]">
                {pastSemesters.length === 0 ? (
                  <div className="p-3 text-xs font-mono text-[var(--text-subtle)]">No past semesters entered yet.</div>
                ) : (
                  pastSemesters.map((s) => (
                    <div key={s.semester} className="px-3 py-2 flex items-center justify-between text-xs font-mono bg-[var(--bg)]">
                      <span>Sem {s.semester} · {s.credits} cr · <strong>{s.sgpa.toFixed(2)} SGPA</strong></span>
                      <button type="button" onClick={() => setPastSemesters((p) => p.filter((x) => x.semester !== s.semester))} className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Quick View of Grades in All Subjects Across All Semesters */}
          <Card padding="none" className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-muted)] flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm uppercase text-[var(--text)]">
                All Subjects Grade Quick View ({allSubjectGrades.length})
              </h3>
              <select
                value={quickGradeFilterSem}
                onChange={(e) => setQuickGradeFilterSem(e.target.value)}
                className="h-8 px-2 font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)]"
              >
                <option value="ALL">All Semesters</option>
                {Array.from({ length: config.currentSem }, (_, i) => i + 1).map((s) => (
                  <option key={s} value={String(s)}>Semester {s}</option>
                ))}
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[var(--bg)] border-b border-[var(--border)] font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 px-4">Sem</th>
                    <th className="py-2.5 px-4">Code</th>
                    <th className="py-2.5 px-4">Subject</th>
                    <th className="py-2.5 px-4 text-right">Credits</th>
                    <th className="py-2.5 px-4 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] font-mono">
                  {allSubjectGrades.map((row, i) => (
                    <tr key={`${row.semester}-${row.code}-${i}`} className="hover:bg-[var(--surface-muted)]/50">
                      <td className="py-2.5 px-4 text-[var(--text-muted)]">S{row.semester}</td>
                      <td className="py-2.5 px-4 font-bold text-[var(--text)]">{row.code}</td>
                      <td className="py-2.5 px-4 font-sans text-[var(--text)]">{row.name}</td>
                      <td className="py-2.5 px-4 text-right text-[var(--text-muted)]">{row.credits}</td>
                      <td className="py-2.5 px-4 text-right font-bold text-[var(--text)]">{row.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
