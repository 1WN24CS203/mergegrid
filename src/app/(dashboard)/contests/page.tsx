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
  RefreshCw,
  Sliders,
  Shuffle,
  Award,
  Globe,
  UserCheck,
  Download,
  Save,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CodeEditor, formatCodeIndentation } from '@/components/ui/code-editor';
import { useToast } from '@/components/ui/toast';
import { curatedProblemsCatalog, Problem } from '@/lib/problems-data';
import {
  encapsulateContestProblem,
  getScenarioTitleForSlug,
  ScenarioProblem,
} from '@/lib/contest-scenarios';
import { createClient } from '@/lib/supabase/client';
import {
  getAssessmentTestCases,
  evaluateProblemInAssessment,
  computeAssessmentScorecard,
  computeIntegrityPercent,
  detectTapTapOrAutoTyper,
  pickRandomQuestionsByLevels,
  AssessmentScorecard,
  ProblemEvaluationResult,
  TestCaseResult,
} from '@/lib/assessment-engine';
import {
  getProblemStarterCode,
  JUDGE_LANGUAGE_OPTIONS,
  JudgeResponse,
  SupportedLanguage,
} from '@/lib/judge-specs';
import { UserAssessmentRecord, ProctorIncident } from '@/lib/types';
import {
  ContestMetaPayload,
  GroupMetaPayload,
  RecordedAttendeeScore,
  packMetaDescription,
  unpackMetaDescription,
} from '@/lib/sync-metadata';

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
  mode?: 'preset' | 'manual';
  questionLevels?: Array<'Easy' | 'Medium' | 'Hard'>;
  marksPerQuestion?: number;
  penaltyPerViolation?: number;
  randomizePerCandidate?: boolean;
  groupId?: string;
  groupName?: string;
  groupType?: 'friends' | 'official' | 'open';
  createdBy: string;
  createdByName: string;
  targetType: 'all' | 'selected_friends' | 'open_arena';
  invitedUserIds?: string[];
  invitedMembers: string[];
  durationMinutes: number;
  startTime: string;
  endTime?: string;
  bufferMinutes?: number;
  maxAttempts?: number;
  recordedScores?: RecordedAttendeeScore[];
  status: 'upcoming' | 'live' | 'ended';
  problemIds: string[];
  problemTitles: string[];
  participantsCount: number;
}

