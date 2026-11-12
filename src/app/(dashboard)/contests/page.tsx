'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Trophy,
  Users,
  Swords,
  Clock,
  Lock,
  Sparkles,
  Plus,
  Play,
  Flame,
  Check,
  X,
  Target,
  ArrowRight,
  Shield,
  Calendar,
  Trash2,
  AlertTriangle,
  Code2,
  Terminal,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  Info,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Activity,
  Layers,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { curatedProblemsCatalog, Problem } from '@/lib/problems-data';
import { createClient } from '@/lib/supabase/client';
import {
  getAssessmentTestCases,
  evaluateProblemInAssessment,
  computeAssessmentScorecard,
  AssessmentScorecard,
  TestCaseResult,
} from '@/lib/assessment-engine';

export interface GroupMember {
  id: string;
  name: string;
  username: string;
  role: 'leader' | 'member';
  status: 'online' | 'practicing' | 'offline';
  solvedCount: number;
  membershipStatus?: 'active' | 'pending';
}

export interface Group {
  id: string;
  name: string;
  slug: string;
  description: string;
  type: 'friends' | 'official';
  leaderId: string;
  leaderName: string;
  topics: string[];
  members: GroupMember[];
  createdAt: string;
}

export interface Contest {
  id: string;
  title: string;
  description: string;
  presetLevel?: string;
  groupId?: string;
  groupName?: string;
  groupType?: 'friends' | 'official' | 'open';
  createdBy: string;
  createdByName: string;
  targetType: 'all' | 'selected_friends' | 'open_arena';
  invitedMembers: string[];
  durationMinutes: number;
  startTime: string;
  status: 'upcoming' | 'live' | 'ended';
  problemIds: string[];
  problemTitles: string[];
  participantsCount: number;
}

interface OAPreset {
  id: string;
  name: string;
  tagline: string;
  durationMinutes: number;
  problemsCount: number;
  difficultyMix: ('Easy' | 'Medium' | 'Hard')[];
  description: string;
}

const OA_PRESETS: OAPreset[] = [
  {
    id: 'intern_swe',
    name: 'SWE Intern / Junior Assessment',
    tagline: '1 Easy + 1 Medium • 60 Mins',
    durationMinutes: 60,
    problemsCount: 2,
    difficultyMix: ['Easy', 'Medium'],
    description: 'Foundational algorithmic thinking, array operations, hash maps, and two-pointer traversal.',
  },
  {
    id: 'sde1_fullstack',
    name: 'Full-Stack Core SDE Assessment',
    tagline: '1 Easy + 1 Medium + 1 Hard • 75 Mins',
    durationMinutes: 75,
    problemsCount: 3,
    difficultyMix: ['Easy', 'Medium', 'Hard'],
    description: 'Industry-standard assessment balancing basic data structures, sliding window, and dynamic programming.',
  },
  {
    id: 'senior_algorithms',
    name: 'Senior SDE / Algorithms Assessment',
    tagline: '1 Medium + 2 Hard • 90 Mins',
    durationMinutes: 90,
    problemsCount: 3,
    difficultyMix: ['Medium', 'Hard', 'Hard'],
    description: 'High-bar algorithmic screening with graph theory, advanced DP, and constrained binary search.',
  },
  {
    id: 'custom',
    name: 'Custom Assessment Tier',
    tagline: 'Configure constraints manually',
    durationMinutes: 60,
    problemsCount: 3,
    difficultyMix: ['Easy', 'Medium', 'Hard'],
    description: 'Tailor problem difficulty, time limits, and target cohort manually.',
  },
];

