'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Lock,
  Plus,
  RefreshCw,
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
  CURRICULUM_TEMPLATES,
  GeneratedPrepSession,
  generatePersonalizedPrepSchedule,
  getGradeForMarks,
  getSchemeCoursesForSemester,
  optimizeSeeForTargetSgpa,
  parseGradeCardText,
  PastSemesterRecord,
  PersonalBlock,
  PlannerCourse,
  PrepWeightingMode,
} from '@/lib/study-planner-data';

const DEFAULT_CONFIG: AcademicProfileConfig = {
  college: '',
  department: 'CSE',
  startYear: 2024,
  endYear: 2028,
  currentSem: 5,
  targetCgpa: 9.0,
  creditPattern: 'CIE (50) + SEE (50)',
  semStartDate: '',
  semEndDate: '',
};

type PlannerTab = 'syllabus' | 'calculator' | 'timetable' | 'grades' | 'advance';

interface SavedPlannerPayload {
  config: AcademicProfileConfig;
  activeTab: PlannerTab;
  syllabusSourceLabel: string;
  onlineReferences: Array<{ title: string; url: string }>;
  courses: PlannerCourse[];
  lastSemesterCourses: PlannerCourse[];
  classSlots: ClassSlot[];
  personalBlocks: PersonalBlock[];
  prepSchedule: GeneratedPrepSession[];
  prepWeighting: PrepWeightingMode;
  excludedDays: string[];
  pastSemesters: PastSemesterRecord[];
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

const GREYED_PREVIEW_ROWS = [
  { date: 'Day 1', slot: '07:00 – 08:30', code: 'CORE-4CR', name: 'Highest-Credit Core Course', note: '4 cr · Exam proximity' },
  { date: 'Day 1', slot: '20:00 – 21:30', code: 'CIE-GAP', name: 'Lowest-CIE Subject Drill', note: '3 cr · Free evening slot' },
  { date: 'Day 2', slot: '17:30 – 19:00', code: 'ELEC-3CR', name: 'Elective Revision Block', note: '3 cr · Outside class hours' },
];

export default function StudyPlannerPage() {
  const { toast } = useToast();
  const [storageKey, setStorageKey] = useState('mergegrid_study_ungated_guest');
  const [hydrated, setHydrated] = useState(false);

  const [config, setConfig] = useState<AcademicProfileConfig>(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState<PlannerTab>('syllabus');

  // Courses & Syllabus state (standalone, no forced lock)
  const [fetchingSyllabus, setFetchingSyllabus] = useState(false);
  const [fetchReturnedEmpty, setFetchReturnedEmpty] = useState(false);
  const [syllabusSourceLabel, setSyllabusSourceLabel] = useState('');
  const [onlineReferences, setOnlineReferences] = useState<Array<{ title: string; url: string }>>([]);
  const [syllabusMessage, setSyllabusMessage] = useState<string | null>(null);
  const [courses, setCourses] = useState<PlannerCourse[]>([]);
  const [lastSemesterCourses, setLastSemesterCourses] = useState<PlannerCourse[]>([]);
  const [newCourseForm, setNewCourseForm] = useState({ code: '', name: '', credits: '3', isElective: false });

  // Timetables & Personalized Prep Schedule
  const [classSlots, setClassSlots] = useState<ClassSlot[]>([]);
  const [personalBlocks, setPersonalBlocks] = useState<PersonalBlock[]>([]);
  const [prepSchedule, setPrepSchedule] = useState<GeneratedPrepSession[]>([]);
  const [prepWeighting, setPrepWeighting] = useState<PrepWeightingMode>('balanced');
  const [excludedDays, setExcludedDays] = useState<string[]>([]);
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

  // Past Semesters & Grade Cards (standalone anytime)
  const [pastSemesters, setPastSemesters] = useState<PastSemesterRecord[]>([]);
  const [gradeEntrySem, setGradeEntrySem] = useState<number>(1);
  const [gradeCardText, setGradeCardText] = useState('');
  const [manualPastForm, setManualPastForm] = useState({ sgpa: '', credits: '20' });
  const [quickGradeFilterSem, setQuickGradeFilterSem] = useState<string>('ALL');

  // Focus timer
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      let key = 'mergegrid_study_ungated_guest';
      let profileCollege = '';
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user?.id) {
          key = `mergegrid_study_ungated_${user.id}`;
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
            setConfig((p) => ({ ...p, college: profileCollege }));
          }
          if (parsed.activeTab) setActiveTab(parsed.activeTab);
          if (typeof parsed.syllabusSourceLabel === 'string') setSyllabusSourceLabel(parsed.syllabusSourceLabel);
          if (Array.isArray(parsed.onlineReferences)) setOnlineReferences(parsed.onlineReferences);
          if (Array.isArray(parsed.courses)) setCourses(parsed.courses);
          if (Array.isArray(parsed.lastSemesterCourses)) setLastSemesterCourses(parsed.lastSemesterCourses);
          if (Array.isArray(parsed.classSlots)) setClassSlots(parsed.classSlots);
          if (Array.isArray(parsed.personalBlocks)) setPersonalBlocks(parsed.personalBlocks);
          if (Array.isArray(parsed.prepSchedule)) setPrepSchedule(parsed.prepSchedule);
          if (parsed.prepWeighting) setPrepWeighting(parsed.prepWeighting);
          if (Array.isArray(parsed.excludedDays)) setExcludedDays(parsed.excludedDays);
          if (Array.isArray(parsed.pastSemesters)) setPastSemesters(parsed.pastSemesters);
        } else if (profileCollege) {
          setConfig((p) => ({ ...p, college: profileCollege }));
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

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: SavedPlannerPayload = {
        config,
        activeTab,
        syllabusSourceLabel,
        onlineReferences,
        courses,
        lastSemesterCourses,
        classSlots,
        personalBlocks,
        prepSchedule,
        prepWeighting,
        excludedDays,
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
    activeTab,
    syllabusSourceLabel,
    onlineReferences,
    courses,
    lastSemesterCourses,
    classSlots,
    personalBlocks,
    prepSchedule,
    prepWeighting,
    excludedDays,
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

  // ONLY the generated prep schedule is gated on having both courses and timetable/dates
  const hasCoursesForSchedule = includedCourses.length > 0;
  const hasTimetableForSchedule =
    classSlots.length > 0 ||
    personalBlocks.length > 0 ||
    Boolean(config.semStartDate) ||
    Boolean(config.semEndDate) ||
    includedCourses.some((c) => Boolean(c.examDate));
  const prepScheduleUnlocked = hasCoursesForSchedule && hasTimetableForSchedule;

  const semesterDuration = useMemo(() => {
    if (!config.semStartDate || !config.semEndDate) return null;
    const startMs = Date.parse(`${config.semStartDate}T00:00:00`);
    const endMs = Date.parse(`${config.semEndDate}T23:59:59`);
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) return null;
    const totalDays = Math.ceil((endMs - startMs) / 86400000);
    const nowMs = Date.now();
    const daysRemaining = Math.max(0, Math.ceil((endMs - nowMs) / 86400000));
    return { totalDays, daysRemaining, weeks: Math.ceil(totalDays / 7), hasEnded: nowMs > endMs };
  }, [config.semStartDate, config.semEndDate]);

  const allSubjectGrades = useMemo(() => {
    const rows: Array<{
      semester: number;
      code: string;
      name: string;
      credits: number;
      grade: string;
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
        isCurrent: true,
      });
    }

    if (quickGradeFilterSem === 'ALL') return rows;
    return rows.filter((r) => String(r.semester) === quickGradeFilterSem);
  }, [pastSemesters, includedCourses, config.currentSem, quickGradeFilterSem]);

  const handleFetchOnlineSyllabus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.college.trim() || !config.department.trim()) {
      toast({ type: 'error', title: 'Enter college name and department first' });
      return;
    }

    setFetchingSyllabus(true);
    setFetchReturnedEmpty(false);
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
          creditPattern: config.creditPattern,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFetchReturnedEmpty(true);
        setSyllabusMessage(data?.error || 'Auto-fetch failed. Copy last semester or pick a template below.');
        return;
      }

      setSyllabusSourceLabel(data.sourceLabel || 'Syllabus Lookup');
      setOnlineReferences(Array.isArray(data.onlineReferences) ? data.onlineReferences : []);
      setSyllabusMessage(data.message || null);

      if (Array.isArray(data.courses) && data.courses.length > 0) {
        setCourses(data.courses as PlannerCourse[]);
        setFetchReturnedEmpty(false);
        toast({
          type: 'success',
          title: `Loaded ${data.courses.length} courses for Sem ${config.currentSem}`,
        });
      } else {
        setFetchReturnedEmpty(true);
      }
    } catch {
      setFetchReturnedEmpty(true);
      setSyllabusMessage('Network error during syllabus lookup. Copy last semester, pick a template, or add manually.');
    } finally {
      setFetchingSyllabus(false);
    }
  };

  const handleCopyLastSemester = () => {
    if (lastSemesterCourses.length === 0) {
      toast({ type: 'info', title: 'No previous semester course list stored yet' });
      return;
    }
    const cloned = lastSemesterCourses.map((c, idx) => ({
      ...c,
      id: `copied-${config.currentSem}-${idx}-${Date.now()}`,
      cie: 0,
      see: c.credits <= 2 ? 45 : 40,
      examDate: '',
      attendedClasses: 0,
      totalClasses: 0,
      ciePattern: config.creditPattern || c.ciePattern,
    }));
    setCourses(cloned);
    setFetchReturnedEmpty(false);
    setSyllabusSourceLabel(`Copied from previous semester (${cloned.length} courses)`);
    toast({ type: 'success', title: `Copied ${cloned.length} courses from last semester` });
  };

  const handleApplyTemplate = (templateId: string) => {
    const tpl = CURRICULUM_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const cloned = tpl.courses.map((c, idx) => ({
      ...c,
      id: `${tpl.id}-${idx}-${Date.now()}`,
      ciePattern: config.creditPattern || c.ciePattern,
    }));
    setCourses(cloned);
    setFetchReturnedEmpty(false);
    setSyllabusSourceLabel(`Template: ${tpl.label}`);
    toast({ type: 'success', title: `Applied template: ${tpl.label}` });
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
      ciePattern: config.creditPattern || 'CIE (50) + SEE (50)',
      cie: 0,
      see: credits <= 2 ? 45 : 40,
      isElective: newCourseForm.isElective,
      included: true,
      examDate: '',
      attendedClasses: 0,
      totalClasses: 0,
      desc: newCourseForm.isElective ? 'Elective course' : 'Core course',
      resources: [],
    };
    setCourses((prev) => [...prev, item]);
    setNewCourseForm({ code: '', name: '', credits: '3', isElective: false });
  };

  const handleRegenerateWeek = (weekIdx: number) => {
    const freshWeek = generatePersonalizedPrepSchedule(
      courses,
      config.semStartDate,
      config.semEndDate,
      classSlots,
      personalBlocks,
      { weighting: prepWeighting, excludedDays, weekIndex: weekIdx }
    );
    setPrepSchedule((prev) => {
      const otherWeeks = prev.filter((s) => s.weekIndex !== weekIdx);
      const completedKeys = new Set(
        prev.filter((s) => s.weekIndex === weekIdx && s.done).map((s) => `${s.date}|${s.slot}`)
      );
      const mergedWeek = freshWeek.map((s) => ({
        ...s,
        done: completedKeys.has(`${s.date}|${s.slot}`),
      }));
      return [...otherWeeks, ...mergedWeek].sort((a, b) => a.date.localeCompare(b.date) || a.slot.localeCompare(b.slot));
    });
    toast({
      type: 'success',
      title: `Regenerated Week ${weekIdx + 1} (${freshWeek.length} blocks)`,
      message: `Weighting: ${prepWeighting}${excludedDays.length ? ` · Excluded: ${excludedDays.join(', ')}` : ''}`,
    });
  };

  const handleApproveAdvanceSemester = () => {
    const subjectsArchive = includedCourses.map((c) => {
      const g = getGradeForMarks(Math.min(100, c.cie + c.see));
      return { code: c.code, name: c.name, credits: c.credits, grade: g.letter, gp: g.gp };
    });

    if (includedCourses.length > 0) {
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
      setLastSemesterCourses(courses);
    }

    const nextSem = Math.min(totalSemesters, config.currentSem + 1);
    const nextScheme = getSchemeCoursesForSemester(
      config.college,
      config.department,
      nextSem,
      config.creditPattern
    );

    setConfig((prev) => ({
      ...prev,
      currentSem: nextSem,
      semStartDate: '',
      semEndDate: '',
    }));

    if (nextScheme.found) {
      setCourses(nextScheme.courses);
      setSyllabusSourceLabel(`Auto-prefilled: ${nextScheme.label}`);
      setFetchReturnedEmpty(false);
    } else if (courses.length > 0) {
      // Carry forward credit/course pattern structure from same scheme rather than blanking out
      setCourses(
        courses.map((c, idx) => ({
          ...c,
          id: `sem${nextSem}-${idx}-${Date.now()}`,
          cie: 0,
          see: c.credits <= 2 ? 45 : 40,
          examDate: '',
          attendedClasses: 0,
          totalClasses: 0,
          ciePattern: config.creditPattern || c.ciePattern,
        }))
      );
      setSyllabusSourceLabel(`Pre-filled from Sem ${config.currentSem} pattern (rename subjects as needed)`);
    }

    setPrepSchedule([]);
    setActiveTab('calculator');
    toast({
      type: 'success',
      title: `Advanced to Semester ${nextSem}`,
      message: nextScheme.found
        ? `Pre-filled ${nextScheme.courses.length} courses from ${nextScheme.label} with your saved college/department/credit pattern.`
        : 'Preserved your college, department, and credit pattern into the next semester.',
    });
  };

  const handleParseGradeCard = () => {
    const parsed = parseGradeCardText(gradeCardText);
    if (parsed.subjects.length === 0) {
      toast({
        type: 'error',
        title: 'Could not parse grade card lines',
        message: 'Format: CODE, Subject Name, Credits, Grade (or Marks)',
      });
      return;
    }
    setPastSemesters((prev) =>
      [...prev.filter((p) => p.semester !== gradeEntrySem), { semester: gradeEntrySem, sgpa: parsed.sgpa, credits: parsed.credits, subjects: parsed.subjects }].sort(
        (a, b) => a.semester - b.semester
      )
    );
    setGradeCardText('');
    toast({ type: 'success', title: `Imported Sem ${gradeEntrySem} (${parsed.subjects.length} subjects · ${parsed.sgpa.toFixed(2)} SGPA)` });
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
    toast({ type: 'success', title: `Saved Sem ${gradeEntrySem} (${sgpa.toFixed(2)} SGPA)` });
  };

  const handleExportRecord = () => {
    const blob = new Blob(
      [JSON.stringify({ config, pastSemesters, currentCourses: includedCourses, currentSemesterStats: semStats, cumulativeCgpa: cgpaStats }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mergegrid-academic-record-sem${config.currentSem}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navTabs: Array<{ id: PlannerTab; label: string; hint: string }> = [
    { id: 'syllabus', label: 'Syllabus & Courses', hint: `${includedCourses.length} active` },
    { id: 'calculator', label: 'GPA Calculator', hint: `${semStats.sgpa.toFixed(2)} SGPA` },
    { id: 'timetable', label: 'Timetables & Prep', hint: prepScheduleUnlocked ? `${prepSchedule.length} blocks` : 'Prep gated' },
    { id: 'grades', label: 'Grade Cards & CGPA', hint: `${pastSemesters.length} sems` },
    { id: 'advance', label: 'Advance Semester', hint: `Sem ${config.currentSem}` },
  ];

  const weekIndices = useMemo(() => {
    const set = new Set(prepSchedule.map((s) => s.weekIndex));
    if (set.size === 0) return [0];
    return Array.from(set).sort((a, b) => a - b);
  }, [prepSchedule]);

  return (
    <div className="space-y-6">
      {/* Header + Inline Focus Timer */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)] mb-1">
            {config.college || 'Any College'} · {config.department || 'Dept'} · {config.startYear}–{config.endYear} · Sem {config.currentSem}/{totalSemesters} · {config.creditPattern}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl text-[var(--text)]">
            Study &amp; CGPA Planner
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Every tool works standalone. Only the personalized prep schedule waits for both courses and timetable inputs.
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

      {/* Standalone Workspace Tabs (Zero linear locks) */}
      <nav aria-label="Study planner sections" className="grid grid-cols-2 sm:grid-cols-5 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
        {navTabs.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`p-3 text-left transition-colors cursor-pointer ${
                isActive ? 'bg-[var(--text)] text-[var(--bg)]' : 'hover:bg-[var(--surface-muted)]'
              }`}
            >
              <div className={`font-mono text-[10px] uppercase tracking-wider ${isActive ? 'text-[var(--bg)]/80' : 'text-[var(--text-subtle)]'}`}>
                {t.hint}
              </div>
              <div className="text-xs font-semibold truncate">{t.label}</div>
            </button>
          );
        })}
      </nav>

      {/* ============================================================
          TAB 1: SYLLABUS & COURSES (STANDALONE)
      ============================================================ */}
      {activeTab === 'syllabus' && (
        <div className="space-y-6">
          <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
            <h2 className="font-display text-lg uppercase text-[var(--text)]">
              Academic Scheme &amp; Syllabus Fetch
            </h2>
            <form onSubmit={handleFetchOnlineSyllabus} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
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
              <Input
                label="Credit Pattern"
                placeholder="CIE (50) + SEE (50)"
                value={config.creditPattern}
                onChange={(e) => setConfig((p) => ({ ...p, creditPattern: e.target.value }))}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Start Yr"
                  type="number"
                  value={config.startYear}
                  onChange={(e) => setConfig((p) => ({ ...p, startYear: Number(e.target.value) || 2024 }))}
                />
                <Input
                  label="End Yr"
                  type="number"
                  value={config.endYear}
                  onChange={(e) => setConfig((p) => ({ ...p, endYear: Number(e.target.value) || 2028 }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text)] mb-1.5">Current Sem</label>
                <select
                  value={config.currentSem}
                  onChange={(e) => setConfig((p) => ({ ...p, currentSem: Number(e.target.value) || 1 }))}
                  className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--text)] font-mono"
                >
                  {Array.from({ length: totalSemesters }, (_, i) => i + 1).map((s) => (
                    <option key={s} value={s}>Sem {s}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {syllabusSourceLabel ? `Active source: ${syllabusSourceLabel}` : 'College, department, and credit pattern persist across semester advances.'}
                </span>
                <Button type="submit" variant="primary" loading={fetchingSyllabus} icon={<Search className="w-3.5 h-3.5" />}>
                  {fetchingSyllabus ? 'Fetching...' : 'Fetch Online Syllabus'}
                </Button>
              </div>
            </form>

            {/* Fallback Recovery Bar: Copy Last Sem + Template Picker */}
            {(fetchReturnedEmpty || courses.length === 0) && (
              <div className="p-4 border border-[var(--border-strong)] bg-[var(--bg)] space-y-3">
                <p className="text-xs text-[var(--text)] font-medium">
                  {syllabusMessage || 'Quick-start your course list with one click before falling back to manual entry:'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {lastSemesterCourses.length > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleCopyLastSemester}
                      className="bg-[var(--text)] text-[var(--bg)] border-[var(--text)]"
                      icon={<Copy className="w-3.5 h-3.5" />}
                    >
                      Copy Last Semester&apos;s Course List ({lastSemesterCourses.length})
                    </Button>
                  )}
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) handleApplyTemplate(e.target.value);
                    }}
                    className="h-8 px-3 font-mono text-xs border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] rounded-[6px]"
                  >
                    <option value="">Pick a curriculum template…</option>
                    {CURRICULUM_TEMPLATES.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>{tpl.label}</option>
                    ))}
                  </select>
                </div>
                {onlineReferences.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {onlineReferences.map((ref) => (
                      <a
                        key={ref.url}
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] px-2 py-1 border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                      >
                        {ref.title} <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Courses list + manual add */}
          <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base uppercase text-[var(--text)]">
                Semester {config.currentSem} Courses ({includedCourses.length} included · {semStats.totalCredits} cr)
              </h3>
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) handleApplyTemplate(e.target.value);
                  e.target.value = '';
                }}
                className="h-8 px-2.5 font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)] rounded-[6px]"
              >
                <option value="">Switch / Load Template…</option>
                {CURRICULUM_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>{tpl.label}</option>
                ))}
              </select>
            </div>

            {courses.length > 0 && (
              <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
                {courses.map((c, idx) => (
                  <div key={c.id} className="p-3 flex flex-wrap items-center justify-between gap-3 bg-[var(--bg)]">
                    <label className="flex items-center gap-3 cursor-pointer min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={c.included}
                        onChange={(e) =>
                          setCourses((prev) => prev.map((item, i) => (i === idx ? { ...item, included: e.target.checked } : item)))
                        }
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
                        <div className="font-mono text-[11px] text-[var(--text-subtle)]">{c.credits} cr · {c.ciePattern}</div>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => setCourses((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddCustomCourse} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end pt-2 border-t border-[var(--border)]">
              <Input label="Course Code" placeholder="23CS5PE..." value={newCourseForm.code} onChange={(e) => setNewCourseForm((p) => ({ ...p, code: e.target.value }))} />
              <div className="sm:col-span-2">
                <Input label="Course Title" placeholder="Cloud Computing" value={newCourseForm.name} onChange={(e) => setNewCourseForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <Input label="Credits" type="number" min={1} max={10} value={newCourseForm.credits} onChange={(e) => setNewCourseForm((p) => ({ ...p, credits: e.target.value }))} />
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)] cursor-pointer">
                  <input type="checkbox" checked={newCourseForm.isElective} onChange={(e) => setNewCourseForm((p) => ({ ...p, isElective: e.target.checked }))} className="accent-[var(--text)]" />
                  Elective
                </label>
                <Button type="submit" variant="outline" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>Add</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* ============================================================
          TAB 2: GPA CALCULATOR (STANDALONE — ZERO PRIOR LOCKS)
      ============================================================ */}
      {activeTab === 'calculator' && (
        <div className="space-y-4">
          {includedCourses.length === 0 ? (
            <Card className="p-6 border border-[var(--border)] bg-[var(--surface)] space-y-4">
              <h2 className="font-display text-lg uppercase text-[var(--text)]">Standalone GPA Calculator</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Load any curriculum template or add a course right here — no syllabus fetch required.
              </p>
              <div className="flex flex-wrap gap-2">
                {CURRICULUM_TEMPLATES.map((tpl) => (
                  <Button key={tpl.id} size="sm" variant="outline" onClick={() => handleApplyTemplate(tpl.id)}>
                    {tpl.label}
                  </Button>
                ))}
              </div>
              <form onSubmit={handleAddCustomCourse} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end pt-2 border-t border-[var(--border)]">
                <Input label="Code" placeholder="CS101" value={newCourseForm.code} onChange={(e) => setNewCourseForm((p) => ({ ...p, code: e.target.value }))} required />
                <Input label="Course Name" placeholder="Algorithms" value={newCourseForm.name} onChange={(e) => setNewCourseForm((p) => ({ ...p, name: e.target.value }))} required />
                <Input label="Credits" type="number" min={1} max={10} value={newCourseForm.credits} onChange={(e) => setNewCourseForm((p) => ({ ...p, credits: e.target.value }))} required />
                <Button type="submit" variant="primary" size="md">Add Course</Button>
              </form>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
                <div className="p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Credits</p>
                  <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1">{semStats.totalCredits}</p>
                </div>
                <div className="p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Sem {config.currentSem} SGPA</p>
                  <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">{semStats.sgpa.toFixed(2)}</p>
                </div>
                <div className="p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Projected CGPA</p>
                  <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
                    {cgpaStats.combinedCredits > 0 ? cgpaStats.projectedCgpa.toFixed(2) : '—'}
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
                <Button size="sm" variant="ghost" onClick={() => setCourses((prev) => prev.map((c) => ({ ...c, cie: 0 })))} icon={<RotateCcw className="w-3.5 h-3.5" />}>
                  Reset CIE
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    const target = requiredSgpa !== null ? Math.min(10, Math.max(semStats.sgpa, requiredSgpa)) : config.targetCgpa;
                    setCourses(optimizeSeeForTargetSgpa(courses, target));
                  }}
                >
                  Optimize SEE for {config.targetCgpa.toFixed(2)} Target
                </Button>
              </div>

              <Card padding="none" className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] table-fixed text-left text-xs border-collapse">
                    <thead className="bg-[var(--bg)] border-b border-[var(--border)] font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      <tr>
                        <th className="py-2.5 px-3">Course</th>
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
                              <div className="font-mono text-[10px] text-[var(--text-subtle)]">{c.code} · {c.credits} cr</div>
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
            </>
          )}
        </div>
      )}

      {/* ============================================================
          TAB 3: TIMETABLES (STANDALONE) + PREP SCHEDULE (ONLY THIS GATED)
      ============================================================ */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          {/* Semester & Exam Dates (standalone) */}
          <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg uppercase text-[var(--text)]">Semester &amp; Exam Dates</h2>
              {semesterDuration && (
                <div className="font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-[var(--text)]">
                  <Calendar className="w-3.5 h-3.5 inline mr-1.5" />
                  {semesterDuration.totalDays}d total · <strong>{semesterDuration.daysRemaining}d left</strong>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Semester Start Date" type="date" value={config.semStartDate} onChange={(e) => setConfig((p) => ({ ...p, semStartDate: e.target.value }))} />
              <Input label="Last Exam / Semester End Date" type="date" value={config.semEndDate} onChange={(e) => setConfig((p) => ({ ...p, semEndDate: e.target.value }))} />
            </div>

            {includedCourses.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-[var(--border)]">
                {includedCourses.map((c) => (
                  <div key={c.id} className="p-2.5 border border-[var(--border)] bg-[var(--bg)] flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[var(--text)] truncate">{c.code} · {c.name}</span>
                    <input
                      type="date"
                      value={c.examDate}
                      onChange={(e) => setCourses((prev) => prev.map((x) => (x.id === c.id ? { ...x, examDate: e.target.value } : x)))}
                      className="h-7 px-1.5 font-mono text-[11px] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
                    />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Class & Personal Timetables (standalone) */}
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
                <select value={newClassForm.day} onChange={(e) => setNewClassForm((p) => ({ ...p, day: e.target.value as ClassSlot['day'] }))} className="h-9 px-2 font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)]">
                  {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const).map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <Input type="time" value={newClassForm.startTime} onChange={(e) => setNewClassForm((p) => ({ ...p, startTime: e.target.value }))} />
                <Input type="time" value={newClassForm.endTime} onChange={(e) => setNewClassForm((p) => ({ ...p, endTime: e.target.value }))} />
                <div className="flex gap-1">
                  <Input placeholder="Code" value={newClassForm.subjectCode} onChange={(e) => setNewClassForm((p) => ({ ...p, subjectCode: e.target.value }))} />
                  <Button type="submit" size="sm" variant="outline">+</Button>
                </div>
              </form>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] max-h-40 overflow-y-auto">
                {classSlots.length === 0 ? (
                  <div className="p-3 text-xs font-mono text-[var(--text-subtle)]">No class slots added yet.</div>
                ) : (
                  classSlots.map((cs) => (
                    <div key={cs.id} className="px-3 py-2 flex items-center justify-between text-xs font-mono bg-[var(--bg)]">
                      <span>{cs.day} · {cs.startTime}–{cs.endTime} · <strong>{cs.subjectCode}</strong></span>
                      <button type="button" onClick={() => setClassSlots((p) => p.filter((x) => x.id !== cs.id))} className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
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
                <select value={newPersonalForm.day} onChange={(e) => setNewPersonalForm((p) => ({ ...p, day: e.target.value as PersonalBlock['day'] }))} className="h-9 px-2 font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)]">
                  {(['Daily', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <Input type="time" value={newPersonalForm.startTime} onChange={(e) => setNewPersonalForm((p) => ({ ...p, startTime: e.target.value }))} />
                <Input type="time" value={newPersonalForm.endTime} onChange={(e) => setNewPersonalForm((p) => ({ ...p, endTime: e.target.value }))} />
                <div className="flex gap-1">
                  <Input placeholder="Commute" value={newPersonalForm.label} onChange={(e) => setNewPersonalForm((p) => ({ ...p, label: e.target.value }))} />
                  <Button type="submit" size="sm" variant="outline">+</Button>
                </div>
              </form>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] max-h-40 overflow-y-auto">
                {personalBlocks.length === 0 ? (
                  <div className="p-3 text-xs font-mono text-[var(--text-subtle)]">No personal blocks added yet.</div>
                ) : (
                  personalBlocks.map((pb) => (
                    <div key={pb.id} className="px-3 py-2 flex items-center justify-between text-xs font-mono bg-[var(--bg)]">
                      <span>{pb.day} · {pb.startTime}–{pb.endTime} · {pb.label}</span>
                      <button type="button" onClick={() => setPersonalBlocks((p) => p.filter((x) => x.id !== pb.id))} className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* GENERATED PREP SCHEDULE — THE ONLY GATED PANEL (WITH GREYED PREVIEW WHEN LOCKED) */}
          <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base uppercase text-[var(--text)] flex items-center gap-2">
                  {!prepScheduleUnlocked && <Lock className="w-4 h-4 text-[var(--text-muted)]" />}
                  Personalized Study Schedule ({prepSchedule.length} blocks)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Requires both courses and at least one timetable block or exam date.
                </p>
              </div>
              {prepScheduleUnlocked && (
                <Button size="sm" variant="primary" onClick={() => handleRegenerateWeek(0)} icon={<RefreshCw className="w-3.5 h-3.5" />}>
                  {prepSchedule.length === 0 ? 'Generate Week 1' : 'Regenerate Week 1'}
                </Button>
              )}
            </div>

            {!prepScheduleUnlocked ? (
              <div className="space-y-3">
                <div className="p-3 border border-[var(--border-strong)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[var(--text)]">
                    Missing to unlock:{' '}
                    {!hasCoursesForSchedule && <strong>1+ course</strong>}
                    {!hasCoursesForSchedule && !hasTimetableForSchedule && ' and '}
                    {!hasTimetableForSchedule && <strong>1+ timetable block or exam date</strong>}
                  </span>
                  {!hasCoursesForSchedule && (
                    <Button size="sm" variant="outline" onClick={() => setActiveTab('syllabus')}>
                      Add Courses
                    </Button>
                  )}
                </div>

                {/* Greyed Preview of What's Inside */}
                <div aria-hidden="true" className="opacity-45 pointer-events-none select-none border border-[var(--border)] divide-y divide-[var(--border)]">
                  {GREYED_PREVIEW_ROWS.map((row, idx) => (
                    <div key={idx} className="p-3 bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-[var(--text-muted)]">{row.date} · {row.slot}</span>
                        <span className="font-mono font-bold text-[var(--text)]">{row.code}</span>
                        <span className="text-[var(--text)]">{row.name}</span>
                        <span className="font-mono text-[10px] text-[var(--text-subtle)]">{row.note}</span>
                      </div>
                      <span className="font-mono text-[10px] px-2 py-0.5 border border-[var(--border)]">Mark Done</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* In-place Repair Controls: Weighting + Excluded Days + Single-Week Regenerate */}
                <div className="p-3 border border-[var(--border)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Weighting:</span>
                    <select
                      value={prepWeighting}
                      onChange={(e) => setPrepWeighting(e.target.value as PrepWeightingMode)}
                      className="h-8 px-2 font-mono text-xs border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
                    >
                      <option value="balanced">Balanced (Exam + Credits + CIE)</option>
                      <option value="exam-first">Nearest Exam First</option>
                      <option value="credit-heavy">Highest Credits First</option>
                      <option value="cie-gap">Lowest CIE First</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <span className="font-mono text-[10px] uppercase text-[var(--text-muted)] mr-1">Exclude:</span>
                    {WEEKDAYS.map((day) => {
                      const active = excludedDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            setExcludedDays((prev) =>
                              prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
                            )
                          }
                          className={`px-2 py-1 font-mono text-[10px] border cursor-pointer ${
                            active
                              ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--text)]'
                              : 'bg-[var(--surface)] text-[var(--text-muted)] border-[var(--border)]'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {weekIndices.map((wIdx) => {
                  const weekRows = prepSchedule.filter((s) => s.weekIndex === wIdx);
                  return (
                    <div key={wIdx} className="border border-[var(--border)]">
                      <div className="px-3 py-2 bg-[var(--surface-muted)] border-b border-[var(--border)] flex items-center justify-between">
                        <span className="font-mono text-xs font-bold uppercase text-[var(--text)]">
                          Week {wIdx + 1} ({weekRows.length} blocks)
                        </span>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleRegenerateWeek(wIdx)} className="h-7 text-xs" icon={<RefreshCw className="w-3 h-3" />}>
                            Regenerate Week {wIdx + 1}
                          </Button>
                          {wIdx === weekIndices[weekIndices.length - 1] && (
                            <Button size="sm" variant="outline" onClick={() => handleRegenerateWeek(wIdx + 1)} className="h-7 text-xs" icon={<Plus className="w-3 h-3" />}>
                              Add Week {wIdx + 2}
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="divide-y divide-[var(--border)]">
                        {weekRows.map((item) => (
                          <div key={item.id} className="p-3 bg-[var(--bg)] flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-[var(--text-muted)]">{item.date} ({item.dayName}) · {item.slot}</span>
                              <select
                                value={item.subjectCode}
                                onChange={(e) => {
                                  const nextCourse = includedCourses.find((c) => c.code === e.target.value);
                                  if (!nextCourse) return;
                                  setPrepSchedule((prev) =>
                                    prev.map((s) =>
                                      s.id === item.id
                                        ? { ...s, subjectCode: nextCourse.code, subjectName: nextCourse.name }
                                        : s
                                    )
                                  );
                                }}
                                className="h-7 px-1.5 font-mono text-xs font-bold border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
                              >
                                {includedCourses.map((c) => (
                                  <option key={c.id} value={c.code}>{c.code} · {c.name}</option>
                                ))}
                              </select>
                              <span className="font-mono text-[10px] text-[var(--text-subtle)]">{item.priorityNote}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setPrepSchedule((prev) => prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))}
                                className={item.done ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--text)] h-7 text-xs' : 'h-7 text-xs'}
                              >
                                {item.done ? 'Done' : 'Mark Done'}
                              </Button>
                              <button type="button" onClick={() => setPrepSchedule((prev) => prev.filter((x) => x.id !== item.id))} className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] p-1 cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ============================================================
          TAB 4: GRADE CARDS & CGPA MONITOR (STANDALONE)
      ============================================================ */}
      {activeTab === 'grades' && (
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
            <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm uppercase text-[var(--text)]">Import Grade Card</h3>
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
                placeholder={'23CS3PCDSC, Data Structures, 4, O\n23CS3PCOPS, Operating Systems, 3, A+'}
                value={gradeCardText}
                onChange={(e) => setGradeCardText(e.target.value)}
                className="w-full p-2.5 font-mono text-xs border border-[var(--border-strong)] rounded-[6px] bg-[var(--bg)] text-[var(--text)]"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-mono border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 rounded-[6px] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload .txt/.csv
                  <input type="file" accept=".txt,.csv" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setGradeCardText(await f.text()); }} />
                </label>
                <Button size="sm" variant="primary" onClick={handleParseGradeCard}>Parse &amp; Save</Button>
              </div>
            </Card>

            <Card className="p-5 border border-[var(--border)] bg-[var(--surface)] space-y-3">
              <h3 className="font-display text-sm uppercase text-[var(--text)]">Manual Semester Entry</h3>
              <form onSubmit={handleSaveManualPastSem} className="grid grid-cols-3 gap-2 items-end">
                <Input label="SGPA (0–10)" type="number" step="0.01" min={0} max={10} value={manualPastForm.sgpa} onChange={(e) => setManualPastForm((p) => ({ ...p, sgpa: e.target.value }))} required />
                <Input label="Credits" type="number" min={1} max={40} value={manualPastForm.credits} onChange={(e) => setManualPastForm((p) => ({ ...p, credits: e.target.value }))} required />
                <Button type="submit" variant="outline" size="md">Save Sem {gradeEntrySem}</Button>
              </form>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)]">
                {pastSemesters.map((s) => (
                  <div key={s.semester} className="px-3 py-2 flex items-center justify-between text-xs font-mono bg-[var(--bg)]">
                    <span>Sem {s.semester} · {s.credits} cr · <strong>{s.sgpa.toFixed(2)} SGPA</strong></span>
                    <button type="button" onClick={() => setPastSemesters((p) => p.filter((x) => x.semester !== s.semester))} className="text-[var(--text-subtle)] hover:text-[var(--mg-fail)] cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card padding="none" className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-between">
              <h3 className="font-display text-sm uppercase text-[var(--text)]">All Subjects Grade Quick View ({allSubjectGrades.length})</h3>
              <select value={quickGradeFilterSem} onChange={(e) => setQuickGradeFilterSem(e.target.value)} className="h-8 px-2 font-mono text-xs border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)]">
                <option value="ALL">All Semesters</option>
                {Array.from({ length: config.currentSem }, (_, i) => i + 1).map((s) => <option key={s} value={String(s)}>Sem {s}</option>)}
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

      {/* ============================================================
          TAB 5: ADVANCE SEMESTER (PRESERVES SCHEME & PRE-FILLS NEXT SEM)
      ============================================================ */}
      {activeTab === 'advance' && (
        <Card className="p-6 border border-[var(--border)] bg-[var(--surface)] space-y-4 max-w-3xl">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Semester Transition · Preserves College, Department &amp; Credit Pattern
            </p>
            <h2 className="font-display text-xl uppercase text-[var(--text)] mt-1">
              Advance from Sem {config.currentSem} to Sem {Math.min(totalSemesters, config.currentSem + 1)}
            </h2>
          </div>

          <div className="p-4 border border-[var(--border)] bg-[var(--bg)] space-y-1.5 text-xs font-mono">
            <div>College / Dept: <strong>{config.college || 'Custom'} · {config.department}</strong></div>
            <div>Credit Pattern Kept: <strong>{config.creditPattern}</strong></div>
            <div>
              Will Archive: <strong>{includedCourses.length} courses</strong> · <strong>{semStats.totalCredits} cr</strong> · <strong>{semStats.sgpa.toFixed(2)} SGPA</strong>
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Advancing keeps your college, department, academic span, and credit pattern intact, archives Semester {config.currentSem} into Grade Cards &amp; CGPA, and automatically pre-fills Semester {Math.min(totalSemesters, config.currentSem + 1)} courses from your scheme (or carries over your course structure if custom) — landing directly in the GPA Calculator.
          </p>

          <Button variant="primary" onClick={handleApproveAdvanceSemester} icon={<Check className="w-4 h-4" />}>
            Approve &amp; Advance to Sem {Math.min(totalSemesters, config.currentSem + 1)}
          </Button>
        </Card>
      )}
    </div>
  );
}