const toLocalDateTimeInput = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const formatWindowDateTime = (iso?: string): string => {
  if (!iso) return 'Not set';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Not set';
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatCountdown = (targetMs: number, nowMs: number): string => {
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
};

const getContestWindowStatus = (
  contest: Pick<Contest, 'startTime' | 'endTime' | 'durationMinutes' | 'bufferMinutes' | 'status'>,
  nowMs: number = Date.now()
): 'upcoming' | 'live' | 'ended' => {
  const startMs = contest.startTime ? Date.parse(contest.startTime) : NaN;
  if (Number.isNaN(startMs)) return contest.status || 'live';
  const baseEndMs = contest.endTime
    ? Date.parse(contest.endTime)
    : startMs + Math.max(10, contest.durationMinutes || 60) * 60 * 1000;
  const hardEndMs =
    (Number.isNaN(baseEndMs) ? startMs + Math.max(10, contest.durationMinutes || 60) * 60 * 1000 : baseEndMs) +
    Math.max(0, contest.bufferMinutes ?? 0) * 60 * 1000;

  if (nowMs < startMs) return 'upcoming';
  if (nowMs <= hardEndMs) return 'live';
  return 'ended';
};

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
  const [currentUserHandle, setCurrentUserHandle] = useState<string>('developer');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Modal States
  const [showHostContestModal, setShowHostContestModal] = useState(false);
  const [showLeaderRestrictedModal, setShowLeaderRestrictedModal] = useState(false);
  const [restrictedGroupInfo, setRestrictedGroupInfo] = useState<Group | null>(null);

  // Results / Leaderboard Modal State
  const [resultsContest, setResultsContest] = useState<Contest | null>(null);
  const [contestResultsList, setContestResultsList] = useState<
    Array<{
      id: string;
      userId: string;
      candidateName: string;
      score: number;
      maxScore: number;
      baseScore: number;
      penaltyPoints: number;
      passedCases: number;
      totalCases: number;
      tabViolations: number;
      aiViolations: number;
      tapTapViolations: number;
      integrityPercent: number;
      status: string;
      createdAt: string;
      recordedScore: number;
      remarks: string;
      hasSubmitted: boolean;
      hasActiveFlag?: boolean;
      incidentId?: string;
    }>
  >([]);
  const [isLoadingResults, setIsLoadingResults] = useState(false);
  const [isSavingScores, setIsSavingScores] = useState(false);

  // Form State (Preset Mode + Manual Mode)
  const [creationMode, setCreationMode] = useState<'preset' | 'manual'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('sde1_fullstack');
  const [contestTitle, setContestTitle] = useState('');
  const [contestDuration, setContestDuration] = useState<number>(75);
  const [contestStartInput, setContestStartInput] = useState<string>(() => toLocalDateTimeInput(new Date()));
  const [contestEndInput, setContestEndInput] = useState<string>(() =>
    toLocalDateTimeInput(new Date(Date.now() + 120 * 60 * 1000))
  );
  const [bufferMinutes, setBufferMinutes] = useState<number>(10);
  const [attemptedContestMap, setAttemptedContestMap] = useState<
    Record<string, { score: number; maxScore: number; status: string; date: string }>
  >({});
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [contestScope, setContestScope] = useState<'open' | 'group'>('open');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [contestTargetType, setContestTargetType] = useState<'all' | 'selected_friends'>('all');
  const [selectedTargetFriends, setSelectedTargetFriends] = useState<string[]>([]);
  const [selectedProblemCount, setSelectedProblemCount] = useState<number>(3);
  const [manualLevels, setManualLevels] = useState<Array<'Easy' | 'Medium' | 'Hard'>>([
    'Easy',
    'Medium',
    'Hard',
  ]);
  const [marksPerQuestion, setMarksPerQuestion] = useState<number>(100);
  const [penaltyPerViolation, setPenaltyPerViolation] = useState<number>(10);
  const [randomizePerCandidate, setRandomizePerCandidate] = useState<boolean>(true);

  // Proctored Assessment Execution Environment States
  const [activeOAContest, setActiveOAContest] = useState<Contest | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [assessmentQuestions, setAssessmentQuestions] = useState<ScenarioProblem[]>([]);
  const [assessmentCode, setAssessmentCode] = useState<Record<number, string>>({});
  const [assessmentLanguage, setAssessmentLanguage] = useState<string>('cpp');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(3600);

  // Anti-Cheat Violations & Scoring States (Flag & Exit ONLY if Integrity < 40%)
  const [tabViolations, setTabViolations] = useState<number>(0);
  const [aiViolations, setAiViolations] = useState<number>(0);
  const [tapTapViolations, setTapTapViolations] = useState<number>(0);
  const [wasStoppedFromTest, setWasStoppedFromTest] = useState<boolean>(false);
  const [stoppedReason, setStoppedReason] = useState<string>('');
  const keystrokeHistoryRef = useRef<{ timestamp: number; length: number }[]>([]);
  const exitGraceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const returnSettleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const awayPhaseRef = useRef<'focused' | 'pending_exit' | 'away' | 'returning'>('focused');
  const violationsCountRef = useRef<{ tab: number; ai: number; tap: number }>({ tab: 0, ai: 0, tap: 0 });
  const submitLatestRef = useRef<(isAuto?: boolean, terminated?: boolean, reason?: string) => void>(() => {});
  const [violationNotice, setViolationNotice] = useState<{
    type: 'tab_switch' | 'ai_paste' | 'tap_tap';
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

  // Strict Creator Check: only the authentic creator sees/can execute Delete or Score Recording
  const isContestCreator = (contest: Contest | null | undefined): boolean => {
    if (!contest || !contest.createdBy || !currentUserId) return false;
    return contest.createdBy === currentUserId;
  };

  // Load current user's attempted contests (enforces strict 1 attempt per time window)
  const refreshAttemptedContests = async (uid: string) => {
    const nextMap: Record<string, { score: number; maxScore: number; status: string; date: string }> = {};
    try {
      const localHistRaw = localStorage.getItem('mergegrid_assessment_history');
      const localHist: UserAssessmentRecord[] = localHistRaw ? JSON.parse(localHistRaw) : [];
      localHist.forEach((item) => {
        const belongsToUser = !item.userId || item.userId === uid;
        if (belongsToUser && item.contestId) {
          nextMap[item.contestId] = {
            score: item.finalScore,
            maxScore: item.maxScore,
            status: item.status,
            date: item.date,
          };
        }
      });
    } catch {
      // Ignore
    }

    try {
      const attemptsRaw = localStorage.getItem('mergegrid_contest_attempts');
      const parsedAttempts: Record<string, { score: number; maxScore: number; status: string; date: string }> =
        attemptsRaw ? JSON.parse(attemptsRaw) : {};
      Object.entries(parsedAttempts).forEach(([key, val]) => {
        if (key.startsWith(`${uid}::`)) {
          const cid = key.slice(uid.length + 2);
          if (!nextMap[cid]) nextMap[cid] = val;
        }
      });
    } catch {
      // Ignore
    }

    try {
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidPattern.test(uid)) {
        const supabase = createClient();
        const { data: myRows } = await supabase
          .from('user_assessment_results')
          .select('contest_id, score, max_score, status, created_at')
          .eq('user_id', uid);
        (myRows || []).forEach((r: any) => {
          if (r.contest_id) {
            nextMap[r.contest_id] = {
              score: r.score,
              maxScore: r.max_score,
              status: r.status || 'completed',
              date: r.created_at,
            };
          }
        });
      }
    } catch {
      // Ignore
    }

    setAttemptedContestMap(nextMap);
  };

  // Sync real profile, groups, memberships, and contests from Supabase + local cache
  const syncArenaData = async (showFeedback = false) => {
    if (showFeedback) setIsSyncing(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      let uid = currentUserId;
      let dname = currentUserName;
      let uname = currentUserHandle;

      if (user) {
        uid = user.id;
        setCurrentUserId(user.id);
        dname =
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.user_metadata?.display_name ||
          user.email?.split('@')[0] ||
          'Developer';
        uname =
          user.user_metadata?.user_name ||
          user.user_metadata?.preferred_username ||
          user.email?.split('@')[0] ||
          'developer';
        setCurrentUserName(dname);
        setCurrentUserHandle(uname);
      }

      const [
        { data: dbProfiles },
        { data: dbGroups },
        { data: dbMembers },
        { data: dbContests },
      ] = await Promise.all([
        supabase.from('profiles').select('id, display_name, username'),
        supabase.from('groups').select('*').order('created_at', { ascending: false }),
        supabase.from('group_members').select('*'),
        supabase.from('contests').select('*').order('created_at', { ascending: false }),
      ]);

      const profileMap = new Map<string, { name: string; username: string }>();
      (dbProfiles || []).forEach((p: any) => {
        profileMap.set(p.id, {
          name: p.display_name || p.username || 'Developer',
          username: p.username || 'dev',
        });
      });

      const membersByGroup = new Map<string, any[]>();
      (dbMembers || []).forEach((m: any) => {
        const list = membersByGroup.get(m.group_id) || [];
        list.push(m);
        membersByGroup.set(m.group_id, list);
      });

      let syncedGroups: Group[] = [];
      if (dbGroups && dbGroups.length > 0) {
        syncedGroups = dbGroups.map((g: any) => {
          const { description: cleanDesc, meta } = unpackMetaDescription<GroupMetaPayload>(
            g.description
          );
          const rawMembers = membersByGroup.get(g.id) || [];
          const activeIds = new Set<string>(rawMembers.map((m: any) => m.user_id));
          if (g.leader_id) activeIds.add(g.leader_id);

          const members: GroupMember[] = Array.from(activeIds).map((memberId) => {
            const prof = profileMap.get(memberId);
            const gmRow = rawMembers.find((m: any) => m.user_id === memberId);
            const isLeader = g.leader_id === memberId || gmRow?.role === 'leader';
            return {
              id: memberId,
              name: prof?.name || (memberId === uid ? dname : 'Member'),
              username: prof?.username || (memberId === uid ? uname : 'member'),
              role: isLeader ? 'leader' : 'member',
              status: 'online',
              solvedCount: 0,
              membershipStatus: 'active',
            };
          });

          const leaderProf = g.leader_id ? profileMap.get(g.leader_id) : undefined;
          return {
            id: g.id,
            name: g.name,
            slug: g.slug || g.name.toLowerCase().replace(/\s+/g, '-'),
            description: cleanDesc,
            type: (g.group_type === 'official' || g.group_type === 'guild' ? 'official' : 'friends') as 'friends' | 'official',
            leaderId: g.leader_id || '',
            leaderName: leaderProf?.name || meta.leaderName || (g.leader_id === uid ? dname : 'Group Leader'),
            topics: g.practice_topics || ['Algorithms'],
            members,
            createdAt: g.created_at,
          };
        });
        setGroups(syncedGroups);
        try {
          localStorage.setItem('mergegrid_groups', JSON.stringify(syncedGroups));
        } catch {
          // Ignore
        }
      }

      const groupById = new Map<string, Group>(syncedGroups.map((g) => [g.id, g]));

      if (dbContests) {
        const mappedContests: Contest[] = dbContests.map((c: any) => {
          const { description: cleanDesc, meta } = unpackMetaDescription<ContestMetaPayload>(
            c.description
          );
          const grp = c.group_id ? groupById.get(c.group_id) : undefined;
          const creatorProf = c.created_by ? profileMap.get(c.created_by) : undefined;
          const pIds: string[] = Array.isArray(c.problem_ids) && c.problem_ids.length > 0 ? c.problem_ids : ['1', '2', '3'];
          const pTitles = pIds
            .map((id, idx) => {
              const found = curatedProblemsCatalog.find((p) => p.id === id);
              return found ? getScenarioTitleForSlug(found.slug, idx) : undefined;
            })
            .filter((t): t is string => Boolean(t));

          const mappedEnd = c.end_time || meta.endTime;
          const mappedBuffer = meta.bufferMinutes ?? 0;
          const mappedStart = c.start_time || meta.startTime || c.created_at;
          const mappedDuration = c.duration_minutes || 60;
          const computedStatus = getContestWindowStatus({
            startTime: mappedStart,
            endTime: mappedEnd,
            durationMinutes: mappedDuration,
            bufferMinutes: mappedBuffer,
            status: (c.status as 'upcoming' | 'live' | 'ended') || 'live',
          });

          return {
            id: c.id,
            title: c.title,
            description: cleanDesc || 'Online Assessment with proctored integrity & test-case evaluation.',
            presetLevel: meta.presetLevel || (meta.mode === 'manual' ? 'Manual Custom' : 'Online Assessment'),
            mode: meta.mode || 'preset',
            questionLevels: meta.questionLevels,
            marksPerQuestion: meta.marksPerQuestion || 100,
            penaltyPerViolation: meta.penaltyPerViolation ?? 10,
            randomizePerCandidate: meta.randomizePerCandidate !== false,
            groupId: c.group_id || undefined,
            groupName: grp?.name || meta.groupName,
            groupType: c.group_id ? (grp?.type || meta.groupType || 'friends') : 'open',
            createdBy: c.created_by || '',
            createdByName: creatorProf?.name || meta.createdByName || 'Organizer',
            targetType: !c.group_id && c.target_type === 'all' ? 'open_arena' : (c.target_type || 'all'),
            invitedUserIds: Array.isArray(c.invited_user_ids) ? c.invited_user_ids : [],
            invitedMembers: meta.invitedMemberNames || [],
            durationMinutes: mappedDuration,
            startTime: mappedStart,
            endTime: mappedEnd,
            bufferMinutes: mappedBuffer,
            maxAttempts: meta.maxAttempts ?? 1,
            recordedScores: meta.recordedScores || [],
            status: computedStatus,
            problemIds: pIds,
            problemTitles: pTitles,
            participantsCount:
              c.target_type === 'selected_friends'
                ? (c.invited_user_ids?.length || meta.invitedMemberNames?.length || 1)
                : grp
                ? Math.max(1, grp.members.length)
                : 1,
          };
        });

        // Merge with any local-only contests created in offline/demo mode
        let localOnly: Contest[] = [];
        try {
          const rawLocal = localStorage.getItem('mergegrid_contests');
          if (rawLocal) {
            const parsedLocal: Contest[] = JSON.parse(rawLocal);
            const remoteIds = new Set(mappedContests.map((mc) => mc.id));
            localOnly = parsedLocal.filter(
              (lc) => lc.id.startsWith('contest-') && !remoteIds.has(lc.id)
            );
          }
        } catch {
          // Ignore
        }

        const merged = [...localOnly, ...mappedContests];
        setContests(merged);
        try {
          localStorage.setItem('mergegrid_contests', JSON.stringify(merged));
        } catch {
          // Ignore
        }
      }

      await refreshAttemptedContests(uid);

      if (showFeedback) {
        toast({ type: 'success', title: 'Tests Synced', message: 'Latest assessments and group memberships loaded.' });
      }
    } catch {
      // Fallback to local cache
    } finally {
      if (showFeedback) setIsSyncing(false);
    }
  };

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('mergegrid_user_profile');
      if (savedProfile) {
        const p = JSON.parse(savedProfile);
        if (p.displayName) setCurrentUserName(p.displayName);
        if (p.username) setCurrentUserHandle(p.username);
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

    syncArenaData(false);

    // Live sync when another user creates/updates an assessment
    const supabase = createClient();
    const channel = supabase
      .channel('contests-live-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'contests' },
        () => {
          syncArenaData(false);
        }
      )
      .subscribe();

    const tickTimer = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);

    return () => {
      clearInterval(tickTimer);
      supabase.removeChannel(channel);
    };
  }, []);

  // Groups the current user belongs to (leader or active member)
  const myGroups = groups.filter(
    (g) =>
      g.leaderId === currentUserId ||
      g.members.some(
        (m) =>
          (m.id === currentUserId || m.username.toLowerCase() === currentUserHandle.toLowerCase()) &&
          m.membershipStatus !== 'pending'
      )
  );

  // Determine whether the current user is allowed to see and enter a contest
  const canAccessContest = (contest: Contest): boolean => {
    // Open to all users
    if (!contest.groupId && (contest.targetType === 'open_arena' || contest.targetType === 'all')) {
      return true;
    }
    // Creator always has access
    if (contest.createdBy && contest.createdBy === currentUserId) {
      return true;
    }
    // Group-scoped assessment: user must belong to the group
    if (contest.groupId) {
      const grp = groups.find((g) => g.id === contest.groupId);
      const belongsToGroup =
        grp &&
        (grp.leaderId === currentUserId ||
          grp.members.some(
            (m) =>
              (m.id === currentUserId ||
                m.username.toLowerCase() === currentUserHandle.toLowerCase()) &&
              m.membershipStatus !== 'pending'
          ));
      if (!belongsToGroup) return false;

      // If specific members inside the group were selected, verify user is invited
      if (contest.targetType === 'selected_friends') {
        const inUserIds = contest.invitedUserIds?.includes(currentUserId);
        const inNames = contest.invitedMembers?.some(
          (name) =>
            name.toLowerCase() === currentUserName.toLowerCase() ||
            name.toLowerCase() === currentUserHandle.toLowerCase()
        );
        return Boolean(inUserIds || inNames);
      }
      return true;
    }
    return false;
  };

  // Sync manual problem count with manual difficulty array
  const handleProblemCountChange = (count: number) => {
    const clamped = Math.max(1, Math.min(8, count || 1));
    setSelectedProblemCount(clamped);
    setManualLevels((prev) => {
      const next = [...prev];
      while (next.length < clamped) {
        const idx = next.length;
        next.push(idx === 0 ? 'Easy' : idx >= clamped - 1 && clamped >= 3 ? 'Hard' : 'Medium');
      }
      return next.slice(0, clamped);
    });
  };

  // Handle Preset Change
  const handleSelectPreset = (preset: OAPreset) => {
    setSelectedPresetId(preset.id);
    if (preset.id === 'custom') {
      setCreationMode('manual');
      return;
    }
    setCreationMode('preset');
    setContestDuration(preset.durationMinutes);
    setSelectedProblemCount(preset.problemsCount);
    setManualLevels([...preset.difficultyMix]);
    setMarksPerQuestion(100);
    setPenaltyPerViolation(10);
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

  // Delete Contest (Creator ONLY)
  const handleDeleteContest = async (contest: Contest) => {
    if (!isContestCreator(contest)) {
      toast({
        type: 'error',
        title: 'Permission Denied',
        message: 'Only the assessment creator can delete this assessment.',
      });
      return;
    }

    if (!window.confirm(`Are you sure you want to delete "${contest.title}"?`)) {
      return;
    }

    const updated = contests.filter((c) => c.id !== contest.id);
    saveContests(updated);

    try {
      const supabase = createClient();
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidPattern.test(contest.id) && uuidPattern.test(currentUserId)) {
        await supabase
          .from('contests')
          .delete()
          .eq('id', contest.id)
          .eq('created_by', currentUserId);
      }
    } catch {
      // Ignore
    }

    toast({
      type: 'info',
      title: 'Assessment Deleted',
      message: `"${contest.title}" was removed from the arena.`,
    });
  };

  // Select Group handler (must belong to group; official guilds require leader)
  const handleSelectGroup = (groupId: string) => {
    const selectedGroup = myGroups.find((g) => g.id === groupId);
    if (!selectedGroup) return;

    if (selectedGroup.type === 'official' && selectedGroup.leaderId !== currentUserId) {
      setRestrictedGroupInfo(selectedGroup);
      setShowLeaderRestrictedModal(true);
      setSelectedGroupId('');
      return;
    }

    setSelectedGroupId(groupId);
    setSelectedTargetFriends(
      selectedGroup.members
        .filter((m) => m.id !== currentUserId && m.membershipStatus !== 'pending')
        .map((m) => m.name)
    );
  };

  // Submit Host Contest Form (Preset or Manual Mode; Synced to Supabase for all accessible members)
  const handleHostContestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestTitle.trim()) {
      toast({ type: 'error', title: 'Assessment title required' });
      return;
    }

    const selectedGroup = contestScope === 'group' ? myGroups.find((g) => g.id === selectedGroupId) : null;
    if (contestScope === 'group' && !selectedGroup) {
      toast({
        type: 'error',
        title: 'Select a group you belong to',
        message: 'To test specific people, create a group with them first and select it here.',
      });
      return;
    }

    if (
      contestScope === 'group' &&
      contestTargetType === 'selected_friends' &&
      selectedTargetFriends.length === 0
    ) {
      toast({
        type: 'error',
        title: 'Select at least one group member',
        message: 'Choose specific members from the group or switch to All Group Members.',
      });
      return;
    }

    const preset = OA_PRESETS.find((p) => p.id === selectedPresetId) || OA_PRESETS[1];
    const effectiveLevels: Array<'Easy' | 'Medium' | 'Hard'> =
      creationMode === 'manual'
        ? manualLevels.slice(0, selectedProblemCount)
        : Array.from({ length: selectedProblemCount }, (_, idx) =>
            preset.difficultyMix[idx % preset.difficultyMix.length]
          );

    // Random question selection matching configured difficulty levels
    const pickedProblems = pickRandomQuestionsByLevels(effectiveLevels, curatedProblemsCatalog);

    const invitedUserIds =
      contestScope === 'group' && selectedGroup
        ? contestTargetType === 'selected_friends'
          ? selectedGroup.members
              .filter((m) => selectedTargetFriends.includes(m.name))
              .map((m) => m.id)
          : selectedGroup.members.map((m) => m.id)
        : [];

    const invitedNames =
      contestScope === 'group' && selectedGroup
        ? contestTargetType === 'selected_friends'
          ? selectedTargetFriends
          : selectedGroup.members.map((m) => m.name)
        : [];

    const visibleDesc =
      creationMode === 'manual'
        ? `Manual Assessment (${effectiveLevels.join(' • ')}) • ${marksPerQuestion} pts/Q • Random scenario-wrapped questions per candidate.`
        : `Standard Online Assessment (${preset.name}) • Random scenario-wrapped questions matching ${effectiveLevels.join(', ')}.`;

    const parsedStart = contestStartInput ? new Date(contestStartInput) : new Date();
    const parsedEnd = contestEndInput
      ? new Date(contestEndInput)
      : new Date(parsedStart.getTime() + contestDuration * 60 * 1000);

    if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime())) {
      toast({ type: 'error', title: 'Invalid Schedule Date/Time', message: 'Please set valid start and end dates.' });
      return;
    }

    if (parsedEnd.getTime() <= parsedStart.getTime()) {
      toast({
        type: 'error',
        title: 'Invalid Time Window',
        message: 'End date/time must be after start date/time.',
      });
      return;
    }

    const safeBuffer = Math.max(0, Math.min(180, Number(bufferMinutes) || 0));
    const startIso = parsedStart.toISOString();
    const endIso = parsedEnd.toISOString();

    // Ensure authentic creator ID even if initial sync was still settling
    let creatorId = currentUserId;
    let creatorDisplayName = currentUserName;
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        creatorId = user.id;
        setCurrentUserId(user.id);
        creatorDisplayName =
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.user_metadata?.display_name ||
          creatorDisplayName;
      }
    } catch {
      // Ignore
    }

    const metaPayload: ContestMetaPayload = {
      presetLevel: creationMode === 'manual' ? 'Manual Custom' : preset.name,
      mode: creationMode,
      questionCount: selectedProblemCount,
      questionLevels: effectiveLevels,
      marksPerQuestion,
      penaltyPerViolation,
      randomizePerCandidate,
      invitedMemberNames: invitedNames,
      createdByName: creatorDisplayName,
      groupName: selectedGroup?.name,
      groupType: selectedGroup ? selectedGroup.type : 'open',
      startTime: startIso,
      endTime: endIso,
      bufferMinutes: safeBuffer,
      maxAttempts: 1,
    };

    const computedStatus = getContestWindowStatus({
      startTime: startIso,
      endTime: endIso,
      durationMinutes: contestDuration,
      bufferMinutes: safeBuffer,
      status: 'live',
    });

    let contestId = `contest-${Date.now()}`;

    // Persist to Supabase public.contests so ALL accessible members see it!
    try {
      const supabase = createClient();
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const validGroupId = selectedGroup && uuidPattern.test(selectedGroup.id) ? selectedGroup.id : null;
      const validCreatorId = uuidPattern.test(creatorId) ? creatorId : null;
      const validInvitedUuids = invitedUserIds.filter((id) => uuidPattern.test(id));

      const { data: inserted, error } = await supabase
        .from('contests')
        .insert({
          title: contestTitle.trim(),
          description: packMetaDescription(visibleDesc, metaPayload),
          group_id: validGroupId,
          created_by: validCreatorId,
          start_time: startIso,
          end_time: endIso,
          duration_minutes: contestDuration,
          status: computedStatus,
          target_type: contestScope === 'open' ? 'all' : contestTargetType,
          invited_user_ids: validInvitedUuids,
          problem_ids: pickedProblems.map((p) => p.id),
        })
        .select()
        .single();

      if (!error && inserted?.id) {
        contestId = inserted.id;
      }
    } catch {
      // Offline / demo fallback
    }

    const newContest: Contest = {
      id: contestId,
      title: contestTitle.trim(),
      description: visibleDesc,
      presetLevel: metaPayload.presetLevel,
      mode: creationMode,
      questionLevels: effectiveLevels,
      marksPerQuestion,
      penaltyPerViolation,
      randomizePerCandidate,
      groupId: selectedGroup?.id,
      groupName: selectedGroup?.name,
      groupType: selectedGroup ? selectedGroup.type : 'open',
      createdBy: creatorId,
      createdByName: creatorDisplayName,
      targetType: contestScope === 'open' ? 'open_arena' : contestTargetType,
      invitedUserIds,
      invitedMembers: invitedNames,
      durationMinutes: contestDuration,
      startTime: startIso,
      endTime: endIso,
      bufferMinutes: safeBuffer,
      maxAttempts: 1,
      recordedScores: [],
      status: computedStatus,
      problemIds: pickedProblems.map((p) => p.id),
      problemTitles: pickedProblems.map((p, idx) => getScenarioTitleForSlug(p.slug, idx)),
      participantsCount:
        contestScope === 'open'
          ? 1
          : contestTargetType === 'selected_friends'
          ? selectedTargetFriends.length + 1
          : Math.max(1, selectedGroup?.members.length || 1),
    };

    const updated = [newContest, ...contests];
    saveContests(updated);
    setShowHostContestModal(false);
    setContestTitle('');
    setActiveTab(computedStatus === 'upcoming' ? 'upcoming' : 'live');

    toast({
      type: 'success',
      title: 'Assessment Published & Synced! 🚀',
      message:
        computedStatus === 'upcoming'
          ? `"${newContest.title}" scheduled for ${formatWindowDateTime(startIso)} (+${safeBuffer}m buffer).`
          : contestScope === 'open'
          ? `"${newContest.title}" is now live for ALL users.`
          : `"${newContest.title}" is now synced for ${selectedGroup?.name}.`,
    });
  };

  // Start Assessment (Enforces time window + buffer, single attempt per person, random questions)
  const handleStartOA = async (contest: Contest) => {
    if (!canAccessContest(contest)) {
      toast({
        type: 'error',
        title: 'Access Restricted',
        message: 'You must be an invited member of the target group to enter this assessment.',
      });
      return;
    }

    const liveWindowStatus = getContestWindowStatus(contest, Date.now());
    if (liveWindowStatus === 'upcoming') {
      toast({
        type: 'warning',
        title: 'Assessment Not Started Yet',
        message: `Scheduled to open at ${formatWindowDateTime(contest.startTime)}.`,
      });
      return;
    }
    if (liveWindowStatus === 'ended') {
      toast({
        type: 'error',
        title: 'Assessment Window Closed',
        message: 'The scheduled test window and grace buffer have ended.',
      });
      return;
    }

    // Check if restoring an active unsubmitted session for this exact assessment
    let hasActiveRecoveryForThis = false;
    try {
      const recRaw = localStorage.getItem('mergegrid_active_assessment_recovery');
      const rec = recRaw ? JSON.parse(recRaw) : null;
      if (rec && !rec.finished && rec.contest?.id === contest.id) {
        hasActiveRecoveryForThis = true;
      }
    } catch {
      // Ignore
    }

    if (!hasActiveRecoveryForThis) {
      // Single-attempt enforcement across local cache + Supabase
      if (attemptedContestMap[contest.id]) {
        toast({
          type: 'error',
          title: 'Single Attempt Only',
          message: `You have already completed "${contest.title}". Multiple attempts are not permitted.`,
        });
        return;
      }

      try {
        const supabase = createClient();
        const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        let effectiveUid = currentUserId;
        if (!uuidPattern.test(effectiveUid)) {
          const { data: { user } } = await supabase.auth.getUser();
          if (user?.id) effectiveUid = user.id;
        }
        if (uuidPattern.test(effectiveUid)) {
          const { data: existingRows } = await supabase
            .from('user_assessment_results')
            .select('id, score, max_score, status, created_at')
            .eq('contest_id', contest.id)
            .eq('user_id', effectiveUid)
            .limit(1);
          if (existingRows && existingRows.length > 0) {
            const existing = existingRows[0];
            setAttemptedContestMap((prev) => ({
              ...prev,
              [contest.id]: {
                score: existing.score,
                maxScore: existing.max_score,
                status: existing.status || 'completed',
                date: existing.created_at,
              },
            }));
            toast({
              type: 'error',
              title: 'Single Attempt Only',
              message: `Your attempt for "${contest.title}" is already recorded (${existing.score}/${existing.max_score}).`,
            });
            return;
          }
        }
      } catch {
        // Offline fallback already checked via attemptedContestMap
      }
    }

    let rawProblems: Problem[] = [];
    if (contest.questionLevels && contest.questionLevels.length > 0 && contest.randomizePerCandidate !== false) {
      // Fresh random selection per candidate matching the creator's specified difficulty levels
      rawProblems = pickRandomQuestionsByLevels(contest.questionLevels, curatedProblemsCatalog);
    } else {
      const base = contest.problemIds
        .map((id) => curatedProblemsCatalog.find((p) => p.id === id))
        .filter((p): p is Problem => !!p);
      // Shuffle order randomly
      rawProblems = [...base].sort(() => Math.random() - 0.5);
    }

    // Encapsulate every picked question into a real-world scenario (no direct LeetCode questions)
    const problems: ScenarioProblem[] = rawProblems.map((p, idx) =>
      encapsulateContestProblem(p, idx)
    );

    if (problems.length === 0) {
      toast({ type: 'error', title: 'Problems not found', message: 'Unable to load contest problems.' });
      return;
    }

    // Cap test timer to remaining hard window (endTime + bufferMinutes) if applicable
    const startMs = contest.startTime ? Date.parse(contest.startTime) : Date.now();
    const baseEndMs = contest.endTime
      ? Date.parse(contest.endTime)
      : startMs + contest.durationMinutes * 60 * 1000;
    const hardEndMs =
      (Number.isNaN(baseEndMs) ? Date.now() + contest.durationMinutes * 60 * 1000 : baseEndMs) +
      Math.max(0, contest.bufferMinutes ?? 0) * 60 * 1000;
    const secondsUntilCutoff = Math.max(10, Math.floor((hardEndMs - Date.now()) / 1000));
    const effectiveDurationSec = contest.endTime
      ? Math.min(contest.durationMinutes * 60, secondsUntilCutoff)
      : contest.durationMinutes * 60;

    awayPhaseRef.current = 'focused';
    setActiveOAContest(contest);
    setAssessmentQuestions(problems);
    setCurrentQuestionIndex(0);
    setRemainingSeconds(effectiveDurationSec);
    setTabViolations(0);
    setAiViolations(0);
    setTapTapViolations(0);
    violationsCountRef.current = { tab: 0, ai: 0, tap: 0 };
    setWasStoppedFromTest(false);
    setStoppedReason('');
    keystrokeHistoryRef.current = [];
    setViolationNotice(null);
    setShowViolationModal(false);
    setAssessmentFinished(false);
    setFinalScorecard(null);
    setVisibleResultsMap({});
    setWorkbenchViewTab('description');

    const initialCodeMap: Record<number, string> = {};
    problems.forEach((p, idx) => {
      initialCodeMap[idx] = getProblemStarterCode(p, assessmentLanguage as SupportedLanguage);
    });
    setAssessmentCode(initialCodeMap);
  };

  // View Synced Results, Full Attendee Roster, Creator Score Recording & Export
  const handleViewResults = async (contest: Contest) => {
    setResultsContest(contest);
    setIsLoadingResults(true);
    setContestResultsList([]);

    const qCount = contest.questionLevels?.length || contest.problemIds?.length || 3;
    const defaultMaxScore = qCount * (contest.marksPerQuestion || 100);
    const savedOverrides = new Map<string, RecordedAttendeeScore>();
    (contest.recordedScores || []).forEach((rs) => {
      if (rs.userId) savedOverrides.set(rs.userId, rs);
      if (rs.candidateName) savedOverrides.set(rs.candidateName.toLowerCase(), rs);
    });

    try {
      const supabase = createClient();
      const [{ data: dbResults }, { data: dbProfiles }, { data: dbIncidents }] = await Promise.all([
        supabase
          .from('user_assessment_results')
          .select('*')
          .eq('contest_id', contest.id)
          .order('score', { ascending: false }),
        supabase.from('profiles').select('id, display_name, username'),
        supabase
          .from('proctor_incidents')
          .select('id, user_id, is_dismissed')
          .eq('contest_id', contest.id),
      ]);

      const incidentByUser = new Map<string, { id: string; isDismissed: boolean }>();
      (dbIncidents || []).forEach((inc: any) => {
        if (inc.user_id) {
          incidentByUser.set(inc.user_id, { id: inc.id, isDismissed: Boolean(inc.is_dismissed) });
        }
      });
      try {
        const localIncRaw = localStorage.getItem('mergegrid_proctor_incidents');
        const localInc: ProctorIncident[] = localIncRaw ? JSON.parse(localIncRaw) : [];
        localInc
          .filter((i) => i.contestId === contest.id)
          .forEach((i) => {
            if (!incidentByUser.has(i.candidateId)) {
              incidentByUser.set(i.candidateId, { id: i.id, isDismissed: Boolean(i.isDismissed) });
            }
          });
      } catch {
        // Ignore
      }

      const profMap = new Map<string, string>();
      (dbProfiles || []).forEach((p: any) => {
        profMap.set(p.id, p.display_name || p.username || 'Developer');
      });

      const mergedByUserKey = new Map<
        string,
        {
          id: string;
          userId: string;
          candidateName: string;
          score: number;
          maxScore: number;
          baseScore: number;
          penaltyPoints: number;
          passedCases: number;
          totalCases: number;
          tabViolations: number;
          aiViolations: number;
          tapTapViolations: number;
          integrityPercent: number;
          status: string;
          createdAt: string;
          recordedScore: number;
          remarks: string;
          hasSubmitted: boolean;
          hasActiveFlag?: boolean;
          incidentId?: string;
        }
      >();

      // 1. Add Supabase submitted results
      (dbResults || []).forEach((r: any) => {
        const candidateName = profMap.get(r.user_id) || (r.user_id === currentUserId ? currentUserName : 'Participant');
        const tapCount =
          typeof r.question_scores === 'object' && !Array.isArray(r.question_scores)
            ? Number(r.question_scores?.tapTapViolations || 0)
            : 0;
        const integrityPct = computeIntegrityPercent(r.tab_violations || 0, r.ai_violations || 0, tapCount);
        const override = savedOverrides.get(r.user_id) || savedOverrides.get(candidateName.toLowerCase());
        const incInfo = incidentByUser.get(r.user_id);
        const isTerminated = r.status === 'terminated_for_ai' || integrityPct < 40;
        const hasActiveFlag = incInfo ? !incInfo.isDismissed : isTerminated && override?.status !== 'flag_cleared';
        mergedByUserKey.set(r.user_id || r.id, {
          id: r.id,
          userId: r.user_id || r.id,
          candidateName,
          score: r.score,
          maxScore: r.max_score || defaultMaxScore,
          baseScore: r.base_score,
          penaltyPoints: r.penalty_points || 0,
          passedCases: r.passed_cases,
          totalCases: r.total_cases,
          tabViolations: r.tab_violations || 0,
          aiViolations: r.ai_violations || 0,
          tapTapViolations: tapCount,
          integrityPercent: integrityPct,
          status: override?.status === 'flag_cleared' || incInfo?.isDismissed ? 'flag_cleared' : (r.status || 'completed'),
          createdAt: r.created_at,
          recordedScore: override?.recordedScore ?? r.score,
          remarks: override?.remarks || '',
          hasSubmitted: true,
          hasActiveFlag,
          incidentId: incInfo?.id,
        });
      });

      // 2. Merge local history entries for offline/demo submissions
      const localRaw = localStorage.getItem('mergegrid_assessment_history');
      const localList: UserAssessmentRecord[] = localRaw ? JSON.parse(localRaw) : [];
      localList
        .filter((item) => item.contestId === contest.id)
        .forEach((item) => {
          const uid = item.userId || currentUserId;
          const cname = item.candidateName || currentUserName;
          if (!mergedByUserKey.has(uid)) {
            const override = savedOverrides.get(uid) || savedOverrides.get(cname.toLowerCase());
            const integrityPct =
              item.integrityScore ??
              computeIntegrityPercent(item.tabViolations || 0, item.aiViolations || 0, item.tapTapViolations || 0);
            const incInfo = incidentByUser.get(uid);
            const hasActiveFlag = incInfo
              ? !incInfo.isDismissed
              : (item.status === 'terminated_for_ai' || integrityPct < 40) && override?.status !== 'flag_cleared';
            mergedByUserKey.set(uid, {
              id: item.id,
              userId: uid,
              candidateName: cname,
              score: item.finalScore,
              maxScore: item.maxScore || defaultMaxScore,
              baseScore: item.baseScore,
              penaltyPoints: item.penaltyPoints,
              passedCases: item.passedCases,
              totalCases: item.totalCases,
              tabViolations: item.tabViolations || 0,
              aiViolations: item.aiViolations || 0,
              tapTapViolations: item.tapTapViolations || 0,
              integrityPercent: integrityPct,
              status: override?.status === 'flag_cleared' || incInfo?.isDismissed ? 'flag_cleared' : item.status,
              createdAt: item.date,
              recordedScore: override?.recordedScore ?? item.finalScore,
              remarks: override?.remarks || '',
              hasSubmitted: true,
              hasActiveFlag,
              incidentId: incInfo?.id,
            });
          }
        });

      // 3. For group-scoped contests or creator view, include all invited/group members who have not submitted yet
      if (contest.groupId) {
        const grp = groups.find((g) => g.id === contest.groupId);
        const rosterMembers = grp
          ? contest.targetType === 'selected_friends'
            ? grp.members.filter(
                (m) =>
                  contest.invitedUserIds?.includes(m.id) ||
                  contest.invitedMembers?.some((n) => n.toLowerCase() === m.name.toLowerCase()) ||
                  m.id === contest.createdBy
              )
            : grp.members
          : [];

        rosterMembers.forEach((m) => {
          if (m.id === contest.createdBy) return; // Don't mark creator absent if they didn't take their own test
          if (!mergedByUserKey.has(m.id)) {
            const override = savedOverrides.get(m.id) || savedOverrides.get(m.name.toLowerCase());
            mergedByUserKey.set(m.id, {
              id: `pending-${m.id}`,
              userId: m.id,
              candidateName: m.name,
              score: 0,
              maxScore: defaultMaxScore,
              baseScore: 0,
              penaltyPoints: 0,
              passedCases: 0,
              totalCases: qCount * 12,
              tabViolations: 0,
              aiViolations: 0,
              tapTapViolations: 0,
              integrityPercent: override?.integrityPercent ?? 100,
              status: override?.status || 'not_attempted',
              createdAt: override?.recordedAt || '',
              recordedScore: override?.recordedScore ?? 0,
              remarks: override?.remarks || '',
              hasSubmitted: false,
            });
          }
        });
      }

      // 4. Include any additional creator-recorded rows
      (contest.recordedScores || []).forEach((rs) => {
        if (!mergedByUserKey.has(rs.userId)) {
          mergedByUserKey.set(rs.userId, {
            id: `rec-${rs.userId}`,
            userId: rs.userId,
            candidateName: rs.candidateName,
            score: rs.recordedScore,
            maxScore: rs.maxScore || defaultMaxScore,
            baseScore: rs.recordedScore,
            penaltyPoints: 0,
            passedCases: 0,
            totalCases: qCount * 12,
            tabViolations: 0,
            aiViolations: 0,
            tapTapViolations: 0,
            integrityPercent: rs.integrityPercent ?? 100,
            status: rs.status || 'recorded',
            createdAt: rs.recordedAt,
            recordedScore: rs.recordedScore,
            remarks: rs.remarks || '',
            hasSubmitted: true,
          });
        }
      });

      const finalRows = Array.from(mergedByUserKey.values()).sort(
        (a, b) => Number(b.hasSubmitted) - Number(a.hasSubmitted) || b.recordedScore - a.recordedScore || b.score - a.score
      );
      setContestResultsList(finalRows);
    } catch {
      // Ignore
    } finally {
      setIsLoadingResults(false);
    }
  };

  // Creator: Record & Persist Official Attendee Scores
  const handleSaveRecordedScores = async () => {
    if (!resultsContest || !isContestCreator(resultsContest)) {
      toast({
        type: 'error',
        title: 'Creator Only',
        message: 'Only the assessment creator can record official attendee marks.',
      });
      return;
    }

    setIsSavingScores(true);
    try {
      const nowIso = new Date().toISOString();
      const recordedEntries: RecordedAttendeeScore[] = contestResultsList.map((row) => ({
        userId: row.userId,
        candidateName: row.candidateName,
        recordedScore: Math.max(0, Number(row.recordedScore) || 0),
        maxScore: row.maxScore,
        integrityPercent: row.integrityPercent,
        status: row.hasSubmitted ? row.status : row.remarks ? 'recorded' : 'not_attempted',
        remarks: row.remarks || '',
        recordedAt: row.createdAt || nowIso,
      }));

      const metaPayload: ContestMetaPayload = {
        presetLevel: resultsContest.presetLevel,
        mode: resultsContest.mode,
        questionCount: resultsContest.questionLevels?.length || resultsContest.problemIds.length,
        questionLevels: resultsContest.questionLevels,
        marksPerQuestion: resultsContest.marksPerQuestion,
        penaltyPerViolation: resultsContest.penaltyPerViolation,
        randomizePerCandidate: resultsContest.randomizePerCandidate,
        invitedMemberNames: resultsContest.invitedMembers,
        createdByName: resultsContest.createdByName,
        groupName: resultsContest.groupName,
        groupType: resultsContest.groupType,
        startTime: resultsContest.startTime,
        endTime: resultsContest.endTime,
        bufferMinutes: resultsContest.bufferMinutes,
        maxAttempts: resultsContest.maxAttempts ?? 1,
        recordedScores: recordedEntries,
      };

      const packedDesc = packMetaDescription(resultsContest.description, metaPayload);

      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidPattern.test(resultsContest.id) && uuidPattern.test(currentUserId)) {
        const supabase = createClient();
        await supabase
          .from('contests')
          .update({ description: packedDesc })
          .eq('id', resultsContest.id)
          .eq('created_by', currentUserId);
      }

      const updatedContest: Contest = {
        ...resultsContest,
        recordedScores: recordedEntries,
      };
      setResultsContest(updatedContest);
      saveContests(contests.map((c) => (c.id === updatedContest.id ? updatedContest : c)));

      toast({
        type: 'success',
        title: 'Attendee Scores Recorded ✅',
        message: `Saved official marks for ${recordedEntries.length} attendee(s) in "${resultsContest.title}".`,
      });
    } catch {
      toast({
        type: 'error',
        title: 'Save Failed',
        message: 'Unable to record scores right now.',
      });
    } finally {
      setIsSavingScores(false);
    }
  };

  // Particular Test Organizer ONLY: Approve & Clear Candidate Cheating Flag
  const handleApproveAttendeeFlag = async (attendeeRow: (typeof contestResultsList)[number]) => {
    if (!resultsContest || !isContestCreator(resultsContest)) {
      toast({
        type: 'error',
        title: 'Organizer Only',
        message: 'Only the particular organizer who created this assessment can approve and clear flags.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    try {
      const supabase = createClient();
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidPattern.test(attendeeRow.userId)) {
        const approvedOrganizers = [
          {
            id: resultsContest.createdBy || currentUserId,
            name: resultsContest.createdByName || currentUserName,
            role: 'Assessment Organizer',
            hasApprovedDismissal: true,
            votedAt: nowIso,
          },
        ];
        await supabase
          .from('proctor_incidents')
          .update({
            is_dismissed: true,
            dismissed_at: nowIso,
            organizers: approvedOrganizers,
          })
          .eq('contest_id', resultsContest.id)
          .eq('user_id', attendeeRow.userId);
      }
    } catch {
      // Fall back cleanly to local update
    }

    // Update local proctor incidents cache
    try {
      const rawInc = localStorage.getItem('mergegrid_proctor_incidents');
      const incList: ProctorIncident[] = rawInc ? JSON.parse(rawInc) : [];
      const updatedInc = incList.map((inc) =>
        inc.contestId === resultsContest.id && inc.candidateId === attendeeRow.userId
          ? {
              ...inc,
              isDismissed: true,
              dismissedAt: nowIso,
              organizers: inc.organizers.map((o) => ({
                ...o,
                hasApprovedDismissal: true,
                votedAt: nowIso,
              })),
            }
          : inc
      );
      localStorage.setItem('mergegrid_proctor_incidents', JSON.stringify(updatedInc));

      if (attendeeRow.userId === currentUserId) {
        const stillFlagged = updatedInc.some((i) => !i.isDismissed && i.candidateId === currentUserId);
        const savedProf = localStorage.getItem('mergegrid_user_profile');
        if (savedProf && !stillFlagged) {
          const parsedP = JSON.parse(savedProf);
          localStorage.setItem(
            'mergegrid_user_profile',
            JSON.stringify({ ...parsedP, is_flagged_for_ai: false })
          );
        }
      }
    } catch {
      // Ignore
    }

    const updatedRows = contestResultsList.map((r) =>
      r.userId === attendeeRow.userId
        ? {
            ...r,
            status: 'flag_cleared',
            hasActiveFlag: false,
            remarks: r.remarks || `Flag approved & cleared by ${resultsContest.createdByName || 'Organizer'}`,
          }
        : r
    );
    setContestResultsList(updatedRows);

    toast({
      type: 'success',
      title: 'Candidate Flag Approved & Cleared',
      message: `${attendeeRow.candidateName}'s integrity flag for "${resultsContest.title}" was cleared by the organizer.`,
    });
  };

  // Export Contest Results & Integrity Report (CSV / JSON)
  const handleExportResults = (format: 'csv' | 'json') => {
    if (!resultsContest || contestResultsList.length === 0) {
      toast({ type: 'warning', title: 'Nothing to Export', message: 'No attendee rows available to export.' });
      return;
    }

    const slugTitle = resultsContest.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (format === 'json') {
      const payload = {
        contestId: resultsContest.id,
        title: resultsContest.title,
        startTime: resultsContest.startTime,
        endTime: resultsContest.endTime,
        bufferMinutes: resultsContest.bufferMinutes ?? 0,
        exportedAt: new Date().toISOString(),
        attendees: contestResultsList.map((r, i) => ({
          rank: i + 1,
          candidateName: r.candidateName,
          userId: r.userId,
          status: r.status,
          passedCases: r.passedCases,
          totalCases: r.totalCases,
          baseScore: r.baseScore,
          integrityPercent: r.integrityPercent,
          tabViolations: r.tabViolations,
          aiPasteViolations: r.aiViolations,
          tapTapViolations: r.tapTapViolations,
          computedScore: r.score,
          recordedScore: r.recordedScore,
          maxScore: r.maxScore,
          remarks: r.remarks,
          submittedAt: r.createdAt,
        })),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slugTitle || 'assessment'}-results.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const headers = [
        'Rank',
        'Candidate Name',
        'Candidate ID',
        'Status',
        'Cases Passed',
        'Total Cases',
        'Base Marks',
        'Integrity %',
        'Tab Exits',
        'Paste/AI Flags',
        'Bot Flags',
        'Auto Final Score',
        'Recorded Score',
        'Max Score',
        'Remarks',
        'Submitted At',
      ];
      const csvRows = [
        headers.map(esc).join(','),
        ...contestResultsList.map((r, i) =>
          [
            i + 1,
            r.candidateName,
            r.userId,
            r.status,
            r.passedCases,
            r.totalCases,
            r.baseScore,
            `${r.integrityPercent}%`,
            r.tabViolations,
            r.aiViolations,
            r.tapTapViolations,
            r.score,
            r.recordedScore,
            r.maxScore,
            r.remarks,
            r.createdAt || 'Not Attempted',
          ]
            .map(esc)
            .join(',')
        ),
      ];
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slugTitle || 'assessment'}-results.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }

    toast({
      type: 'success',
      title: `Exported ${format.toUpperCase()}`,
      message: `Downloaded ${contestResultsList.length} attendee result row(s).`,
    });
  };

  // Keep violations ref in sync for event handlers
  useEffect(() => {
    violationsCountRef.current = {
      tab: tabViolations,
      ai: aiViolations,
      tap: tapTapViolations,
    };
  }, [tabViolations, aiViolations, tapTapViolations]);

  // Restore active unsubmitted assessment automatically if tab/portal accidentally closed or refreshed
  useEffect(() => {
    try {
      const raw = localStorage.getItem('mergegrid_active_assessment_recovery');
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.contest && Array.isArray(saved.questions) && saved.questions.length > 0 && !saved.finished) {
        const elapsedSec = Math.max(0, Math.floor((Date.now() - (saved.savedAt || Date.now())) / 1000));
        const nextRemaining = Math.max(10, (saved.remainingSeconds || 60) - elapsedSec);
        setActiveOAContest(saved.contest);
        setAssessmentQuestions(
          saved.questions.map((q: Problem, idx: number) => encapsulateContestProblem(q, idx))
        );
        setAssessmentCode(saved.code || {});
        if (saved.language) setAssessmentLanguage(saved.language);
        setRemainingSeconds(nextRemaining);
        setTabViolations(saved.tabViolations || 0);
        setAiViolations(saved.aiViolations || 0);
        setTapTapViolations(saved.tapTapViolations || 0);
        setAssessmentFinished(false);
        toast({
          type: 'info',
          title: 'Assessment Session Restored',
          message: 'Recovered your active test after portal reload with zero integrity penalty.',
        });
      }
    } catch {
      // Ignore
    }
  }, []);

  // Auto-save active test state so accidental close/refresh preserves progress without false integrity drop
  useEffect(() => {
    if (!activeOAContest || assessmentFinished) return;
    try {
      localStorage.setItem(
        'mergegrid_active_assessment_recovery',
        JSON.stringify({
          contest: activeOAContest,
          questions: assessmentQuestions,
          code: assessmentCode,
          language: assessmentLanguage,
          remainingSeconds,
          tabViolations,
          aiViolations,
          tapTapViolations,
          finished: false,
          savedAt: Date.now(),
        })
      );
    } catch {
      // Ignore
    }
  }, [
    activeOAContest,
    assessmentFinished,
    assessmentQuestions,
    assessmentCode,
    assessmentLanguage,
    remainingSeconds,
    tabViolations,
    aiViolations,
    tapTapViolations,
  ]);

  // Timer, Navigation Lock, Accidental Exit Protection & Exit/Return State Machine
  // State transitions:
  //   'focused' -> (hidden 250ms / blur 450ms) -> 'away'  [records EXACTLY ONE violation]
  //   'away' -> (focus / visible / user click in page) -> 'returning' -> (1200ms steady focus) -> 'focused'
  // Guarantees:
  //   1. Exiting AND re-entering NEVER flags twice (re-entry bounces are absorbed by 'returning' settle window).
  //   2. Quick switches (>250-450ms) or split-screen focus loss are reliably detected (1s heartbeat backup too).
  //   3. Auto-flags and exits ONLY when integrity falls strictly below 40%.
  useEffect(() => {
    if (!activeOAContest || assessmentFinished) return;

    const recordSingleExitViolation = () => {
      if (awayPhaseRef.current === 'away' || awayPhaseRef.current === 'returning') return;
      awayPhaseRef.current = 'away';

      const nextTab = violationsCountRef.current.tab + 1;
      violationsCountRef.current.tab = nextTab;
      const { ai, tap } = violationsCountRef.current;
      const nextIntegrity = computeIntegrityPercent(nextTab, ai, tap);

      setTabViolations(nextTab);

      if (nextIntegrity < 40) {
        setViolationNotice({
          type: 'tab_switch',
          message: `Integrity fell to ${nextIntegrity}% (below 40% threshold) due to repeated site exits. Candidate flagged and assessment submitted.`,
        });
        setShowViolationModal(true);
        setTimeout(() => {
          submitLatestRef.current(
            true,
            true,
            `Integrity dropped below 40% (${nextIntegrity}%) after ${nextTab} site exits.`
          );
        }, 600);
      } else {
        setViolationNotice({
          type: 'tab_switch',
          message: `Window/tab switch detected (#${nextTab}). Current Integrity: ${nextIntegrity}%. Returning to the test never adds another flag—keep Integrity at or above 40%.`,
        });
        setShowViolationModal(true);
      }
    };

    const scheduleExitCheck = (delayMs: number) => {
      if (awayPhaseRef.current !== 'focused') return;
      awayPhaseRef.current = 'pending_exit';

      if (exitGraceTimerRef.current) {
        clearTimeout(exitGraceTimerRef.current);
      }

      exitGraceTimerRef.current = setTimeout(() => {
        exitGraceTimerRef.current = null;
        if (awayPhaseRef.current !== 'pending_exit') return;

        // Re-check whether user actually left or lost focus
        if (!document.hidden && document.hasFocus()) {
          awayPhaseRef.current = 'focused';
          return;
        }

        recordSingleExitViolation();
      }, delayMs);
    };

    const handleReturnToTest = () => {
      if (exitGraceTimerRef.current) {
        clearTimeout(exitGraceTimerRef.current);
        exitGraceTimerRef.current = null;
      }

      if (awayPhaseRef.current === 'pending_exit') {
        // Returned within the brief flicker threshold (<250-450ms)
        awayPhaseRef.current = 'focused';
        return;
      }

      if (awayPhaseRef.current === 'away') {
        // Transition through 'returning' settle phase so re-entering / clicking modal NEVER re-triggers exit
        awayPhaseRef.current = 'returning';
        if (returnSettleTimerRef.current) {
          clearTimeout(returnSettleTimerRef.current);
        }
        returnSettleTimerRef.current = setTimeout(() => {
          returnSettleTimerRef.current = null;
          if (!document.hidden && document.hasFocus()) {
            awayPhaseRef.current = 'focused';
          } else {
            awayPhaseRef.current = 'away';
          }
        }, 1200);
      }
    };

    const timer = setInterval(() => {
      // Reconcile state every second so switches are NEVER missed and state NEVER gets stuck 'away'
      if (awayPhaseRef.current === 'focused' && (document.hidden || !document.hasFocus())) {
        recordSingleExitViolation();
      } else if (awayPhaseRef.current === 'away' && !document.hidden && document.hasFocus()) {
        handleReturnToTest();
      }

      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitLatestRef.current(true, false, '');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Block Browser Back button while assessment is active
    window.history.pushState(null, '', window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, '', window.location.href);
      toast({
        type: 'warning',
        title: 'Navigation Locked',
        message: 'Submit your assessment before leaving this page.',
      });
    };

    // Warn on accidental tab close / page reload
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        scheduleExitCheck(250);
      } else {
        handleReturnToTest();
      }
    };

    const handleWindowBlur = () => {
      // Ignore internal <select> dropdown interaction inside our own focused tab
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'SELECT' && !document.hidden) {
        return;
      }
      scheduleExitCheck(450);
    };

    const handleWindowFocus = () => {
      handleReturnToTest();
    };

    const handlePageInteraction = () => {
      if (awayPhaseRef.current === 'away' && !document.hidden && document.hasFocus()) {
        handleReturnToTest();
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('pointerdown', handlePageInteraction, true);
    window.addEventListener('keydown', handlePageInteraction, true);

    return () => {
      clearInterval(timer);
      if (exitGraceTimerRef.current) {
        clearTimeout(exitGraceTimerRef.current);
        exitGraceTimerRef.current = null;
      }
      if (returnSettleTimerRef.current) {
        clearTimeout(returnSettleTimerRef.current);
        returnSettleTimerRef.current = null;
      }
      awayPhaseRef.current = 'focused';
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('pointerdown', handlePageInteraction, true);
      window.removeEventListener('keydown', handlePageInteraction, true);
    };
  }, [activeOAContest?.id, assessmentFinished]);

  // Run Real Sandboxed Evaluation on Visible Test Cases via /api/judge
  const handleRunVisibleTests = async () => {
    const currentQ = assessmentQuestions[currentQuestionIndex];
    if (!currentQ) return;
    setIsEvaluatingSample(true);

    try {
      const code = assessmentCode[currentQuestionIndex] || '';
      const res = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemSlug: currentQ.slug,
          problemTitle: currentQ.title,
          language: assessmentLanguage,
          code,
          mode: 'run',
          examples: currentQ.examples,
        }),
      });
      const judgeRes: JudgeResponse = await res.json();

      const mappedVisible: TestCaseResult[] = (judgeRes.testResults || [])
        .filter((r) => r.isVisible)
        .map((r) => ({
          testCase: {
            id: r.id,
            name: r.name,
            input: r.input || '',
            expectedOutput: r.expected || '',
            isVisible: true,
          },
          passed: r.passed,
          actualOutput: r.actual || (judgeRes.errorDetails?.message ?? 'Error'),
          executionTimeMs: r.runtimeMs,
          error: r.error || judgeRes.errorDetails?.message,
        }));

      // If compilation/syntax error prevented per-case execution, map visible slots with the compiler error
      const finalVisible =
        mappedVisible.length > 0
          ? mappedVisible
          : getAssessmentTestCases(currentQ)
              .filter((t) => t.isVisible)
              .map((t) => ({
                testCase: t,
                passed: false,
                actualOutput: judgeRes.verdict || 'Compilation Error',
                executionTimeMs: 0,
                error: judgeRes.errorDetails?.message || 'Compilation Error',
              }));

      setVisibleResultsMap((prev) => ({
        ...prev,
        [currentQuestionIndex]: finalVisible,
      }));
      setWorkbenchViewTab('test_cases');

      const passedVisible = finalVisible.filter((r) => r.passed).length;
      if (judgeRes.status === 'success' && passedVisible === finalVisible.length) {
        toast({
          type: 'success',
          title: 'Visible Tests Passed! ✅',
          message: `All ${passedVisible}/${finalVisible.length} visible test cases executed successfully.`,
        });
      } else {
        toast({
          type: 'error',
          title: `${passedVisible}/${finalVisible.length} Visible Tests Passed`,
          message: judgeRes.errorDetails?.message || 'Review the outputs and constraints below.',
        });
      }
    } catch {
      toast({
        type: 'error',
        title: 'Evaluation Error',
        message: 'Could not reach the judge service.',
      });
    } finally {
      setIsEvaluatingSample(false);
    }
  };

  // Helper to record proctoring incident & mark profile when stopped (ONLY real test organizer listed—no virtual accounts)
  const recordProctorIncidentAndFlagProfile = (reason: string, record: UserAssessmentRecord) => {
    const violationsSummary = [
      record.tapTapViolations > 0 ? `${record.tapTapViolations}x Auto-Typing Bot detections` : '',
      record.aiViolations > 0 ? `${record.aiViolations}x External AI / Clipboard Paste detections` : '',
      record.tabViolations > 0 ? `${record.tabViolations}x Site/Tab Exit detections` : '',
      reason ? reason : '',
    ].filter(Boolean);

    const realOrganizer = {
      id: activeOAContest?.createdBy || '',
      name: activeOAContest?.createdByName || 'Assessment Organizer',
      role: 'Assessment Organizer',
      hasApprovedDismissal: false,
    };

    const incident: ProctorIncident = {
      id: `incident-${Date.now()}`,
      contestId: activeOAContest?.id || 'contest-oa',
      contestTitle: activeOAContest?.title || 'Online Assessment',
      candidateId: currentUserId,
      candidateName: currentUserName,
      timestamp: new Date().toISOString(),
      violationsSummary,
      tabViolations: record.tabViolations,
      aiViolations: record.aiViolations,
      tapTapViolations: record.tapTapViolations,
      wasStoppedFromTest: true,
      requiredApprovalPercent: 100, // Only the particular organizer of this test can approve dismissal
      organizers: [realOrganizer],
      isDismissed: false,
    };

    // Save incident to local storage
    try {
      const savedIncidents = localStorage.getItem('mergegrid_proctor_incidents');
      const parsed = savedIncidents ? JSON.parse(savedIncidents) : [];
      localStorage.setItem('mergegrid_proctor_incidents', JSON.stringify([incident, ...parsed]));
    } catch {
      // Ignore
    }

    // Mark user profile & persist incident to Supabase for the particular test organizer to review
    try {
      const savedProfile = localStorage.getItem('mergegrid_user_profile');
      const p = savedProfile ? JSON.parse(savedProfile) : {};
      const updatedProfile = {
        ...p,
        is_flagged_for_ai: true,
        ai_flags_count: (p.ai_flags_count || 0) + 1,
      };
      localStorage.setItem('mergegrid_user_profile', JSON.stringify(updatedProfile));

      const supabase = createClient();
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          supabase.from('proctor_incidents').insert({
            user_id: user.id,
            contest_id: incident.contestId,
            contest_title: incident.contestTitle,
            violations: incident.violationsSummary,
            organizers: incident.organizers as unknown as import('@/lib/supabase/database.types').Json,
            required_approval_percent: 100,
            is_dismissed: false,
          });
          supabase.from('profiles').update({
            is_flagged_for_ai: true,
            ai_flags_count: updatedProfile.ai_flags_count,
            updated_at: new Date().toISOString(),
          }).eq('id', user.id);
        }
      });
    } catch {
      // Ignore
    }
  };

  // Immediate termination when candidate uses AI / Tap Tap repeatedly
  const handleTerminateCandidateForAI = (reason: string) => {
    setWasStoppedFromTest(true);
    setStoppedReason(reason);
    handleSubmitAssessment(true, true, reason);
  };

  // Submit Final Assessment (Evaluates Visible + Hidden test cases via /api/judge; marks based on test cases passed + integrity)
  const handleSubmitAssessment = async (
    isAuto: boolean = false,
    wasTerminatedForCheating: boolean = false,
    terminationReason: string = ''
  ) => {
    const qMaxScore = activeOAContest?.marksPerQuestion || 100;
    const qPenalty = activeOAContest?.penaltyPerViolation ?? 10;

    const questionEvaluations: ProblemEvaluationResult[] = await Promise.all(
      assessmentQuestions.map(async (q, idx) => {
        const code = assessmentCode[idx] || '';
        try {
          const res = await fetch('/api/judge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              problemSlug: q.slug,
              problemTitle: q.title,
              language: assessmentLanguage,
              code,
              mode: 'submit',
              examples: q.examples,
            }),
          });
          const judgeRes: JudgeResponse = await res.json();
          const total = Math.max(judgeRes.totalCount, 1);
          const passed = judgeRes.passedCount || 0;
          const qScore =
            judgeRes.status === 'success' && passed === total
              ? qMaxScore
              : Math.round((passed / total) * qMaxScore);

          return {
            problemId: q.id,
            problemTitle: q.title,
            passedCount: passed,
            totalCount: judgeRes.totalCount,
            isAllPassed: judgeRes.status === 'success' && passed === judgeRes.totalCount,
            score: qScore,
            maxScore: qMaxScore,
            error: judgeRes.errorDetails?.message,
            results: (judgeRes.testResults || []).map((r) => ({
              testCase: {
                id: r.id,
                name: r.name,
                input: r.input || '[Hidden]',
                expectedOutput: r.expected || '[Hidden]',
                isVisible: r.isVisible,
              },
              passed: r.passed,
              actualOutput: r.actual || '',
              executionTimeMs: r.runtimeMs,
              error: r.error,
            })),
          };
        } catch (err) {
          console.error('[contests] Server judge submission failed for problem:', q.slug, err);
          return {
            problemId: q.id,
            problemTitle: q.title,
            passedCount: 0,
            totalCount: 0,
            isAllPassed: false,
            score: 0,
            maxScore: qMaxScore,
            error: 'Server judge unavailable — submission could not be graded. Do not treat as an accepted verdict.',
            results: [],
          };
        }
      })
    );

    const scorecard = computeAssessmentScorecard(
      questionEvaluations,
      tabViolations,
      aiViolations,
      tapTapViolations,
      wasTerminatedForCheating,
      qMaxScore,
      qPenalty
    );
    setFinalScorecard(scorecard);
    setAssessmentFinished(true);

    // Clear active test recovery lock once submitted so attendee can freely navigate again
    try {
      localStorage.removeItem('mergegrid_active_assessment_recovery');
    } catch {
      // Ignore
    }

    const activeContestId = activeOAContest?.id || 'contest-oa';

    // Persist assessment result record so it reflects on Profile, Single-Attempt lock & Contest Results
    const assessmentRecord: UserAssessmentRecord = {
      id: `assessment-${Date.now()}`,
      userId: currentUserId,
      candidateName: currentUserName,
      contestId: activeContestId,
      contestTitle: activeOAContest?.title || 'Online Assessment',
      date: new Date().toISOString(),
      durationMinutes: activeOAContest?.durationMinutes || 60,
      questionsCount: assessmentQuestions.length,
      maxScore: scorecard.maxPossibleScore,
      baseScore: scorecard.baseScore,
      penaltyPoints: scorecard.penaltyPoints,
      finalScore: scorecard.finalScore,
      scorePercentage: scorecard.scorePercentage,
      passedCases: scorecard.passedCases,
      totalCases: scorecard.totalCases,
      tabViolations,
      aiViolations,
      tapTapViolations,
      integrityScore: scorecard.integrityScore,
      integrityGrade: scorecard.integrityGrade,
      status: wasTerminatedForCheating
        ? 'terminated_for_ai'
        : scorecard.totalViolations > 0
        ? 'flagged'
        : 'completed',
      wasStoppedFromTest: wasTerminatedForCheating,
      questionScores: scorecard.questionResults.map((q) => {
        const found = assessmentQuestions.find((aq) => aq.id === q.problemId);
        return {
          problemId: q.problemId,
          title: q.problemTitle,
          difficulty: found?.difficulty || 'Medium',
          score: q.score,
          maxScore: q.maxScore || qMaxScore,
          passedCases: q.passedCount,
          totalCases: q.totalCount,
        };
      }),
    };

    // Enforce single attempt immediately in state + localStorage attempt registry
    setAttemptedContestMap((prev) => ({
      ...prev,
      [activeContestId]: {
        score: assessmentRecord.finalScore,
        maxScore: assessmentRecord.maxScore,
        status: assessmentRecord.status,
        date: assessmentRecord.date,
      },
    }));

    try {
      const attemptsRaw = localStorage.getItem('mergegrid_contest_attempts');
      const attemptsObj = attemptsRaw ? JSON.parse(attemptsRaw) : {};
      attemptsObj[`${currentUserId}::${activeContestId}`] = {
        score: assessmentRecord.finalScore,
        maxScore: assessmentRecord.maxScore,
        status: assessmentRecord.status,
        date: assessmentRecord.date,
      };
      localStorage.setItem('mergegrid_contest_attempts', JSON.stringify(attemptsObj));

      const savedHistory = localStorage.getItem('mergegrid_assessment_history');
      const parsed = savedHistory ? JSON.parse(savedHistory) : [];
      localStorage.setItem('mergegrid_assessment_history', JSON.stringify([assessmentRecord, ...parsed]));

      // Save to Supabase if configured
      const supabase = createClient();
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          supabase.from('user_assessment_results').insert({
            user_id: user.id,
            contest_id: assessmentRecord.contestId,
            contest_title: assessmentRecord.contestTitle,
            score: assessmentRecord.finalScore,
            max_score: assessmentRecord.maxScore,
            base_score: assessmentRecord.baseScore,
            penalty_points: assessmentRecord.penaltyPoints,
            passed_cases: assessmentRecord.passedCases,
            total_cases: assessmentRecord.totalCases,
            tab_violations: assessmentRecord.tabViolations,
            ai_violations: assessmentRecord.aiViolations,
            status: assessmentRecord.status,
            question_scores: {
              tapTapViolations: assessmentRecord.tapTapViolations,
              integrityScore: assessmentRecord.integrityScore,
              items: assessmentRecord.questionScores,
            },
          });
        }
      });
    } catch {
      // Ignore
    }

    if (wasTerminatedForCheating) {
      setWasStoppedFromTest(true);
      recordProctorIncidentAndFlagProfile(terminationReason, assessmentRecord);

      toast({
        type: 'error',
        title: 'Assessment Terminated: Candidate Stopped 🛑',
        message: `Candidate was stopped from continuing the test due to AI / Tap Tap bot detection. Score locked at ${scorecard.finalScore}/${scorecard.maxPossibleScore}.`,
      });
    } else if (isAuto) {
      toast({
        type: 'info',
        title: 'Time Expired ⏱️',
        message: `Your assessment was locked. Final Score: ${scorecard.finalScore}/${scorecard.maxPossibleScore} (${assessmentQuestions.length * 100} pts total).`,
      });
    } else {
      toast({
        type: scorecard.finalScore >= scorecard.maxPossibleScore * 0.7 ? 'success' : 'info',
        title: 'Assessment Evaluated! 🎯',
        message: `Final Score: ${scorecard.finalScore}/${scorecard.maxPossibleScore} points (${scorecard.passedCases}/${scorecard.totalCases} test cases passed).`,
      });
    }
  };

  submitLatestRef.current = (isAuto = false, terminated = false, reason = '') => {
    void handleSubmitAssessment(isAuto, terminated, reason);
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Live Score & Integrity Calculation during Assessment
  const activeQMax = activeOAContest?.marksPerQuestion || 100;
  const activeQPenalty = activeOAContest?.penaltyPerViolation ?? 10;
  const totalViolationsCount = tabViolations + aiViolations + tapTapViolations;
  const liveIntegrityPercent = computeIntegrityPercent(tabViolations, aiViolations, tapTapViolations);
  const currentPenaltyPoints = totalViolationsCount * activeQPenalty;
  const maxPossibleContestScore = assessmentQuestions.length * activeQMax;
  const projectedMaxScore = Math.max(0, maxPossibleContestScore - currentPenaltyPoints);

  const accessibleContests = contests
    .filter(canAccessContest)
    .map((c) => ({ ...c, status: getContestWindowStatus(c, nowTick) }));
  const liveContests = accessibleContests.filter((c) => c.status === 'live');
  const upcomingContests = accessibleContests.filter((c) => c.status === 'upcoming');
  const pastContests = accessibleContests.filter((c) => c.status === 'ended');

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
            <Badge variant="outline" className="text-xs text-[var(--text-muted)] border-[var(--border-strong)]">
              Proctored Mode
            </Badge>
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Conduct company-standard Online Assessments with 100-point scoring, 2 visible + 10 hidden test cases, and anti-cheat tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => syncArenaData(true)}
            loading={isSyncing}
            className="text-xs font-semibold dark:bg-[#202020] dark:border-[#383838] dark:text-neutral-300"
            icon={<RefreshCw className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
          >
            Sync Tests
          </Button>

          <Link href="/groups">
            <Button
              variant="outline"
              className="text-xs font-semibold dark:bg-[#202020] dark:border-[#383838] dark:text-neutral-300"
              icon={<Users className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
            >
              Groups &amp; Circles
            </Button>
          </Link>

          <Button
            onClick={() => {
              handleSelectPreset(OA_PRESETS[1]);
              const now = new Date();
              setContestStartInput(toLocalDateTimeInput(now));
              setContestEndInput(
                toLocalDateTimeInput(new Date(now.getTime() + (OA_PRESETS[1].durationMinutes + 30) * 60 * 1000))
              );
              setBufferMinutes(10);
              setShowHostContestModal(true);
            }}
            className="bg-[var(--text)] hover:opacity-90 text-[var(--bg)] font-semibold text-xs"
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
            <Calendar className="w-4 h-4 text-[var(--text-muted)]" /> Upcoming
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
                  const now = new Date();
                  setContestStartInput(toLocalDateTimeInput(now));
                  setContestEndInput(
                    toLocalDateTimeInput(new Date(now.getTime() + (OA_PRESETS[1].durationMinutes + 30) * 60 * 1000))
                  );
                  setBufferMinutes(10);
                  setShowHostContestModal(true);
                }}
                className="mt-4 bg-[var(--text)] hover:opacity-90 text-[var(--bg)] text-xs font-semibold"
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Create Assessment
              </Button>
            )}
          </div>
        ) : (
          displayedContests.map((c, idx) => {
            const attempt = attemptedContestMap[c.id];
            const creatorOwned = isContestCreator(c);
            const isPrimaryLiveBadge = c.status === 'live' && idx === 0;
            return (
            <Card
              key={c.id}
              className="p-5 bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[var(--text)] text-base">
                      {c.title}
                    </h3>
                    {c.status === 'live' && (() => {
                      const baseEnd = c.endTime
                        ? Date.parse(c.endTime)
                        : Date.parse(c.startTime) + (c.durationMinutes || 60) * 60_000;
                      const hardEnd = baseEnd + Math.max(0, c.bufferMinutes ?? 0) * 60_000;
                      return (
                        <span
                          className={
                            isPrimaryLiveBadge
                              ? 'inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2 py-0.5 bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2 py-0.5 border border-[var(--border-strong)] text-[var(--text)]'
                          }
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full mg-live-dot ${
                              isPrimaryLiveBadge ? 'bg-[var(--accent-ink)]' : 'bg-[var(--text)]'
                            }`}
                          />
                          LIVE · {formatCountdown(hardEnd, nowTick)}
                        </span>
                      );
                    })()}
                    {c.status === 'upcoming' && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2 py-0.5 border border-[var(--border-strong)] text-[var(--text)]">
                        <Clock className="w-3 h-3" />
                        Starts in {formatCountdown(Date.parse(c.startTime), nowTick)}
                      </span>
                    )}
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-none bg-[var(--surface-muted)] text-[var(--text-muted)] border border-[var(--border)]">
                      {c.mode === 'manual' ? 'Manual Custom' : c.presetLevel || 'Online Assessment'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-none bg-[var(--surface-muted)] text-[var(--text-muted)] border border-[var(--border)]">
                      {c.groupName ? (
                        <>
                          <Users className="w-3 h-3 text-[var(--text-muted)]" />
                          {c.targetType === 'selected_friends'
                            ? `Selected in ${c.groupName}`
                            : `Group: ${c.groupName}`}
                        </>
                      ) : (
                        <>
                          <Globe className="w-3 h-3 text-[var(--text-muted)]" /> Open to All Users
                        </>
                      )}
                    </span>
                    {attempt && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40">
                        <Check className="w-3 h-3" /> Attempted ({attempt.score}/{attempt.maxScore})
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {c.description}
                    {c.createdByName ? ` • Hosted by ${c.createdByName}` : ''}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400 pt-1 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {c.durationMinutes} Mins (1 Attempt)
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />{' '}
                      {formatWindowDateTime(c.startTime)} → {formatWindowDateTime(c.endTime || c.startTime)}
                      {(c.bufferMinutes ?? 0) > 0 ? ` (+${c.bufferMinutes}m buffer)` : ''}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Shuffle className="w-3.5 h-3.5 text-[var(--text-muted)]" />{' '}
                      {c.questionLevels?.length || c.problemIds?.length || 3} Scenario Questions
                      {c.questionLevels && c.questionLevels.length > 0
                        ? ` (${c.questionLevels.join(', ')})`
                        : ''}
                    </span>
                    <span>•</span>
                    <span className="text-amber-500 dark:text-amber-400 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3 text-amber-500" />{' '}
                      {c.marksPerQuestion || 100} Pts/Q • Integrity + Test-Case Scored
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleViewResults(c)}
                    className="text-xs dark:bg-[#202020] dark:border-[#383838] dark:text-neutral-300"
                    icon={<Award className="w-3.5 h-3.5 text-amber-500" />}
                  >
                    {creatorOwned ? 'Record & Results' : 'Results'}
                  </Button>
                  {c.status === 'live' && (
                    attempt ? (
                      <Button
                        size="sm"
                        disabled
                        variant="outline"
                        className="text-xs opacity-70 cursor-not-allowed dark:bg-[#202020] dark:border-[#383838]"
                        icon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      >
                        Already Attempted
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleStartOA(c)}
                        className="bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-sm"
                        icon={<Play className="w-3.5 h-3.5" />}
                      >
                        Enter Assessment
                      </Button>
                    )
                  )}
                  {creatorOwned && (
                    <button
                      onClick={() => handleDeleteContest(c)}
                      className="p-2 text-neutral-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                      title="Delete assessment (Creator only)"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </Card>
            );
          })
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
              {/* Preset Mode vs Manual Mode Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-neutral-100 dark:bg-[#202020] border border-neutral-200 dark:border-[#383838]">
                <button
                  type="button"
                  onClick={() => setCreationMode('preset')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    creationMode === 'preset'
                      ? 'bg-white dark:bg-[#2e2e2e] text-brand-600 dark:text-brand-400 shadow-xs'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" /> Preset Templates
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreationMode('manual');
                    setSelectedPresetId('custom');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    creationMode === 'manual'
                      ? 'bg-white dark:bg-[#2e2e2e] text-brand-600 dark:text-brand-400 shadow-xs'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" /> Manual Mode
                </button>
              </div>

              {creationMode === 'preset' && (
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
              )}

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

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Time (Mins)
                  </label>
                  <Input
                    type="number"
                    min={10}
                    max={240}
                    value={contestDuration}
                    onChange={(e) => setContestDuration(Number(e.target.value))}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Questions
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={8}
                    value={selectedProblemCount}
                    onChange={(e) => handleProblemCountChange(Number(e.target.value))}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Marks / Q
                  </label>
                  <Input
                    type="number"
                    min={10}
                    max={500}
                    step={5}
                    value={marksPerQuestion}
                    onChange={(e) => setMarksPerQuestion(Math.max(10, Number(e.target.value)))}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Penalty / Flag
                  </label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={penaltyPerViolation}
                    onChange={(e) => setPenaltyPerViolation(Math.max(0, Number(e.target.value)))}
                    required
                  />
                </div>
              </div>

              {/* Scheduled Test Window (Start Date/Time, End Date/Time & Late Entry Buffer) */}
              <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#202020] border border-neutral-200 dark:border-[#383838] space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-brand-500" />
                    Test Schedule Window &amp; Buffer (Single Attempt Per Attendee)
                  </span>
                  <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                    Hard cutoff: End + Buffer
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">
                      Start Date &amp; Time
                    </label>
                    <Input
                      type="datetime-local"
                      value={contestStartInput}
                      onChange={(e) => setContestStartInput(e.target.value)}
                      required
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">
                      End Date &amp; Time
                    </label>
                    <Input
                      type="datetime-local"
                      value={contestEndInput}
                      onChange={(e) => setContestEndInput(e.target.value)}
                      required
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">
                      Buffer Window (Mins)
                    </label>
                    <Input
                      type="number"
                      min={0}
                      max={180}
                      value={bufferMinutes}
                      onChange={(e) => setBufferMinutes(Math.max(0, Number(e.target.value)))}
                      required
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Per-Question Difficulty Levels (Editable in Manual Mode & previewed in Preset Mode) */}
              {creationMode === 'manual' && (
                <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#202020] border border-neutral-200 dark:border-[#383838] space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                      <Shuffle className="w-3.5 h-3.5 text-brand-500" />
                      Set Level for Each Question (Picked Randomly)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setManualLevels(Array(selectedProblemCount).fill('Easy'))}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 cursor-pointer"
                      >
                        All Easy
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setManualLevels(
                            Array.from({ length: selectedProblemCount }, (_, i) =>
                              i === 0 ? 'Easy' : i === selectedProblemCount - 1 && selectedProblemCount >= 3 ? 'Hard' : 'Medium'
                            )
                          )
                        }
                        className="px-2 py-0.5 rounded text-[10px] font-semibold bg-brand-500/15 text-brand-700 dark:text-brand-400 cursor-pointer"
                      >
                        Balanced
                      </button>
                      <button
                        type="button"
                        onClick={() => setManualLevels(Array(selectedProblemCount).fill('Hard'))}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-400 cursor-pointer"
                      >
                        All Hard
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {Array.from({ length: selectedProblemCount }, (_, qIdx) => {
                      const currentLevel = manualLevels[qIdx] || 'Medium';
                      return (
                        <div
                          key={qIdx}
                          className="flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838] text-xs"
                        >
                          <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                            Question {qIdx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            {(['Easy', 'Medium', 'Hard'] as const).map((lvl) => (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() =>
                                  setManualLevels((prev) => {
                                    const next = [...prev];
                                    next[qIdx] = lvl;
                                    return next;
                                  })
                                }
                                className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                                  currentLevel === lvl
                                    ? lvl === 'Easy'
                                      ? 'bg-emerald-600 text-white'
                                      : lvl === 'Medium'
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-rose-600 text-white'
                                    : 'bg-neutral-100 dark:bg-[#202020] text-neutral-500 dark:text-neutral-400'
                                }`}
                              >
                                {lvl}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Randomize per candidate toggle */}
              <label className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 dark:bg-[#202020] border border-neutral-200 dark:border-[#383838] cursor-pointer">
                <div className="text-xs">
                  <span className="font-bold text-neutral-800 dark:text-neutral-200 block">
                    Randomize Questions Per Participant
                  </span>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Each participant gets randomly drawn questions matching the specified difficulty levels.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={randomizePerCandidate}
                  onChange={(e) => setRandomizePerCandidate(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                />
              </label>

              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Accessible Members / Target Audience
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
                    <span className="text-xs font-bold block">All Users (Open)</span>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 block mt-0.5">
                      Synced for everyone in the app.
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
                    <span className="text-xs font-bold block">Specific Group I Belong To</span>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 block mt-0.5">
                      For a circle or selected members.
                    </span>
                  </button>
                </div>
              </div>

              {contestScope === 'group' && (
                <div className="space-y-3 p-3.5 rounded-xl bg-neutral-50 dark:bg-[#202020] border border-neutral-200 dark:border-[#383838]">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                        Select Group (Only groups you belong to)
                      </label>
                      <Link
                        href="/groups"
                        className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                      >
                        + Create Group for Specific People
                      </Link>
                    </div>
                    <select
                      value={selectedGroupId}
                      onChange={(e) => handleSelectGroup(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border text-xs bg-white dark:bg-[#282828] text-neutral-900 dark:text-neutral-100 border-neutral-300 dark:border-[#383838]"
                      required
                    >
                      <option value="">
                        {myGroups.length === 0
                          ? 'No groups found — create a group first'
                          : 'Choose one of your groups...'}
                      </option>
                      {myGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.type === 'friends' ? 'Friends Group' : 'Official Guild'} • {g.members.length} members)
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                      Want to test specific individuals? Create a group with them in{' '}
                      <Link href="/groups" className="text-brand-600 underline">
                        Groups
                      </Link>{' '}
                      first, then select that group here.
                    </p>
                  </div>

                  {selectedGroupId && (() => {
                    const grp = myGroups.find((g) => g.id === selectedGroupId);
                    if (!grp) return null;
                    const otherMembers = grp.members.filter((m) => m.id !== currentUserId);
                    return (
                      <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-[#383838]">
                        <div className="flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setContestTargetType('all')}
                            className={`flex-1 py-1.5 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                              contestTargetType === 'all'
                                ? 'bg-brand-600 text-white border-brand-600'
                                : 'bg-white dark:bg-[#282828] text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-[#383838]'
                            }`}
                          >
                            All Group Members ({grp.members.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setContestTargetType('selected_friends')}
                            className={`flex-1 py-1.5 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                              contestTargetType === 'selected_friends'
                                ? 'bg-brand-600 text-white border-brand-600'
                                : 'bg-white dark:bg-[#282828] text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-[#383838]'
                            }`}
                          >
                            Specific Members in Group
                          </button>
                        </div>

                        {contestTargetType === 'selected_friends' && (
                          <div className="space-y-1.5 max-h-36 overflow-y-auto">
                            {otherMembers.length === 0 ? (
                              <p className="text-[11px] text-neutral-500">
                                No other active members in this group yet. Invite members on the Groups page.
                              </p>
                            ) : (
                              otherMembers.map((m) => {
                                const checked = selectedTargetFriends.includes(m.name);
                                return (
                                  <label
                                    key={m.id}
                                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838] text-xs cursor-pointer"
                                  >
                                    <span className="text-neutral-800 dark:text-neutral-200">
                                      {m.name} <span className="text-neutral-400">@{m.username}</span>
                                    </span>
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setSelectedTargetFriends((prev) => [...prev, m.name]);
                                        } else {
                                          setSelectedTargetFriends((prev) => prev.filter((n) => n !== m.name));
                                        }
                                      }}
                                    />
                                  </label>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Proctoring Notice */}
              <div className="p-3 rounded-xl bg-neutral-100 dark:bg-[#202020] border border-neutral-200 dark:border-[#383838] text-[11px] text-neutral-600 dark:text-neutral-400 space-y-1">
                <div className="font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" /> Integrity + Test-Case Marking Rules:
                </div>
                <div>• Marks per question = {marksPerQuestion} pts, awarded proportionally by visible + hidden test cases passed.</div>
                <div>• Final Score combines earned test-case marks with Candidate Integrity % (tab switches, copy-paste &amp; AI injection checks; -{penaltyPerViolation} pts/flag).</div>
                <div>• Questions are picked randomly matching each specified difficulty level.</div>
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
                  Publish &amp; Sync Assessment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PROCTORED ASSESSMENT ENVIRONMENT (LOCKED UNTIL SUBMITTED) */}
      {/* ========================================================= */}
      {activeOAContest && (
        <div className="fixed inset-0 z-[100] bg-[#0a0d12] text-neutral-100 flex flex-col font-sans select-none">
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
                    <ShieldAlert className="w-3 h-3" /> Anti-Cheat Active (Flag/Exit &lt; 40% Integrity)
                  </span>
                </div>
              </div>
            </div>

            {/* Live Scoring & Integrity HUD, Timer & Submit */}
            <div className="flex items-center gap-3">
              {/* Integrity Pill */}
              <div
                className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-xs font-bold border ${
                  liveIntegrityPercent >= 70
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : liveIntegrityPercent >= 40
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Integrity: {liveIntegrityPercent}%</span>
              </div>

              {/* Scoring HUD */}
              <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#21262d] border border-neutral-700 text-xs font-mono">
                <span className="text-neutral-400">Max:</span>
                <span className="text-white font-bold">{projectedMaxScore} / {maxPossibleContestScore}</span>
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

              <span
                className="hidden lg:inline-flex items-center gap-1 text-[11px] font-mono text-neutral-400 px-2 py-1 rounded bg-[#21262d] border border-neutral-700"
                title="Attendees cannot leave the assessment page before submitting"
              >
                <Lock className="w-3 h-3 text-amber-400" /> Locked
              </span>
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
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            Scenario Case Study
                          </span>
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
                            Domain: {currentQuestion.scenarioDomain}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white">
                          {currentQuestionIndex + 1}. {currentQuestion.title}
                        </h3>
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          Role: <span className="text-neutral-300 font-medium">{currentQuestion.scenarioRole}</span>
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="p-4 rounded-xl bg-indigo-950/25 border border-indigo-500/30 space-y-3">
                          <h4 className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5 text-indigo-400" />
                            System Context &amp; Problem Background
                          </h4>
                          <div className="space-y-3">
                            {(currentQuestion.scenarioBackground?.length
                              ? currentQuestion.scenarioBackground
                              : [currentQuestion.scenarioBrief]
                            ).map((para, i) => (
                              <p
                                key={i}
                                className="text-[13px] text-neutral-200 leading-relaxed"
                              >
                                {para}
                              </p>
                            ))}
                          </div>
                        </div>

                        {currentQuestion.scenarioRules?.length > 0 && (
                          <div className="p-4 rounded-xl bg-[#161b22] border border-neutral-800 space-y-2.5">
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                              Functional Requirements &amp; Business Rules
                            </h4>
                            <ul className="space-y-1.5 text-[13px] text-neutral-300 list-disc list-inside leading-relaxed">
                              {currentQuestion.scenarioRules.map((rule, i) => (
                                <li key={i}>{rule}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {currentQuestion.scenarioInputContract?.length > 0 && (
                          <div className="p-4 rounded-xl bg-[#161b22] border border-neutral-800 space-y-2">
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                              <Code2 className="w-3.5 h-3.5 text-sky-400" />
                              Input / Output Contract
                            </h4>
                            <ul className="space-y-1.5 text-xs font-mono text-neutral-300 list-disc list-inside leading-relaxed">
                              {currentQuestion.scenarioInputContract.map((line, i) => (
                                <li key={i}>{line}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {currentQuestion.scenarioScaleNote && (
                          <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200/90 leading-relaxed">
                            <span className="font-bold text-amber-300 uppercase tracking-wider mr-1.5">
                              Scale &amp; SLA:
                            </span>
                            {currentQuestion.scenarioScaleNote}
                          </div>
                        )}
                      </div>

                      {/* 2 Visible Test Cases Display */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-brand-400" /> 2 Visible Test Cases
                          </h4>
                          <span className="text-[11px] text-neutral-500">Public verification</span>
                        </div>

                        {currentVisibleCases.map((tc, i) => {
                          const walkthrough = currentQuestion.examples?.[i]?.explanation;
                          return (
                          <div
                            key={tc.id}
                            className="p-3.5 rounded-xl bg-[#161b22] border border-neutral-800 font-mono text-xs space-y-1.5"
                          >
                            <div className="text-[11px] font-bold text-brand-400 uppercase tracking-wider">
                              Sample Case #{i + 1}
                            </div>
                            <div className="text-neutral-400">
                              <span className="text-neutral-200 font-bold">Input: </span>
                              {tc.input}
                            </div>
                            <div className="text-neutral-400">
                              <span className="text-neutral-200 font-bold">Expected Output: </span>
                              {tc.expectedOutput}
                            </div>
                            {walkthrough && (
                              <div className="pt-1.5 mt-1 border-t border-neutral-800/80 font-sans text-xs text-neutral-300 leading-relaxed">
                                <span className="font-semibold text-indigo-300">Walkthrough: </span>
                                {walkthrough}
                              </div>
                            )}
                          </div>
                          );
                        })}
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
                      onChange={(e) => {
                        const nextLang = e.target.value as SupportedLanguage;
                        const prevLang = assessmentLanguage as SupportedLanguage;
                        setAssessmentLanguage(nextLang);
                        setAssessmentCode((prev) => {
                          const updated = { ...prev };
                          assessmentQuestions.forEach((q, idx) => {
                            const prevStub = getProblemStarterCode(q, prevLang);
                            if (!updated[idx] || updated[idx].trim() === prevStub.trim()) {
                              updated[idx] = getProblemStarterCode(q, nextLang);
                            }
                          });
                          return updated;
                        });
                      }}
                      className="bg-[#21262d] text-white border border-neutral-700 rounded px-2 py-1 text-xs"
                    >
                      {JUDGE_LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={wasStoppedFromTest}
                      onClick={() =>
                        setAssessmentCode((prev) => ({
                          ...prev,
                          [currentQuestionIndex]: formatCodeIndentation(
                            prev[currentQuestionIndex] || '',
                            assessmentLanguage
                          ),
                        }))
                      }
                      className="text-[11px] text-neutral-300 hover:text-white flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      title="Auto-format indentation"
                    >
                      <Code2 className="w-3.5 h-3.5" /> Format
                    </button>
                    <div className="text-[11px] text-amber-400 font-mono flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Copy-Paste &amp; AI Assist Intercepted (-10 Pts)</span>
                    </div>
                  </div>
                </div>

                {/* Code Editor with Auto-Indentation + Anti-Cheat Paste & Tap Tap Bot Interception */}
                <div
                  className="flex-1 relative font-mono text-xs overflow-hidden"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <CodeEditor
                    value={assessmentCode[currentQuestionIndex] || ''}
                    language={assessmentLanguage}
                    disabled={wasStoppedFromTest}
                    textareaClassName="bg-[#0a0d12] text-neutral-100"
                    onChange={(newVal, meta) => {
                      if (wasStoppedFromTest) return;
                      const oldVal = assessmentCode[currentQuestionIndex] || '';

                      // Skip Tap Tap check for built-in Enter/Tab auto-indentation events
                      if (!meta?.isAutoIndent) {
                        const now = performance.now();
                        keystrokeHistoryRef.current.push({ timestamp: now, length: newVal.length });
                        if (keystrokeHistoryRef.current.length > 40) {
                          keystrokeHistoryRef.current.shift();
                        }

                        const tapTapCheck = detectTapTapOrAutoTyper(newVal, oldVal, keystrokeHistoryRef.current);
                        if (tapTapCheck.isDetected) {
                          const { tab, ai, tap } = violationsCountRef.current;
                          const nextTap = tap + 1;
                          const nextIntegrity = computeIntegrityPercent(tab, ai, nextTap);
                          setTapTapViolations(nextTap);

                          if (nextIntegrity < 40) {
                            setViolationNotice({
                              type: 'tap_tap',
                              message: `${tapTapCheck.reason || 'Tap Tap bot detected'}. Integrity dropped to ${nextIntegrity}% (< 40% threshold). Candidate flagged and test submitted.`,
                            });
                            setShowViolationModal(true);
                            setTimeout(() => {
                              handleTerminateCandidateForAI(
                                tapTapCheck.reason || `Integrity dropped below 40% (${nextIntegrity}%) from Tap Tap bot detection.`
                              );
                            }, 600);
                          } else {
                            setViolationNotice({
                              type: 'tap_tap',
                              message: `${tapTapCheck.reason || 'Tap Tap human-typing bot extension detected'}. Code reverted. Integrity: ${nextIntegrity}% (flag & exit occurs below 40%).`,
                            });
                            setShowViolationModal(true);
                          }

                          toast({
                            type: 'error',
                            title: 'Tap Tap Extension Blocked 🛑',
                            message: `Rapid automated typing pattern blocked. Integrity is now ${nextIntegrity}%.`,
                          });
                          return;
                        }
                      }

                      setAssessmentCode((prev) => ({
                        ...prev,
                        [currentQuestionIndex]: newVal,
                      }));
                    }}
                    onPaste={(e) => {
                      e.preventDefault();
                      if (wasStoppedFromTest) return;
                      const { tab, ai, tap } = violationsCountRef.current;
                      const nextAi = ai + 1;
                      const nextIntegrity = computeIntegrityPercent(tab, nextAi, tap);
                      setAiViolations(nextAi);

                      if (nextIntegrity < 40) {
                        setViolationNotice({
                          type: 'ai_paste',
                          message: `Clipboard paste blocked. Integrity dropped to ${nextIntegrity}% (< 40% threshold). Candidate flagged and assessment submitted.`,
                        });
                        setShowViolationModal(true);
                        setTimeout(() => {
                          handleTerminateCandidateForAI(
                            `Integrity dropped below 40% (${nextIntegrity}%) from repeated clipboard paste attempts.`
                          );
                        }, 600);
                      } else {
                        setViolationNotice({
                          type: 'ai_paste',
                          message: `External clipboard pasting is disabled. Integrity: ${nextIntegrity}% (flag & exit occurs below 40%).`,
                        });
                        setShowViolationModal(true);
                      }

                      toast({
                        type: 'error',
                        title: 'Paste Blocked ⚠️',
                        message: `Copy-pasting is disabled in proctored mode. Integrity: ${nextIntegrity}%.`,
                      });
                    }}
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
                      : violationNotice?.type === 'tap_tap'
                      ? 'Auto-Typer / Tap-Tap Blocked!'
                      : 'Tab Switch / Window Exit Detected!'}
                  </h3>
                  <div className="mt-2 text-xs text-rose-400 font-bold uppercase tracking-wider font-mono">
                    Integrity: {liveIntegrityPercent}% • Total Flags: {totalViolationsCount} (-{activeQPenalty} pts/flag)
                  </div>
                  <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                    {violationNotice?.message ||
                      'In accordance with proctored assessment integrity standards, switching tabs or using unauthorized external sources is strictly penalized.'}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-2 bg-[#0d1117] p-2.5 rounded-lg border border-neutral-800">
                    ⚠️ Live Integrity: <strong>{liveIntegrityPercent}%</strong> (Deductions: -{currentPenaltyPoints} pts). You are only flagged &amp; exited if Integrity drops strictly below <strong>40%</strong>.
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

                {/* CHEATING STOPPED WARNING BANNER */}
                {finalScorecard.wasStoppedFromTest && (
                  <div className="p-3.5 rounded-xl bg-rose-600/20 border border-rose-500/60 text-rose-300 text-xs text-left space-y-1">
                    <div className="font-bold text-rose-400 flex items-center gap-1.5 text-sm">
                      <ShieldAlert className="w-4 h-4 text-rose-400" /> Assessment Terminated: Candidate Stopped for AI Usage
                    </div>
                    <p className="text-[11px] text-neutral-300 leading-relaxed">
                      Integrity dropped below the 40% threshold and the assessment was automatically submitted. This profile flag can only be reviewed and approved by <strong>{activeOAContest?.createdByName || 'the particular test organizer'}</strong> on the Contests Results panel.
                    </p>
                  </div>
                )}

                {/* BIG INTEGRITY + TEST-CASE SCORE DISPLAY */}
                <div className="p-4 rounded-2xl bg-[#0d1117] border border-neutral-800 text-center space-y-1.5">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs uppercase tracking-wider font-mono text-neutral-400">
                      Final Allotted Marks
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        finalScorecard.integrityScore === 100
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : finalScorecard.integrityScore >= 80
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      Integrity: {finalScorecard.integrityScore}% ({finalScorecard.integrityGrade})
                    </span>
                  </div>
                  <div className="text-4xl font-extrabold text-white font-mono">
                    <span className={finalScorecard.finalScore >= finalScorecard.maxPossibleScore * 0.7 ? 'text-emerald-400' : 'text-amber-400'}>
                      {finalScorecard.finalScore}
                    </span>{' '}
                    <span className="text-lg text-neutral-500">/ {finalScorecard.maxPossibleScore}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {finalScorecard.finalScore === finalScorecard.maxPossibleScore
                      ? '🌟 Perfect score: 100% test cases passed with 100% integrity.'
                      : finalScorecard.wasStoppedFromTest
                      ? '⚠️ Assessment stopped early for academic dishonesty (0 marks allotted).'
                      : `Marks computed from ${finalScorecard.passedCases}/${finalScorecard.totalCases} test cases passed (${finalScorecard.baseScore} base pts) × ${finalScorecard.integrityScore}% integrity.`}
                  </p>
                </div>

                {/* SCORE BREAKDOWN GRID */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left font-mono">
                  <div className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 block">Test-Case Marks</span>
                    <span className="text-base font-bold text-brand-400">
                      {finalScorecard.baseScore} / {finalScorecard.maxPossibleScore}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 block">Cases Passed</span>
                    <span className="text-base font-bold text-emerald-400">
                      {finalScorecard.passedCases} / {finalScorecard.totalCases}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 block">Integrity Score</span>
                    <span className={`text-base font-bold ${finalScorecard.integrityScore === 100 ? 'text-emerald-400' : finalScorecard.integrityScore >= 80 ? 'text-amber-400' : 'text-rose-400'}`}>
                      {finalScorecard.integrityScore}%
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0d1117] border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 block">Integrity Deduct</span>
                    <span className={`text-base font-bold ${finalScorecard.penaltyPoints > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      -{finalScorecard.penaltyPoints} pts
                    </span>
                  </div>
                </div>

                {/* DETAILED PER-QUESTION TEST CASE BREAKDOWN */}
                <div className="space-y-3 text-left">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Question Scorecards (100 Pts Each • 2 Visible + 10 Hidden)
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
                          <span className={qRes.score === 100 ? 'text-emerald-400' : 'text-amber-400'}>
                            {qRes.score} / 100 Pts ({qRes.passedCount}/{qRes.totalCount} cases)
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

      {/* CONTEST RESULTS, CREATOR SCOREBOOK & EXPORT MODAL */}
      {resultsContest && (() => {
        const isCreatorOfResults = isContestCreator(resultsContest);
        return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#282828] rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl border border-neutral-200 dark:border-[#383838] max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 dark:border-[#383838] pb-3">
              <div>
                <h3 className="font-bold text-neutral-900 dark:text-[#eff1f6] text-base flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  Results, Integrity &amp; Scorebook
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  {resultsContest.title} — Allotted marks combine test cases passed and candidate integrity.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleViewResults(resultsContest)}
                  className="text-xs dark:bg-[#202020] dark:border-[#383838]"
                  icon={<RefreshCw className="w-3.5 h-3.5 text-brand-500" />}
                >
                  Refresh
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleExportResults('csv')}
                  disabled={contestResultsList.length === 0}
                  className="text-xs dark:bg-[#202020] dark:border-[#383838]"
                  icon={<Download className="w-3.5 h-3.5 text-emerald-500" />}
                >
                  Export CSV
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleExportResults('json')}
                  disabled={contestResultsList.length === 0}
                  className="text-xs dark:bg-[#202020] dark:border-[#383838]"
                  icon={<Download className="w-3.5 h-3.5 text-brand-500" />}
                >
                  JSON
                </Button>
                {isCreatorOfResults && (
                  <Button
                    size="sm"
                    loading={isSavingScores}
                    onClick={handleSaveRecordedScores}
                    disabled={contestResultsList.length === 0}
                    className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                    icon={<Save className="w-3.5 h-3.5" />}
                  >
                    Record All Scores
                  </Button>
                )}
                <button
                  type="button"
                  onClick={() => setResultsContest(null)}
                  className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {isLoadingResults ? (
              <div className="py-10 text-center text-xs text-neutral-500">
                Loading synced attendee submissions...
              </div>
            ) : contestResultsList.length === 0 ? (
              <div className="py-10 text-center space-y-2 border border-dashed border-neutral-200 dark:border-[#383838] rounded-xl">
                <Trophy className="w-8 h-8 text-neutral-400 mx-auto" />
                <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                  No attendee submissions recorded yet
                </p>
                <p className="text-xs text-neutral-500">
                  Once attendees enter or submit the assessment, their marks, integrity %, and exportable records appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-neutral-200 dark:border-[#383838] rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 dark:bg-[#202020] text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-[#383838]">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Attendee</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Cases</th>
                      <th className="py-2.5 px-3">Integrity</th>
                      <th className="py-2.5 px-3 text-right">Auto Marks</th>
                      {isCreatorOfResults && <th className="py-2.5 px-3">Recorded Score</th>}
                      {isCreatorOfResults && <th className="py-2.5 px-3">Remarks</th>}
                      {isCreatorOfResults && <th className="py-2.5 px-3 text-right">Organizer Review</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-[#383838]">
                    {contestResultsList.map((row, idx) => (
                      <tr key={row.id} className="hover:bg-neutral-50 dark:hover:bg-[#303030]">
                        <td className="py-2.5 px-3 font-mono font-bold text-neutral-500">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-neutral-900 dark:text-white">
                          {row.candidateName}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              !row.hasSubmitted
                                ? 'bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                                : row.status === 'flag_cleared'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : row.status === 'terminated_for_ai'
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                : row.status === 'flagged'
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {row.hasSubmitted ? row.status.replace(/_/g, ' ') : 'Not Attempted'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-emerald-600 dark:text-emerald-400">
                          {row.passedCases} / {row.totalCases}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              row.integrityPercent === 100
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : row.integrityPercent >= 40
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {row.integrityPercent}% ({row.tabViolations + row.aiViolations + row.tapTapViolations} flags)
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-neutral-900 dark:text-white">
                          {row.score} / {row.maxScore}
                        </td>
                        {isCreatorOfResults && (
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              min={0}
                              max={row.maxScore}
                              value={row.recordedScore}
                              onChange={(e) => {
                                const val = Math.max(0, Number(e.target.value) || 0);
                                setContestResultsList((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, recordedScore: val } : item))
                                );
                              }}
                              className="w-20 h-8 px-2 rounded-lg border border-neutral-300 dark:border-[#383838] bg-white dark:bg-[#1e1e1e] text-xs font-mono text-neutral-900 dark:text-white"
                            />
                          </td>
                        )}
                        {isCreatorOfResults && (
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              placeholder="Optional note..."
                              value={row.remarks}
                              onChange={(e) => {
                                const val = e.target.value;
                                setContestResultsList((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, remarks: val } : item))
                                );
                              }}
                              className="w-36 h-8 px-2 rounded-lg border border-neutral-300 dark:border-[#383838] bg-white dark:bg-[#1e1e1e] text-xs text-neutral-900 dark:text-white"
                            />
                          </td>
                        )}
                        {isCreatorOfResults && (
                          <td className="py-2 px-3 text-right">
                            {row.hasActiveFlag ? (
                              <Button
                                size="sm"
                                onClick={() => handleApproveAttendeeFlag(row)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-2.5 py-1 h-7"
                              >
                                Approve &amp; Clear Flag
                              </Button>
                            ) : row.status === 'flag_cleared' ? (
                              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                Cleared
                              </span>
                            ) : (
                              <span className="text-[11px] text-neutral-400">—</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        );
      })()}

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