export default function ContestsPage() {
  const [activeTab, setActiveTab] = useState<'live' | 'upcoming' | 'ended'>('live');
  const [contests, setContests] = useState<Contest[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('current-user-id');
  const [currentUserName, setCurrentUserName] = useState<string>('Developer');

  // Modal States
  const [showHostContestModal, setShowHostContestModal] = useState(false);
  const [showLeaderRestrictedModal, setShowLeaderRestrictedModal] = useState(false);
  const [restrictedGroupInfo, setRestrictedGroupInfo] = useState<Group | null>(null);

  // Form State
  const [selectedPresetId, setSelectedPresetId] = useState<string>('sde1_fullstack');
  const [contestTitle, setContestTitle] = useState('');
  const [contestDuration, setContestDuration] = useState<number>(75);
  const [contestScope, setContestScope] = useState<'open' | 'group'>('open');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [contestTargetType, setContestTargetType] = useState<'all' | 'selected_friends'>('all');
  const [selectedTargetFriends, setSelectedTargetFriends] = useState<string[]>([]);
  const [selectedProblemCount, setSelectedProblemCount] = useState<number>(3);

  // Proctored Assessment Execution Environment States
  const [activeOAContest, setActiveOAContest] = useState<Contest | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [assessmentQuestions, setAssessmentQuestions] = useState<Problem[]>([]);
  const [assessmentCode, setAssessmentCode] = useState<Record<number, string>>({});
  const [assessmentLanguage, setAssessmentLanguage] = useState<string>('cpp');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(3600);

  // Anti-Cheat Violations & Scoring States (-10 pts per activity detected)
  const [tabViolations, setTabViolations] = useState<number>(0);
  const [aiViolations, setAiViolations] = useState<number>(0);
  const [violationNotice, setViolationNotice] = useState<{
    type: 'tab_switch' | 'ai_paste';
    message: string;
  } | null>(null);
  const [showViolationModal, setShowViolationModal] = useState<boolean>(false);

  // Test Case Evaluation States (2 Visible + 10 Hidden)
  const [visibleResultsMap, setVisibleResultsMap] = useState<Record<number, TestCaseResult[]>>({});
  const [isEvaluatingSample, setIsEvaluatingSample] = useState(false);
  const [assessmentFinished, setAssessmentFinished] = useState<boolean>(false);
  const [finalScorecard, setFinalScorecard] = useState<AssessmentScorecard | null>(null);
  const [workbenchViewTab, setWorkbenchViewTab] = useState<'description' | 'test_cases'>('description');

  const { toast } = useToast();

  // Load real profile, groups, and contests
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('mergegrid_user_profile');
      if (savedProfile) {
        const p = JSON.parse(savedProfile);
        if (p.displayName) setCurrentUserName(p.displayName);
      }

      const savedContests = localStorage.getItem('mergegrid_contests');
      if (savedContests) {
        const parsed = JSON.parse(savedContests);
        if (Array.isArray(parsed)) setContests(parsed);
      }

      const savedGroups = localStorage.getItem('mergegrid_groups');
      if (savedGroups) {
        const parsedG = JSON.parse(savedGroups);
        if (Array.isArray(parsedG)) setGroups(parsedG);
      }
    } catch {
      // Ignore
    }

    async function fetchSupabaseData() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setCurrentUserId(user.id);
          const name =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.user_metadata?.display_name ||
            user.email?.split('@')[0] ||
            'Developer';
          setCurrentUserName(name);
        }

        // Fetch groups
        const { data: dbGroups } = await supabase
          .from('groups')
          .select('*')
          .order('created_at', { ascending: false });

        if (dbGroups && dbGroups.length > 0) {
          const mappedGroups: Group[] = dbGroups.map((g: any) => ({
            id: g.id,
            name: g.name,
            slug: g.slug || g.name.toLowerCase().replace(/\s+/g, '-'),
            description: g.description || '',
            type: g.group_type || 'friends',
            leaderId: g.leader_id || '',
            leaderName: g.leader_id === user?.id ? currentUserName : 'Group Leader',
            topics: g.practice_topics || ['Algorithms'],
            members: [],
            createdAt: g.created_at,
          }));
          setGroups(mappedGroups);
        }
      } catch {
        // Fallback
      }
    }

    fetchSupabaseData();
  }, [currentUserName]);

  // Handle Preset Change
  const handleSelectPreset = (preset: OAPreset) => {
    setSelectedPresetId(preset.id);
    setContestDuration(preset.durationMinutes);
    setSelectedProblemCount(preset.problemsCount);
    if (!contestTitle.trim() || contestTitle.startsWith('Online Assessment')) {
      setContestTitle(`Online Assessment • ${preset.name}`);
    }
  };

  const saveContests = (updated: Contest[]) => {
    setContests(updated);
    try {
      localStorage.setItem('mergegrid_contests', JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  // Delete Contest
  const handleDeleteContest = (contestId: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    const updated = contests.filter((c) => c.id !== contestId);
    saveContests(updated);
    toast({
      type: 'info',
      title: 'Assessment Deleted',
      message: `"${title}" was removed from the arena.`,
    });
  };

  // Select Group handler
  const handleSelectGroup = (groupId: string) => {
    const selectedGroup = groups.find((g) => g.id === groupId);
    if (!selectedGroup) return;

    if (selectedGroup.type === 'official' && selectedGroup.leaderId !== currentUserId) {
      setRestrictedGroupInfo(selectedGroup);
      setShowLeaderRestrictedModal(true);
      setSelectedGroupId('');
      return;
    }

    setSelectedGroupId(groupId);
  };

  // Submit Host Contest Form
  const handleHostContestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestTitle.trim()) {
      toast({ type: 'error', title: 'Assessment title required' });
      return;
    }

    const selectedGroup = contestScope === 'group' ? groups.find((g) => g.id === selectedGroupId) : null;
    if (contestScope === 'group' && !selectedGroup) {
      toast({ type: 'error', title: 'Please select a valid group' });
      return;
    }

    const preset = OA_PRESETS.find((p) => p.id === selectedPresetId) || OA_PRESETS[1];

    // Select questions automatically based on preset constraints
    const easyProblems = curatedProblemsCatalog.filter((p) => p.difficulty === 'Easy');
    const mediumProblems = curatedProblemsCatalog.filter((p) => p.difficulty === 'Medium');
    const hardProblems = curatedProblemsCatalog.filter((p) => p.difficulty === 'Hard');

    const pickedProblems: Problem[] = [];

    preset.difficultyMix.forEach((diff) => {
      let pool = diff === 'Easy' ? easyProblems : diff === 'Medium' ? mediumProblems : hardProblems;
      const unpicked = pool.filter((p) => !pickedProblems.some((picked) => picked.id === p.id));
      if (unpicked.length > 0) {
        pickedProblems.push(unpicked[Math.floor(Math.random() * unpicked.length)]);
      } else {
        pickedProblems.push(curatedProblemsCatalog[Math.floor(Math.random() * curatedProblemsCatalog.length)]);
      }
    });

    const newContest: Contest = {
      id: `contest-${Date.now()}`,
      title: contestTitle.trim(),
      description: `Standard Online Assessment format (${preset.name}) with strict anti-cheat proctoring.`,
      presetLevel: preset.name,
      groupId: selectedGroup?.id,
      groupName: selectedGroup?.name,
      groupType: selectedGroup ? selectedGroup.type : 'open',
      createdBy: currentUserId,
      createdByName: currentUserName,
      targetType: contestScope === 'open' ? 'open_arena' : contestTargetType,
      invitedMembers:
        contestTargetType === 'selected_friends'
          ? selectedTargetFriends
          : selectedGroup?.members.map((m) => m.name) || [],
      durationMinutes: contestDuration,
      startTime: new Date().toISOString(),
      status: 'live',
      problemIds: pickedProblems.map((p) => p.id),
      problemTitles: pickedProblems.map((p) => p.title),
      participantsCount:
        contestScope === 'open'
          ? 1
          : contestTargetType === 'selected_friends'
          ? selectedTargetFriends.length + 1
          : (selectedGroup?.members.length || 0) + 1,
    };

    const updated = [newContest, ...contests];
    saveContests(updated);
    setShowHostContestModal(false);
    setContestTitle('');
    setActiveTab('live');

    toast({
      type: 'success',
      title: 'Assessment Launched! 🚀',
      message: `"${newContest.title}" is now live with proctored test constraints.`,
    });
  };

  // Start Assessment (Proctored Test Mode)
  const handleStartOA = (contest: Contest) => {
    const problems = contest.problemIds
      .map((id) => curatedProblemsCatalog.find((p) => p.id === id))
      .filter((p): p is Problem => !!p);

    if (problems.length === 0) {
      toast({ type: 'error', title: 'Problems not found', message: 'Unable to load contest problems.' });
      return;
    }

    setActiveOAContest(contest);
    setAssessmentQuestions(problems);
    setCurrentQuestionIndex(0);
    setRemainingSeconds(contest.durationMinutes * 60);
    setTabViolations(0);
    setAiViolations(0);
    setViolationNotice(null);
    setShowViolationModal(false);
    setAssessmentFinished(false);
    setFinalScorecard(null);
    setVisibleResultsMap({});
    setWorkbenchViewTab('description');

    // Initial starter code for each problem
    const initialCodeMap: Record<number, string> = {};
    problems.forEach((p, idx) => {
      initialCodeMap[idx] = `// Solution for: ${p.title} (${p.difficulty})\n// Language: C++20 / Assessment Standard\n\n#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    // Implement your algorithmic solution below\n};\n`;
    });
    setAssessmentCode(initialCodeMap);
  };

  // Timer & Tab Switch Detection (Anti-Cheat Proctoring: -10 pts per tab switch)
  useEffect(() => {
    if (!activeOAContest || assessmentFinished) return;

    // Countdown Timer
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitAssessment(true); // Auto-submit when time expires
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Tab Switching Detection (Strict Proctoring: -10 pts deduction)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabViolations((prev) => {
          const next = prev + 1;
          setViolationNotice({
            type: 'tab_switch',
            message: 'Tab switch detected: Assessment window was minimized or changed. A penalty of -10 points has been recorded.',
          });
          setShowViolationModal(true);
          if (next >= 4) {
            // Auto-submit after excessive violations
            setTimeout(() => {
              handleSubmitAssessment(true, true);
            }, 1000);
          }
          return next;
        });
      }
    };

    const handleWindowBlur = () => {
      setTabViolations((prev) => {
        const next = prev + 1;
        setViolationNotice({
          type: 'tab_switch',
          message: 'Window blur detected: Cursor or focus left the active proctored assessment window. -10 points deducted.',
        });
        setShowViolationModal(true);
        if (next >= 4) {
          setTimeout(() => {
            handleSubmitAssessment(true, true);
          }, 1000);
        }
        return next;
      });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [activeOAContest, assessmentFinished, assessmentQuestions, assessmentCode, assessmentLanguage, tabViolations, aiViolations]);

  // Run Real Sandboxed Evaluation on 2 Visible Test Cases
  const handleRunVisibleTests = () => {
    const currentQ = assessmentQuestions[currentQuestionIndex];
    if (!currentQ) return;
    setIsEvaluatingSample(true);

    setTimeout(() => {
      const code = assessmentCode[currentQuestionIndex] || '';
      const evalResult = evaluateProblemInAssessment(currentQ, code, assessmentLanguage);

      const visibleResults = evalResult.results.filter((r) => r.testCase.isVisible);
      setVisibleResultsMap((prev) => ({
        ...prev,
        [currentQuestionIndex]: visibleResults,
      }));

      setIsEvaluatingSample(false);
      setWorkbenchViewTab('test_cases');

      const passedVisible = visibleResults.filter((r) => r.passed).length;
      if (passedVisible === visibleResults.length) {
        toast({
          type: 'success',
          title: 'Visible Tests Passed! ✅',
          message: `All ${passedVisible}/${visibleResults.length} visible test cases executed successfully.`,
        });
      } else {
        toast({
          type: 'error',
          title: `${passedVisible}/${visibleResults.length} Visible Tests Passed`,
          message: evalResult.error || 'Review the outputs and constraints below.',
        });
      }
    }, 400);
  };

  // Submit Final Assessment (Evaluates 2 Visible + 10 Hidden test cases across all questions)
  const handleSubmitAssessment = (isAuto: boolean = false, wasTerminatedForCheating: boolean = false) => {
    const questionEvaluations = assessmentQuestions.map((q, idx) => {
      const code = assessmentCode[idx] || '';
      return evaluateProblemInAssessment(q, code, assessmentLanguage);
    });

    const scorecard = computeAssessmentScorecard(questionEvaluations, tabViolations, aiViolations);
    setFinalScorecard(scorecard);
    setAssessmentFinished(true);

    if (wasTerminatedForCheating) {
      toast({
        type: 'error',
        title: 'Assessment Auto-Submitted ⚠️',
        message: `Maximum violations reached. Integrity penalties: -${scorecard.penaltyPoints} pts. Final Score: ${scorecard.finalScore}/100.`,
      });
    } else if (isAuto) {
      toast({
        type: 'info',
        title: 'Time Expired ⏱️',
        message: `Your assessment was locked. Final Score: ${scorecard.finalScore}/100.`,
      });
    } else {
      toast({
        type: scorecard.finalScore >= 70 ? 'success' : 'info',
        title: 'Assessment Evaluated! 🎯',
        message: `Final Score: ${scorecard.finalScore}/100 (${scorecard.passedCases}/${scorecard.totalCases} test cases passed, -${scorecard.penaltyPoints} penalty).`,
      });
    }
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Live Score Calculation during Assessment
  const totalViolationsCount = tabViolations + aiViolations;
  const currentPenaltyPoints = totalViolationsCount * 10;
  const projectedMaxScore = Math.max(0, 100 - currentPenaltyPoints);

  const liveContests = contests.filter((c) => c.status === 'live');
  const upcomingContests = contests.filter((c) => c.status === 'upcoming');
  const pastContests = contests.filter((c) => c.status === 'ended');

  const displayedContests =
    activeTab === 'live' ? liveContests : activeTab === 'upcoming' ? upcomingContests : pastContests;

  const currentQuestion = assessmentQuestions[currentQuestionIndex];
  const currentTestCases = currentQuestion ? getAssessmentTestCases(currentQuestion) : [];
  const currentVisibleCases = currentTestCases.filter((tc) => tc.isVisible);
  const currentHiddenCases = currentTestCases.filter((tc) => !tc.isVisible);
  const currentVisibleResults = visibleResultsMap[currentQuestionIndex] || [];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-[#eff1f6] tracking-tight">
              Contests &amp; Online Assessments
            </h1>
            <Badge variant="outline" className="text-xs text-brand-600 dark:text-brand-400 border-brand-200 dark:border-brand-500/30">
              Proctored Mode
            </Badge>
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Conduct company-standard Online Assessments with 100-point scoring, 2 visible + 10 hidden test cases, and anti-cheat tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/groups">
            <Button
              variant="outline"
              className="text-xs font-semibold dark:bg-[#202020] dark:border-[#383838] dark:text-neutral-300"
              icon={<Users className="w-3.5 h-3.5 text-brand-600" />}
            >
              Groups &amp; Circles
            </Button>
          </Link>

          <Button
            onClick={() => {
              handleSelectPreset(OA_PRESETS[1]);
              setShowHostContestModal(true);
            }}
            className="bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-sm text-xs"
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Create Assessment
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-4 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838]">
          <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 text-xs font-semibold mb-1">
            <Flame className="w-4 h-4 text-rose-500" /> Live Assessments
          </div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-[#eff1f6]">
            {liveContests.length}
          </div>
          <div className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">Active now in arena</div>
        </Card>

        <Card className="p-4 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838]">
          <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 text-xs font-semibold mb-1">
            <Calendar className="w-4 h-4 text-brand-500" /> Upcoming
          </div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-[#eff1f6]">
            {upcomingContests.length}
          </div>
          <div className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">Scheduled rounds</div>
        </Card>

        <Card className="p-4 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838]">
          <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 text-xs font-semibold mb-1">
            <Trophy className="w-4 h-4 text-emerald-600" /> Completed
          </div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-[#eff1f6]">
            {pastContests.length}
          </div>
          <div className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">Past assessments</div>
        </Card>

        <Card className="p-4 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838]">
          <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 text-xs font-semibold mb-1">
            <Shield className="w-4 h-4 text-indigo-500" /> Integrity Score
          </div>
          <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            100%
          </div>
          <div className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">Zero cheat tolerance</div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-[#383838] pb-1">
        <button
          onClick={() => setActiveTab('live')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'live'
              ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          Live Assessments ({liveContests.length})
        </button>
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'upcoming'
              ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          Upcoming ({upcomingContests.length})
        </button>
        <button
          onClick={() => setActiveTab('ended')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'ended'
              ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          Past Rounds ({pastContests.length})
        </button>
      </div>

      {/* Contests List */}
      <div className="space-y-4">
        {displayedContests.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-neutral-300 dark:border-[#383838] bg-white dark:bg-[#202020]">
            <Trophy className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
            <h3 className="font-bold text-neutral-800 dark:text-[#eff1f6] text-base">
              {activeTab === 'live'
                ? 'No Live Assessments Active Right Now'
                : activeTab === 'upcoming'
                ? 'No Assessments Scheduled Yet'
                : 'No Completed Assessments'}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
              Launch an Online Assessment with 2 visible + 10 hidden test cases and strict 100-point scoring.
            </p>
            {activeTab === 'live' && (
              <Button
                onClick={() => {
                  handleSelectPreset(OA_PRESETS[1]);
                  setShowHostContestModal(true);
                }}
                className="mt-4 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Create Assessment
              </Button>
            )}
          </div>
        ) : (
          displayedContests.map((c) => (
            <Card
              key={c.id}
              className="p-5 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838] hover:border-brand-500/50 transition-all shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-neutral-900 dark:text-[#eff1f6] text-base">
                      {c.title}
                    </h3>
                    {c.status === 'live' && (
                      <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                        LIVE NOW
                      </span>
                    )}
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 border border-brand-200 dark:border-brand-900/40">
                      {c.presetLevel || 'Online Assessment'}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {c.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400 pt-1 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {c.durationMinutes} Mins
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Code2 className="w-3.5 h-3.5" /> {c.problemIds?.length || 3} Questions (12 Tests Each)
                    </span>
                    <span>•</span>
                    <span className="text-amber-500 dark:text-amber-400 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3 text-amber-500" /> 100 Pts Base (-10/Violation)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {c.status === 'live' && (
                    <Button
                      onClick={() => handleStartOA(c)}
                      className="bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-sm"
                      icon={<Play className="w-3.5 h-3.5" />}
                    >
                      Enter Assessment
                    </Button>
                  )}
                  {c.createdBy === currentUserId && (
                    <button
                      onClick={() => handleDeleteContest(c.id, c.title)}
                      className="p-2 text-neutral-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20"
                      title="Delete assessment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* ========================================================= */}
      {/* HOST ASSESSMENT MODAL (PRESETS & CONSTRAINTS) */}
      {/* ========================================================= */}
      {showHostContestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#282828] rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-neutral-200 dark:border-[#383838] max-h-[92vh] overflow-y-auto space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-[#383838] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 dark:text-[#eff1f6] text-base">Create Assessment</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    System picks questions matching preset levels and enforces proctoring constraints.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowHostContestModal(false)}
                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleHostContestSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1.5">
                  Select Assessment Tier / Preset Constraints
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {OA_PRESETS.map((preset) => {
                    const isSelected = selectedPresetId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-950/30 ring-2 ring-brand-500/20'
                            : 'border-neutral-200 dark:border-[#383838] hover:bg-neutral-50 dark:hover:bg-[#303030]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-neutral-900 dark:text-[#eff1f6]">{preset.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-brand-600" />}
                        </div>
                        <div className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 mb-1">
                          {preset.tagline}
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-tight">
                          {preset.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Assessment Title
                </label>
                <Input
                  placeholder="e.g. Core SWE Intern Assessment"
                  value={contestTitle}
                  onChange={(e) => setContestTitle(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Duration (Minutes)
                  </label>
                  <Input
                    type="number"
                    min={15}
                    max={180}
                    value={contestDuration}
                    onChange={(e) => setContestDuration(Number(e.target.value))}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Problem Count
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={5}
                    value={selectedProblemCount}
                    onChange={(e) => setSelectedProblemCount(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Target Candidate Cohort
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setContestScope('open')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      contestScope === 'open'
                        ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-950/30 text-brand-700 dark:text-brand-300 font-semibold'
                        : 'border-neutral-200 dark:border-[#383838] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-[#333333]'
                    }`}
                  >
                    <span className="text-xs font-bold block">Open Arena</span>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 block mt-0.5">
                      All registered engineers.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setContestScope('group')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      contestScope === 'group'
                        ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-950/30 text-brand-700 dark:text-brand-300 font-semibold'
                        : 'border-neutral-200 dark:border-[#383838] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-[#333333]'
                    }`}
                  >
                    <span className="text-xs font-bold block">Specific Group / Guild</span>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 block mt-0.5">
                      Select from your circles.
                    </span>
                  </button>
                </div>
              </div>

              {contestScope === 'group' && (
                <div>
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Select Group
                  </label>
                  <select
                    value={selectedGroupId}
                    onChange={(e) => handleSelectGroup(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border text-xs bg-white dark:bg-[#202020] text-neutral-900 dark:text-neutral-100 border-neutral-300 dark:border-[#383838]"
                    required
                  >
                    <option value="">Choose a practice circle...</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.type === 'friends' ? 'Friends Group' : 'Official Guild'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Proctoring Notice */}
              <div className="p-3 rounded-xl bg-neutral-100 dark:bg-[#202020] border border-neutral-200 dark:border-[#383838] text-[11px] text-neutral-600 dark:text-neutral-400 space-y-1">
                <div className="font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" /> 100-Point Scoring Rules:
                </div>
                <div>• Perfect Solution = 100 points. Partial score proportional to test cases passed.</div>
                <div>• Tab Switch Detected = -10 points per occurrence.</div>
                <div>• External Copy-Paste / AI assistance = -10 points per occurrence.</div>
                <div>• Each question includes 2 visible test cases and 10 hidden edge-case tests.</div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowHostContestModal(false)}
                  className="text-xs dark:bg-[#202020] dark:border-[#383838] dark:text-neutral-300"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm"
                  icon={<Swords className="w-3.5 h-3.5" />}
                >
                  Schedule Assessment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PROCTORED ASSESSMENT ENVIRONMENT (FULLSCREEN TEST MODE) */}
      {/* ========================================================= */}
      {activeOAContest && (
        <div className="fixed inset-0 z-50 bg-[#0a0d12] text-neutral-100 flex flex-col font-sans select-none">
          {/* Top Proctoring Header Bar */}
          <header className="h-14 px-4 sm:px-6 bg-[#161b22] border-b border-neutral-800 flex items-center justify-between shrink-0 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow">
                OA
              </div>
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  {activeOAContest.title}
                  <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Proctored Mode
                  </span>
                </h2>
                <div className="text-[11px] text-neutral-400 flex items-center gap-2">
                  <span>Candidate: {currentUserName}</span>
                  <span>•</span>
                  <span className="text-amber-400 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> Anti-Cheat Active (-10 Pts/Violation)
                  </span>
                </div>
              </div>
            </div>

            {/* Live Scoring HUD, Timer & Submit */}
            <div className="flex items-center gap-3">
              {/* Scoring HUD */}
              <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#21262d] border border-neutral-700 text-xs font-mono">
                <span className="text-neutral-400">Score:</span>
                <span className="text-white font-bold">{projectedMaxScore}/100</span>
                {currentPenaltyPoints > 0 && (
                  <span className="text-rose-400 font-bold">
                    (-{currentPenaltyPoints} pts penalty)
                  </span>
                )}
              </div>

              {/* Timer */}
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-xs font-bold border ${
                  remainingSeconds < 300
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
                    : 'bg-[#21262d] text-neutral-200 border-neutral-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(remainingSeconds)}</span>
              </div>

              <Button
                size="sm"
                onClick={() => handleSubmitAssessment(false)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm"
              >
                Submit Assessment
              </Button>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Do you wish to exit the assessment? Incomplete questions will be locked.')) {
                    setActiveOAContest(null);
                  }
                }}
                className="text-neutral-400 hover:text-white p-1"
                title="Exit Assessment"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* Question Tabs Bar */}
          <div className="px-4 sm:px-6 bg-[#0d1117] border-b border-neutral-800 flex items-center gap-2 overflow-x-auto py-2 shrink-0">
            {assessmentQuestions.map((q, idx) => {
              const isActive = currentQuestionIndex === idx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentQuestionIndex(idx);
                    setWorkbenchViewTab('description');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-[#161b22] text-neutral-400 hover:text-white hover:bg-[#21262d]'
                  }`}
                >
                  <span>Question {idx + 1}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                      q.difficulty === 'Easy'
                        ? 'bg-emerald-500/30 text-emerald-300'
                        : q.difficulty === 'Medium'
                        ? 'bg-amber-500/30 text-amber-300'
                        : 'bg-rose-500/30 text-rose-300'
                    }`}
                  >
                    {q.difficulty}
                  </span>
                </button>
              );
            })}

            <div className="ml-auto text-[11px] text-neutral-400 flex items-center gap-2 shrink-0">
              <span className={`font-mono ${totalViolationsCount > 0 ? 'text-rose-400 font-bold' : 'text-neutral-400'}`}>
                Violations: {totalViolationsCount} (-{currentPenaltyPoints} pts)
              </span>
              <span>•</span>
              <span className="text-emerald-400">🛡️ Tab &amp; AI Anti-Cheat Active</span>
            </div>
          </div>

          {/* Main Assessment Workbench */}
          {currentQuestion && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
              {/* Left Column: Problem Statement & Test Case View */}
              <div className="w-full lg:w-5/12 border-b lg:border-b-0 lg:border-r border-neutral-800 flex flex-col min-h-0 bg-[#0d1117]">
                {/* View Switcher: Description vs Test Cases */}
                <div className="px-4 py-2 border-b border-neutral-800 bg-[#161b22] flex items-center gap-2 shrink-0 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setWorkbenchViewTab('description')}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      workbenchViewTab === 'description'
                        ? 'bg-brand-600 text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Problem Statement
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkbenchViewTab('test_cases')}
                    className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                      workbenchViewTab === 'test_cases'
                        ? 'bg-brand-600 text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Layers className="w-3 h-3" /> Test Cases (2 Visible + 10 Hidden)
                  </button>
                </div>

                {/* Left Panel Body */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
                  {workbenchViewTab === 'description' ? (
                    <>
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          {currentQuestionIndex + 1}. {currentQuestion.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              currentQuestion.difficulty === 'Easy'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : currentQuestion.difficulty === 'Medium'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {currentQuestion.difficulty}
                          </span>
                          <span className="text-xs text-neutral-400 font-mono">
                            Category: {currentQuestion.category}
                          </span>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                          Problem Description
                        </h4>
                        <p className="text-sm text-neutral-300 leading-relaxed">
                          {currentQuestion.description}
                        </p>
                      </div>

                      {/* 2 Visible Test Cases Display */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-brand-400" /> 2 Visible Test Cases
                          </h4>
                          <span className="text-[11px] text-neutral-500">Public verification</span>
                        </div>

                        {currentVisibleCases.map((tc, i) => (
                          <div
                            key={tc.id}
                            className="p-3.5 rounded-xl bg-[#161b22] border border-neutral-800 font-mono text-xs space-y-1.5"
                          >
                            <div className="text-[11px] font-bold text-brand-400 uppercase tracking-wider">
                              Visible Test Case #{i + 1}
                            </div>
                            <div className="text-neutral-400">
                              <span className="text-neutral-200 font-bold">Input: </span>
                              {tc.input}
                            </div>
                            <div className="text-neutral-400">
                              <span className="text-neutral-200 font-bold">Expected Output: </span>
                              {tc.expectedOutput}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* 10 Hidden Test Cases Notice */}
                      <div className="p-3.5 rounded-xl bg-[#161b22] border border-neutral-800 text-xs space-y-1.5">
                        <div className="flex items-center gap-2 font-bold text-neutral-300">
                          <EyeOff className="w-4 h-4 text-amber-400" />
                          10 Hidden Test Cases (Edge Cases &amp; Scale)
                        </div>
                        <p className="text-[11px] text-neutral-400 leading-relaxed">
                          This problem evaluates against 10 hidden test cases (minimum bounds, single element, negative numbers, sorted monotonic order, and $N=10^5$ large-scale constraint stress tests).
                        </p>
                      </div>

                      {/* Constraints */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                          Constraints
                        </h4>
                        <ul className="list-disc list-inside space-y-1 font-mono text-xs text-neutral-400">
                          {currentQuestion.constraints?.map((c: string, i: number) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    </>
                  ) : (
                    /* Detailed Test Cases Tab (2 Visible + 10 Hidden) */
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white">
                          Evaluation Test Suite (12 Cases Total)
                        </h3>
                        <Button
                          size="sm"
                          variant="outline"
                          loading={isEvaluatingSample}
                          onClick={handleRunVisibleTests}
                          className="bg-[#21262d] text-white border-neutral-700 text-xs"
                          icon={<Play className="w-3 h-3 text-amber-400" />}
                        >
                          Run Visible Tests
                        </Button>
                      </div>

                      {/* Visible Test Cases */}
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" /> 2 Visible Test Cases
                        </div>

                        {currentVisibleCases.map((tc, idx) => {
                          const res = currentVisibleResults.find((r) => r.testCase.id === tc.id);
                          return (
                            <div
                              key={tc.id}
                              className={`p-3 rounded-xl border font-mono text-xs space-y-1 ${
                                res
                                  ? res.passed
                                    ? 'bg-emerald-950/20 border-emerald-500/40'
                                    : 'bg-rose-950/20 border-rose-500/40'
                                  : 'bg-[#161b22] border-neutral-800'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-neutral-200">
                                  Visible Case #{idx + 1}
                                </span>
                                {res ? (
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      res.passed
                                        ? 'bg-emerald-500/20 text-emerald-400'
                                        : 'bg-rose-500/20 text-rose-400'
                                    }`}
                                  >
                                    {res.passed ? `PASSED (${res.executionTimeMs}ms)` : 'FAILED'}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-neutral-500">Not Executed</span>
                                )}
                              </div>
                              <div className="text-neutral-400 text-[11px]">
                                <strong className="text-neutral-300">Input:</strong> {tc.input}
                              </div>
                              <div className="text-neutral-400 text-[11px]">
                                <strong className="text-neutral-300">Expected:</strong> {tc.expectedOutput}
                              </div>
                              {res && (
                                <div className="text-neutral-300 text-[11px] pt-1 border-t border-neutral-800">
                                  <strong>Actual Output:</strong> {res.actualOutput}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* 10 Hidden Test Cases */}
                      <div className="space-y-2 pt-2">
                        <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <EyeOff className="w-3.5 h-3.5" /> 10 Hidden Test Cases (Evaluated on Final Submission)
                        </div>

                        <div className="grid grid-cols-1 gap-1.5">
                          {currentHiddenCases.map((hc, idx) => (
                            <div
                              key={hc.id}
                              className="p-2.5 rounded-lg bg-[#161b22] border border-neutral-800 text-xs flex items-center justify-between"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-neutral-500 font-mono text-[11px]">
                                  #{idx + 1}
                                </span>
                                <span className="text-neutral-300 text-[11px] font-mono">
                                  {hc.name}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-neutral-800 text-neutral-400">
                                Hidden
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Code Editor & Execution Actions */}
              <div className="w-full lg:w-7/12 flex flex-col min-h-0 bg-[#0a0d12]">
                {/* Editor Bar */}
                <div className="px-4 py-2 bg-[#161b22] border-b border-neutral-800 flex items-center justify-between text-xs shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-400">Language:</span>
                    <select
                      value={assessmentLanguage}
                      onChange={(e) => setAssessmentLanguage(e.target.value)}
                      className="bg-[#21262d] text-white border border-neutral-700 rounded px-2 py-1 text-xs"
                    >
                      <option value="cpp">C++ 20 (g++)</option>
                      <option value="java">Java 21 (OpenJDK)</option>
                      <option value="python">Python 3.12</option>
                      <option value="javascript">JavaScript (Node.js)</option>
                      <option value="typescript">TypeScript 5</option>
                    </select>
                  </div>

                  <div className="text-[11px] text-amber-400 font-mono flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Copy-Paste &amp; AI Assist Intercepted (-10 Pts)</span>
                  </div>
                </div>

                {/* Code Textarea with Anti-Cheat Paste Interception */}
                <div className="flex-1 relative font-mono text-xs">
                  <textarea
                    value={assessmentCode[currentQuestionIndex] || ''}
                    onChange={(e) =>
                      setAssessmentCode((prev) => ({
                        ...prev,
                        [currentQuestionIndex]: e.target.value,
                      }))
                    }
                    onPaste={(e) => {
                      e.preventDefault();
                      setAiViolations((prev) => prev + 1);
                      setViolationNotice({
                        type: 'ai_paste',
                        message: 'External clipboard pasting / AI code injection detected. A deduction of -10 points has been applied.',
                      });
                      setShowViolationModal(true);
                      toast({
                        type: 'error',
                        title: 'External Paste / AI Detected ⚠️',
                        message: 'Copy-pasting is prohibited in proctored assessment mode (-10 pts penalty).',
                      });
                    }}
                    onContextMenu={(e) => e.preventDefault()}
                    spellCheck={false}
                    className="w-full h-full bg-[#0a0d12] text-neutral-100 p-4 font-mono text-xs leading-relaxed outline-none resize-none"
                    placeholder="Write your algorithmic solution here..."
                  />
                </div>

                {/* Visible Test Output Banner */}
                {currentVisibleResults.length > 0 && (
                  <div className="p-3 bg-[#161b22] border-t border-neutral-800 text-xs font-mono shrink-0 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {currentVisibleResults.every((r) => r.passed) ? (
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            All 2 Visible Test Cases Passed!
                          </span>
                        ) : (
                          <span className="text-rose-400 font-bold flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4 text-rose-400" />
                            {currentVisibleResults.filter((r) => r.passed).length}/2 Visible Test Cases Passed
                          </span>
                        )}
                      </div>
                      <span className="text-neutral-500 text-[11px]">
                        10 Hidden Test Cases pending final submission
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Bar */}
                <div className="p-3 bg-[#161b22] border-t border-neutral-800 flex items-center justify-between shrink-0">
                  <div className="text-neutral-400 text-xs font-mono">
                    Sandboxed Evaluation Engine • 100 Pts Standard
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={isEvaluatingSample}
                      onClick={handleRunVisibleTests}
                      className="bg-[#21262d] text-white border-neutral-700 text-xs"
                      icon={<Play className="w-3.5 h-3.5 text-amber-400" />}
                    >
                      Run 2 Visible Tests
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        toast({
                          type: 'success',
                          title: 'Question Progress Saved 💾',
                          message: `Your code for Question ${currentQuestionIndex + 1} has been cached.`,
                        });
                      }}
                      className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs"
                    >
                      Save Question
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB SWITCH / AI USE VIOLATION ALERT MODAL */}
          {/* ========================================================= */}
          {showViolationModal && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-[#161b22] border border-rose-500/50 rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl animate-scale-in">
                <div className="w-14 h-14 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">
                    {violationNotice?.type === 'ai_paste'
                      ? 'AI / External Paste Intercepted!'
                      : 'Tab Switch / Window Inactive Detected!'}
                  </h3>
                  <div className="mt-2 text-xs text-rose-400 font-bold uppercase tracking-wider font-mono">
                    Penalty: -10 Points Recorded (Total Flags: {totalViolationsCount})
                  </div>
                  <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                    {violationNotice?.message ||
                      'In accordance with proctored assessment integrity standards, switching tabs or using unauthorized external sources is strictly penalized.'}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-2 bg-[#0d1117] p-2.5 rounded-lg border border-neutral-800">
                    ⚠️ Cumulative deductions: <strong>-{currentPenaltyPoints} points</strong>. Continuing violations will automatically submit your assessment.
                  </p>
                </div>
                <Button
                  onClick={() => setShowViolationModal(false)}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs w-full"
                >
                  I Understand &amp; Return to Test
                </Button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* FINAL 100-POINT SCORECARD MODAL */}
          {/* ========================================================= */}
          {assessmentFinished && finalScorecard && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-[#161b22] border border-neutral-700 rounded-2xl max-w-xl w-full p-6 text-center space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                  <Trophy className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-xl">Assessment Evaluated!</h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Official Proctored Assessment Scorecard
                  </p>
                </div>

                {/* BIG 100-POINT SCORE DISPLAY */}
                <div className="p-4 rounded-2xl bg-[#0d1117] border border-neutral-800 text-center space-y-1">
                  <span className="text-xs uppercase tracking-wider font-mono text-neutral-400 block">
                    Final Assessment Score
                  </span>
                  <div className="text-4xl font-extrabold text-white font-mono">
                    <span className={finalScorecard.finalScore >= 70 ? 'text-emerald-400' : 'text-amber-400'}>
                      {finalScorecard.finalScore}
                    </span>{' '}
                    <span className="text-lg text-neutral-500">/ 100</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {finalScorecard.finalScore === 100
                      ? '🌟 Perfect score: All test cases passed with zero integrity infractions.'
                      : finalScorecard.isPerfect
                      ? 'All test cases passed cleanly!'
                      : 'Points computed from test cases passed minus proctoring deductions.'}
                  </p>
                </div>

                {/* SCORE BREAKDOWN GRID */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left font-mono">
                  <div className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 block">Base Points</span>
                    <span className="text-base font-bold text-brand-400">
                      {finalScorecard.baseScore} / 100
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 block">Total Cases</span>
                    <span className="text-base font-bold text-emerald-400">
                      {finalScorecard.passedCases} / {finalScorecard.totalCases}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 block">Violations</span>
                    <span className={`text-base font-bold ${finalScorecard.totalViolations > 0 ? 'text-rose-400' : 'text-neutral-300'}`}>
                      {finalScorecard.totalViolations} flags
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 block">Penalty</span>
                    <span className={`text-base font-bold ${finalScorecard.penaltyPoints > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      -{finalScorecard.penaltyPoints} pts
                    </span>
                  </div>
                </div>

                {/* DETAILED PER-QUESTION TEST CASE BREAKDOWN */}
                <div className="space-y-3 text-left">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Test Case Breakdown (2 Visible + 10 Hidden)
                  </h4>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {finalScorecard.questionResults.map((qRes, qIdx) => (
                      <div
                        key={qRes.problemId}
                        className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800 text-xs space-y-2 font-mono"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-white">
                            Question {qIdx + 1}: {qRes.problemTitle}
                          </span>
                          <span className={qRes.isAllPassed ? 'text-emerald-400' : 'text-amber-400'}>
                            {qRes.passedCount} / {qRes.totalCount} Passed
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1 text-[11px]">
                          {qRes.results.map((r) => (
                            <div
                              key={r.testCase.id}
                              className={`px-2 py-1 rounded flex items-center justify-between border ${
                                r.passed
                                  ? 'bg-emerald-950/30 text-emerald-300 border-emerald-900/50'
                                  : 'bg-rose-950/30 text-rose-300 border-rose-900/50'
                              }`}
                            >
                              <span className="truncate pr-1">
                                {r.testCase.isVisible ? 'Visible' : 'Hidden'} #{r.testCase.id.split('-').pop()}
                              </span>
                              <span className="font-bold">{r.passed ? '✓' : '✗'}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => {
                    setActiveOAContest(null);
                    setAssessmentFinished(false);
                    setFinalScorecard(null);
                  }}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs w-full"
                >
                  Return to Contests Arena
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LEADER RESTRICTION MODAL */}
      {showLeaderRestrictedModal && restrictedGroupInfo && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#282828] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 dark:border-[#383838] text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-200 dark:border-amber-900/40">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 dark:text-[#eff1f6] text-lg">
                Leader Authorization Required
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 leading-relaxed">
                In official campus guilds like &quot;<strong>{restrictedGroupInfo.name}</strong>&quot;, only the designated group leader can schedule and host official assessments.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => setShowLeaderRestrictedModal(false)}
                className="text-xs dark:bg-[#202020] dark:border-[#383838] dark:text-neutral-300"
              >
                Understood
              </Button>
              <Link href="/groups">
                <Button
                  onClick={() => setShowLeaderRestrictedModal(false)}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs"
                >
                  Create Friends Group
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
