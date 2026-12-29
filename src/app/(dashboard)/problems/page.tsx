'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Code2,
  Search,
  CheckCircle2,
  Play,
  Terminal,
  Sparkles,
  ChevronRight,
  ExternalLink,
  GitCommit,
  GitPullRequest,
  Check,
  Settings,
  Flame,
  ArrowRight,
  RotateCcw,
  BookOpen,
  X,
  Copy,
  Building2,
  Globe,
  Share2,
  Loader2,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
  Lightbulb,
  Info,
  ChevronLeft,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Send,
  ShieldCheck,
  History,
  KeyRound,
} from 'lucide-react';
import { Github } from '@/components/ui/icons';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { ProposeProblemModal, ProposedProblemData } from '@/components/problems/propose-problem-modal';
import { ExploratoryProblemGrid } from '@/components/problems/exploratory-problem-grid';
import { CodeEditor, formatCodeIndentation } from '@/components/ui/code-editor';
import { createClient } from '@/lib/supabase/client';
import { curatedProblemsCatalog, Problem as CatalogProblem } from '@/lib/problems-data';
import {
  formatCustomInputTemplate,
  getProblemStarterCode,
  JUDGE_LANGUAGE_OPTIONS,
  JudgeResponse,
  PROBLEM_JUDGE_SPECS,
  SupportedLanguage,
} from '@/lib/judge-specs';

interface Problem {
  id: string;
  slug: string;
  title: string;
  platform: 'LeetCode' | 'Codeforces' | 'HackerRank' | 'CodeChef';
  platformId: string;
  platformUrl: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  acceptance: string;
  solved: boolean;
  companies: string[];
  description: string;
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  constraints: string[];
  starterCode?: Record<string, string>;
}

interface TestCaseResult {
  index: number;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  error?: string;
  runtimeMs: number;
}

interface GitHubCommitRecord {
  id: string;
  problemId: string;
  problemTitle: string;
  platform: string;
  repo: string;
  filePath: string;
  commitSha: string;
  commitUrl: string;
  timestamp: string;
  language: string;
}

// Initial problem catalog
const baseProblemsCatalog: Problem[] = curatedProblemsCatalog as Problem[];

export default function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>(baseProblemsCatalog);
  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [authState, setAuthState] = useState<'loading' | 'guest' | 'user'>('loading');

  useEffect(() => {
    let active = true;
    const checkAuth = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active) return;
        setAuthState(user?.id ? 'user' : 'guest');
      } catch {
        if (!active) return;
        setAuthState('guest');
      }
    };
    checkAuth();
    return () => { active = false; };
  }, []);

  const requireSignedInUser = (actionLabel: string): boolean => {
    if (authState === 'user') return true;
    toast({
      type: 'info',
      title: 'Sign in required',
      message: `Sign in to ${actionLabel}. Browsing problem statements is free without an account.`,
    });
    const back = typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/problems';
    window.location.assign(`/login?redirect=${encodeURIComponent(back)}`);
    return false;
  };
  const [timeframe, setTimeframe] = useState<'30days' | 'all'>('all');
  const [trackStats, setTrackStats] = useState<{ total: number; easy: number; medium: number; hard: number } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 50;
  const [search, setSearch] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('All');
  const [selectedCompany, setSelectedCompany] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Solved' | 'Unsolved'>('All');
  const [openDropdown, setOpenDropdown] = useState<'difficulty' | 'status' | 'company' | 'platform' | null>(null);
  const [companyFilterSearch, setCompanyFilterSearch] = useState<string>('');

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-filter-dropdown]')) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('pointerdown', handleClickOutside);
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, []);

  // Active Code Space Workbench State
  const [activeProblem, setActiveProblem] = useState<Problem | null>(null);
  const [showProposeModal, setShowProposeModal] = useState(false);
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('typescript');
  const [userCode, setUserCode] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmittingInApp, setIsSubmittingInApp] = useState(false);
  const [isSubmittingPlatform, setIsSubmittingPlatform] = useState(false);
  const [runOutput, setRunOutput] = useState<JudgeResponse | null>(null);
  const [selectedTestIdx, setSelectedTestIdx] = useState(0);
  const [consoleTab, setConsoleTab] = useState<'closed' | 'custom' | 'result'>('closed');
  const [customInputText, setCustomInputText] = useState('');
  const [mobileTab, setMobileTab] = useState<'description' | 'editor'>('description');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDescriptionCollapsed, setIsDescriptionCollapsed] = useState(false);
  const [submissionsLog, setSubmissionsLog] = useState<
    Array<{
      id: string;
      problemId: string;
      verdict: string;
      language: SupportedLanguage;
      passed: string;
      runtime?: string;
      timestamp: string;
    }>
  >([]);
  const workbenchRef = useRef<HTMLDivElement | null>(null);

  // Platform and GitHub Sync Configuration
  const [showSyncConfig, setShowSyncConfig] = useState(false);
  const [showCommitLog, setShowCommitLog] = useState(false);
  const [githubRepo, setGithubRepo] = useState('');
  const [githubUser, setGithubUser] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [leetcodeSession, setLeetcodeSession] = useState('');
  const [leetcodeCsrf, setLeetcodeCsrf] = useState('');
  const [commitHistory, setCommitHistory] = useState<GitHubCommitRecord[]>([]);
  const [isCommitting, setIsCommitting] = useState(false);

  const { toast } = useToast();

  // Sync fullscreen state with browser Fullscreen API
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        // Keep CSS fullscreen only if user explicitly toggled off native fullscreen via Esc?
        // Actually exiting native fullscreen via Esc should exit fullscreen cleanly:
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    try {
      if (next && workbenchRef.current && !document.fullscreenElement) {
        await workbenchRef.current.requestFullscreen();
      } else if (!next && document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Viewport CSS fullscreen still works even if native fullscreen API is blocked
    }
  };

  const closeWorkbench = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    }
    setIsFullscreen(false);
    setActiveProblem(null);
  };

  // Load persisted solved problems, live Supabase problems, query params & credentials
  useEffect(() => {
    // 1. Load local custom problems
    try {
      const savedCustom = localStorage.getItem('mergegrid_custom_problems');
      if (savedCustom) {
        const customList: Problem[] = JSON.parse(savedCustom);
        setProblems((prev) => [...customList, ...prev.filter((p) => !customList.some((c) => c.id === p.id))]);
      }

      const savedSolved = localStorage.getItem('mergegrid_solved_problems');
      if (savedSolved) {
        const solvedIds: string[] = JSON.parse(savedSolved);
        setProblems((prev) =>
          prev.map((p) => ({
            ...p,
            solved: solvedIds.includes(p.id) || solvedIds.includes(p.slug),
          }))
        );
      }

      // Sync cloud solved problems from Supabase independent of device
      async function syncInitialCloudSolved() {
        try {
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: dbSolved } = await supabase
              .from('user_solved_problems')
              .select('problem_id')
              .eq('user_id', user.id);
            if (dbSolved && Array.isArray(dbSolved)) {
              const cloudIds = dbSolved.map((r) => r.problem_id);
              const saved = localStorage.getItem('mergegrid_solved_problems');
              const localIds: string[] = saved ? JSON.parse(saved) : [];
              const merged = Array.from(new Set([...cloudIds, ...localIds]));
              localStorage.setItem('mergegrid_solved_problems', JSON.stringify(merged));
              setProblems((prev) =>
                prev.map((p) => ({
                  ...p,
                  solved: merged.includes(p.id) || merged.includes(p.slug),
                }))
              );
            }
          }
        } catch {
          // Fallback
        }
      }
      syncInitialCloudSolved();

      const savedCommits = localStorage.getItem('mergegrid_github_commits');
      if (savedCommits) {
        setCommitHistory(JSON.parse(savedCommits));
      }

      const savedRepo = localStorage.getItem('mergegrid_github_repo');
      if (savedRepo) setGithubRepo(savedRepo);

      const savedUser = localStorage.getItem('mergegrid_github_user');
      if (savedUser) setGithubUser(savedUser);

      const savedToken = localStorage.getItem('mergegrid_github_token');
      if (savedToken) setGithubToken(savedToken);

      const savedLeetSession = localStorage.getItem('mergegrid_leetcode_session');
      if (savedLeetSession) setLeetcodeSession(savedLeetSession);

      const savedLeetCsrf = localStorage.getItem('mergegrid_leetcode_csrf');
      if (savedLeetCsrf) setLeetcodeCsrf(savedLeetCsrf);
    } catch {
      // Ignore
    }

    // 2. Fetch live community problems from Supabase database
    async function fetchLiveCustomProblems() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('custom_problems')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          const dbProblems: Problem[] = data.map((item) => ({
            id: item.id,
            slug: item.slug,
            title: item.title,
            platform: 'LeetCode',
            platformId: `Community #${item.id.slice(-4)}`,
            platformUrl: `https://leetcode.com/problemset/all/?search=${encodeURIComponent(item.title)}`,
            difficulty: item.difficulty,
            category: item.category,
            acceptance: item.acceptance || '54%',
            solved: false,
            companies: item.companies || ['Community'],
            description: item.description,
            examples: Array.isArray(item.examples)
              ? (item.examples as unknown as Problem['examples'])
              : [],
            constraints: item.constraints || [],
            starterCode: (item.starter_code && typeof item.starter_code === 'object'
              ? item.starter_code
              : {}) as Record<string, string>,
          }));

          setProblems((prev) => {
            const customIds = new Set(dbProblems.map((p) => p.id));
            return [...dbProblems, ...prev.filter((p) => !customIds.has(p.id))];
          });
        }
      } catch {
        // Fallback
      }
    }

    fetchLiveCustomProblems();

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q') || params.get('search');
      if (q) {
        setSearch(q);
      }
      const comp = params.get('company');
      if (comp) {
        setSelectedCompany(comp);
      }
    }
  }, []);

  // Reset pagination whenever any filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedPlatform, selectedCompany, selectedDifficulty, selectedCategory, timeframe]);

  // Pull problems dynamically from the company archives whenever company or timeframe changes
  useEffect(() => {
    let isCancelled = false;

    async function pullProblemsOnDemand() {
      setIsLoadingLive(true);
      try {
        const queryParams = new URLSearchParams({
          company: selectedCompany,
          timeframe,
          limit: 'all',
        });

        const res = await fetch(`/api/problems?${queryParams.toString()}`);
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.problems) && json.problems.length > 0) {
            if (!isCancelled) {
              // Retrieve solved IDs from local storage & Supabase cloud sync independent of device
              const savedSolved = localStorage.getItem('mergegrid_solved_problems');
              const solvedSet = new Set<string>(savedSolved ? JSON.parse(savedSolved) : []);

              try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                  const { data: dbSolved } = await supabase
                    .from('user_solved_problems')
                    .select('problem_id')
                    .eq('user_id', user.id);
                  if (dbSolved && Array.isArray(dbSolved)) {
                    dbSolved.forEach((r) => solvedSet.add(r.problem_id));
                    localStorage.setItem('mergegrid_solved_problems', JSON.stringify(Array.from(solvedSet)));
                  }
                }
              } catch {
                // Fallback to local
              }

              const liveList: Problem[] = json.problems.map((p: Problem) => ({
                ...p,
                solved: solvedSet.has(p.id) || solvedSet.has(p.slug),
              }));

              if (json.stats) {
                setTrackStats(json.stats);
              }

              // Merge Supabase custom community problems
              try {
                const supabase = createClient();
                const { data: dbData } = await supabase
                  .from('custom_problems')
                  .select('*')
                  .order('created_at', { ascending: false });

                if (dbData && dbData.length > 0) {
                  const dbProblems: Problem[] = dbData.map((item) => ({
                    id: item.id,
                    slug: item.slug,
                    title: item.title,
                    platform: 'LeetCode',
                    platformId: `Community #${item.id.slice(-4)}`,
                    platformUrl: `https://leetcode.com/problemset/all/?search=${encodeURIComponent(item.title)}`,
                    difficulty: item.difficulty,
                    category: item.category,
                    acceptance: item.acceptance || '54%',
                    solved: solvedSet.has(item.id),
                    companies: item.companies || ['Community'],
                    description: item.description,
                    examples: Array.isArray(item.examples)
                      ? (item.examples as unknown as Problem['examples'])
                      : [],
                    constraints: item.constraints || [],
                    starterCode: (item.starter_code && typeof item.starter_code === 'object'
                      ? item.starter_code
                      : {}) as Record<string, string>,
                  }));

                  const liveSlugs = new Set(liveList.map((p) => p.slug));
                  const combined = [...dbProblems.filter((p) => !liveSlugs.has(p.slug)), ...liveList];
                  setProblems(combined);
                  return;
                }
              } catch {
                // Ignore
              }

              setProblems(liveList);
            }
          }
        }
      } catch (err) {
        console.error('Error pulling live problems on demand:', err);
      } finally {
        if (!isCancelled) {
          setIsLoadingLive(false);
        }
      }
    }

    pullProblemsOnDemand();

    return () => {
      isCancelled = true;
    };
  }, [selectedCompany, timeframe]);

  // Reset custom input template when switching active problem
  useEffect(() => {
    if (!activeProblem) return;
    setCustomInputText(
      formatCustomInputTemplate(PROBLEM_JUDGE_SPECS[activeProblem.slug], activeProblem.examples)
    );
    setConsoleTab('closed');
  }, [activeProblem?.slug]);

  // Load saved draft or starter code when active problem or language changes
  useEffect(() => {
    if (!activeProblem) return;
    setSelectedTestIdx(0);
    setRunOutput(null);

    try {
      const draftsRaw = localStorage.getItem('mergegrid_code_drafts');
      const drafts: Record<string, string> = draftsRaw ? JSON.parse(draftsRaw) : {};
      const key = `${activeProblem.slug}:${selectedLang}`;
      if (drafts[key]) {
        setUserCode(drafts[key]);
      } else {
        setUserCode(getProblemStarterCode(activeProblem, selectedLang));
      }
    } catch {
      setUserCode(getProblemStarterCode(activeProblem, selectedLang));
    }

    // Hydrate real description & starter code for non-curated CSV problems
    if (
      (!activeProblem.starterCode || Object.keys(activeProblem.starterCode).length === 0) &&
      activeProblem.examples.length === 0
    ) {
      fetch(`/api/problems/${encodeURIComponent(activeProblem.slug)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.success) {
            setActiveProblem((prev) =>
              prev && prev.slug === activeProblem.slug
                ? {
                    ...prev,
                    description: data.description || prev.description,
                    starterCode: data.starterCode || prev.starterCode,
                  }
                : prev
            );
            if (data.starterCode?.[selectedLang]) {
              setUserCode((curr) => {
                const defaultStub = getProblemStarterCode(activeProblem, selectedLang);
                return curr === defaultStub ? data.starterCode[selectedLang] : curr;
              });
            }
          }
        })
        .catch(() => {});
    }
  }, [activeProblem?.slug, selectedLang]);

  const handleCodeChange = (nextCode: string) => {
    setUserCode(nextCode);
    if (!activeProblem) return;
    try {
      const draftsRaw = localStorage.getItem('mergegrid_code_drafts');
      const drafts: Record<string, string> = draftsRaw ? JSON.parse(draftsRaw) : {};
      drafts[`${activeProblem.slug}:${selectedLang}`] = nextCode;
      localStorage.setItem('mergegrid_code_drafts', JSON.stringify(drafts));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleProblemApproved = async (newProblem: ProposedProblemData) => {
    if (!requireSignedInUser('save proposed problems')) return;
    setProblems((prev) => [newProblem as any, ...prev]);
    setActiveProblem(newProblem as any);

    // 1. Save directly to Supabase Database
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      await supabase.from('custom_problems').insert({
        id: newProblem.id,
        slug: newProblem.slug,
        title: newProblem.title,
        difficulty: newProblem.difficulty,
        category: newProblem.category,
        companies: newProblem.companies,
        description: newProblem.description,
        examples: newProblem.examples,
        constraints: newProblem.constraints,
        starter_code: newProblem.starterCode,
        acceptance: newProblem.acceptance,
        author_name:
          user?.user_metadata?.full_name ||
          user?.user_metadata?.name ||
          user?.email?.split('@')[0] ||
          'Community Developer',
        created_by: user?.id || null,
        impact_score: 85,
        status: 'approved',
      });
    } catch (err) {
      console.warn('Could not save to Supabase:', err);
    }

    // 2. Also keep local copy
    try {
      const savedCustom = localStorage.getItem('mergegrid_custom_problems');
      const customList = savedCustom ? JSON.parse(savedCustom) : [];
      localStorage.setItem('mergegrid_custom_problems', JSON.stringify([newProblem, ...customList]));
    } catch {
      // Ignore
    }
  };

  // RUN TESTS ONLY (Visible Sample Cases or Custom Input — NEVER marks problem solved or counts as submit)
  const handleRunCode = async () => {
    if (!activeProblem || isRunning || isSubmittingInApp) return;
    const isCustomMode = consoleTab === 'custom';
    setIsRunning(true);
    setRunOutput(null);
    setSelectedTestIdx(0);

    try {
      const res = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemSlug: activeProblem.slug,
          problemTitle: activeProblem.title,
          language: selectedLang,
          code: userCode,
          mode: 'run',
          examples: activeProblem.examples,
          customInput: isCustomMode ? customInputText : undefined,
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        toast({
          type: 'error',
          title: res.status === 401 ? 'Sign in required' : res.status === 429 ? 'Rate limit reached' : 'Execution blocked',
          message: errPayload?.error || `Judge returned HTTP ${res.status}.`,
        });
        return;
      }
      const result: JudgeResponse = await res.json();
      setRunOutput(result);
      setConsoleTab('result');

      if (result.status === 'success') {
        toast({
          type: 'success',
          title: isCustomMode ? 'Custom Input Executed' : 'Sample Tests Passed',
          message: isCustomMode
            ? `Executed ${result.passedCount}/${result.totalCount} custom case(s).`
            : `${result.visiblePassed}/${result.visibleTotal} visible test cases passed. Click Submit to evaluate hidden test cases.`,
        });
      } else {
        toast({
          type: 'error',
          title: result.verdict || 'Run Failed',
          message: result.errorDetails?.message || 'Review the error details below.',
        });
      }
    } catch {
      toast({
        type: 'error',
        title: 'Judge Unavailable',
        message: 'Could not reach the code evaluation service.',
      });
    } finally {
      setIsRunning(false);
    }
  };

  // IN-APP SUBMIT (Evaluates Visible + Invisible Hidden Test Cases — Requires real login to submit & save progress)
  const handleInAppSubmit = async () => {
    if (!activeProblem || isRunning || isSubmittingInApp) return;
    if (!requireSignedInUser('submit solutions and save progress')) return;
    setIsSubmittingInApp(true);
    setRunOutput(null);
    setSelectedTestIdx(0);

    try {
      const res = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemSlug: activeProblem.slug,
          problemTitle: activeProblem.title,
          language: selectedLang,
          code: userCode,
          mode: 'submit',
          examples: activeProblem.examples,
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        toast({
          type: 'error',
          title: res.status === 401 ? 'Sign in required' : res.status === 429 ? 'Rate limit reached' : 'Execution blocked',
          message: errPayload?.error || `Judge returned HTTP ${res.status}.`,
        });
        return;
      }
      const result: JudgeResponse = await res.json();
      setRunOutput(result);
      setConsoleTab('result');

      setSubmissionsLog((prev) => [
        {
          id: `sub-${Date.now()}`,
          problemId: activeProblem.id,
          verdict: result.verdict,
          language: selectedLang,
          passed: `${result.passedCount}/${result.totalCount}`,
          runtime: result.runtime,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);

      if (result.status === 'success' && result.verdict === 'Accepted') {
        await markProblemSolved(activeProblem.id);
        setActiveProblem((prev) => (prev ? { ...prev, solved: true } : prev));
        toast({
          type: 'success',
          title: 'Accepted! 🎉',
          message: `Passed all ${result.passedCount}/${result.totalCount} test cases (${result.visiblePassed} visible + ${result.hiddenPassed} hidden).`,
        });
      } else {
        toast({
          type: 'error',
          title: `Submission: ${result.verdict}`,
          message: result.errorDetails?.message || `Passed ${result.passedCount}/${result.totalCount} test cases.`,
        });
      }
    } catch {
      toast({
        type: 'error',
        title: 'Submission Failed',
        message: 'Could not reach the in-app judge service.',
      });
    } finally {
      setIsSubmittingInApp(false);
    }
  };

  // Save Credentials & Targets
  const handleSaveSyncSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('mergegrid_github_repo', githubRepo.trim());
      localStorage.setItem('mergegrid_github_user', githubUser.trim());
      localStorage.setItem('mergegrid_github_token', githubToken.trim());
      localStorage.setItem('mergegrid_leetcode_session', leetcodeSession.trim());
      localStorage.setItem('mergegrid_leetcode_csrf', leetcodeCsrf.trim());
    } catch {
      // Ignore
    }
    setShowSyncConfig(false);
    toast({
      type: 'success',
      title: 'Direct Transfer Credentials Saved',
      message: leetcodeSession.trim()
        ? 'LeetCode Direct Transfer is ready—no manual pasting required!'
        : githubUser.trim() && githubRepo.trim()
        ? `Configured GitHub target: ${githubUser}/${githubRepo}`
        : 'Settings updated.',
    });
  };

  // Helper to copy code to clipboard
  const copyCodeToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(userCode);
      toast({ type: 'success', title: 'Code copied to clipboard' });
      return true;
    } catch {
      return false;
    }
  };

  // DIRECT CODE TRANSFER TO LEETCODE / PLATFORM (No Manual Pasting!)
  const handleSubmitToPlatform = async () => {
    if (!activeProblem || isSubmittingPlatform) return;
    if (!requireSignedInUser('submit solutions to external platforms')) return;

    if (!userCode || !userCode.trim()) {
      toast({
        type: 'error',
        title: 'Empty Code',
        message: 'Write your solution before transferring to LeetCode.',
      });
      return;
    }

    setIsSubmittingPlatform(true);

    // 1. Direct API transfer & submission (Zero manual pasting!)
    if (activeProblem.platform === 'LeetCode' && leetcodeSession) {
      try {
        const res = await fetch('/api/leetcode/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug: activeProblem.slug,
            questionId: activeProblem.id,
            lang: selectedLang,
            code: userCode,
            sessionToken: leetcodeSession,
            csrfToken: leetcodeCsrf,
          }),
        });
        const data = await res.json();

        if (data.success && data.result) {
          const statusDisplay = data.result.status_display || 'Submitted';
          const isAccepted = statusDisplay === 'Accepted';

          if (isAccepted) {
            await markProblemSolved(activeProblem.id);
            setActiveProblem((prev) => (prev ? { ...prev, solved: true } : prev));
          }

          setRunOutput({
            status: isAccepted ? 'success' : 'error',
            verdict: isAccepted ? 'Accepted' : 'Wrong Answer',
            mode: 'submit',
            passedCount: data.result.total_correct ?? (isAccepted ? 1 : 0),
            totalCount: data.result.total_testcases ?? 1,
            visiblePassed: data.result.total_correct ?? 0,
            visibleTotal: data.result.total_testcases ?? 1,
            hiddenPassed: 0,
            hiddenTotal: 0,
            runtime: data.result.status_runtime || undefined,
            memory: data.result.status_memory || undefined,
            casesPassed: `LeetCode Judge: ${statusDisplay}`,
            testResults: [],
            errorDetails: isAccepted
              ? undefined
              : {
                  type: 'WrongAnswer',
                  message: `LeetCode returned: ${statusDisplay}`,
                  explanation:
                    data.result.compile_error ||
                    data.result.runtime_error ||
                    `Passed ${data.result.total_correct ?? 0}/${data.result.total_testcases ?? '?'} LeetCode test cases.`,
                  suggestion: 'Review the failing case on LeetCode or fix your implementation.',
                },
          });

          toast({
            type: isAccepted ? 'success' : 'error',
            title: `LeetCode: ${statusDisplay}`,
            message: isAccepted
              ? `Transferred directly without pasting! Runtime: ${data.result.status_runtime || 'N/A'}`
              : data.result.compile_error || 'Your code was transferred directly to LeetCode and evaluated.',
          });
          setIsSubmittingPlatform(false);
          return;
        }

        if (data.requiresSession) {
          toast({
            type: 'warning',
            title: 'LeetCode Session Expired',
            message: data.message || 'Update your LEETCODE_SESSION in Direct Transfer Settings.',
          });
          setShowSyncConfig(true);
          setIsSubmittingPlatform(false);
          return;
        }
      } catch {
        toast({
          type: 'error',
          title: 'LeetCode Transfer Failed',
          message: 'Network error while transferring code directly to LeetCode.',
        });
        setIsSubmittingPlatform(false);
        return;
      }
    }

    // 2. If LeetCode session isn't connected yet, prompt user to connect 1-click Direct Transfer
    //    (and also allow auto-transfer via bookmarklet without falsely marking problem solved!)
    setIsSubmittingPlatform(false);
    setShowSyncConfig(true);
    toast({
      type: 'info',
      title: 'Connect Direct Transfer (Zero Paste)',
      message:
        'Add your LeetCode session once to transfer & submit code directly with one click—or drag the Auto-Fill Bookmarklet.',
    });
  };

  // REAL GITHUB COMMIT ENGINE (Requires valid GitHub PAT & repo; never fakes success)
  const handleSubmitAndCommit = async () => {
    if (!activeProblem || isCommitting) return;
    if (!requireSignedInUser('commit solutions to GitHub')) return;

    if (!githubToken || !githubUser || !githubRepo) {
      setShowSyncConfig(true);
      toast({
        type: 'info',
        title: 'Configure GitHub Target',
        message: 'Enter your GitHub username, repo, and token to push directly.',
      });
      return;
    }

    setIsCommitting(true);

    const extMap = Object.fromEntries(
      JUDGE_LANGUAGE_OPTIONS.map((opt) => [opt.id, opt.fileExt])
    ) as Record<SupportedLanguage, string>;
    const ext = extMap[selectedLang] || 'txt';
    const filePath = `solutions/${activeProblem.slug}.${ext}`;
    const cleanRepo = githubRepo.includes('/') ? githubRepo.split('/')[1] : githubRepo;
    const repoFullName = `${githubUser}/${cleanRepo}`;

    try {
      const fileContentBase64 = btoa(unescape(encodeURIComponent(userCode)));
      const apiUrl = `https://api.github.com/repos/${repoFullName}/contents/${filePath}`;

      let existingSha: string | undefined;
      try {
        const getRes = await fetch(apiUrl, {
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: 'application/vnd.github.v3+json',
          },
        });
        if (getRes.ok) {
          const data = await getRes.json();
          existingSha = data.sha;
        }
      } catch {
        // New file
      }

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${githubToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/vnd.github.v3+json',
        },
        body: JSON.stringify({
          message: `feat(solutions): solve ${activeProblem.platformId} - ${activeProblem.title}`,
          content: fileContentBase64,
          sha: existingSha,
        }),
      });

      if (!putRes.ok) {
        const errJson = await putRes.json().catch(() => ({}));
        toast({
          type: 'error',
          title: 'GitHub Push Failed',
          message: errJson.message || `GitHub API returned HTTP ${putRes.status}`,
        });
        setIsCommitting(false);
        return;
      }

      const resData = await putRes.json();
      const commitUrl =
        resData.commit?.html_url ||
        `https://github.com/${repoFullName}/blob/main/${filePath}`;
      const sha = resData.commit?.sha?.slice(0, 7) || 'committed';

      const newCommitRecord: GitHubCommitRecord = {
        id: `c-${Date.now()}`,
        problemId: activeProblem.id,
        problemTitle: activeProblem.title,
        platform: activeProblem.platform,
        repo: repoFullName,
        filePath,
        commitSha: sha,
        commitUrl,
        timestamp: 'Just now',
        language: selectedLang,
      };

      const updatedHistory = [newCommitRecord, ...commitHistory];
      setCommitHistory(updatedHistory);
      try {
        localStorage.setItem('mergegrid_github_commits', JSON.stringify(updatedHistory));
      } catch {
        // Ignore
      }

      toast({
        type: 'success',
        title: 'Pushed to GitHub! 🚀',
        message: `Committed ${filePath} directly to @${repoFullName}`,
      });
    } catch {
      toast({
        type: 'error',
        title: 'GitHub Connection Error',
        message: 'Could not reach GitHub API.',
      });
    } finally {
      setIsCommitting(false);
    }
  };

  const markProblemSolved = async (id: string) => {
    if (authState !== 'user') return;
    const updatedProblems = problems.map((p) =>
      p.id === id ? { ...p, solved: true } : p
    );
    setProblems(updatedProblems);
    try {
      const solvedIds = updatedProblems.filter((p) => p.solved).map((p) => p.id);
      localStorage.setItem('mergegrid_solved_problems', JSON.stringify(solvedIds));
    } catch {
      // Ignore
    }

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('user_solved_problems').upsert(
          {
            user_id: user.id,
            problem_id: id,
          },
          { onConflict: 'user_id,problem_id', ignoreDuplicates: true }
        );
      }
    } catch {
      // Ignore
    }
  };

  const totalTrackProblems = trackStats?.total || problems.length;
  const easyTrackTotal = trackStats?.easy || problems.filter((p) => p.difficulty === 'Easy').length;
  const mediumTrackTotal = trackStats?.medium || problems.filter((p) => p.difficulty === 'Medium').length;
  const hardTrackTotal = trackStats?.hard || problems.filter((p) => p.difficulty === 'Hard').length;

  const solvedCount = problems.filter((p) => p.solved).length;
  const easySolved = problems.filter((p) => p.difficulty === 'Easy' && p.solved).length;
  const mediumSolved = problems.filter((p) => p.difficulty === 'Medium' && p.solved).length;
  const hardSolved = problems.filter((p) => p.difficulty === 'Hard' && p.solved).length;

  const companiesList = [
    'All',
    'Google',
    'Amazon',
    'Meta',
    'Microsoft',
    'Apple',
    'Bloomberg',
    'Uber',
    'Netflix',
    'LinkedIn',
    'Adobe',
    'Goldman Sachs',
    'Salesforce',
    'Oracle',
    'Cisco',
    'PayPal',
    'Walmart Global Tech',
    'ByteDance',
    'DE Shaw',
    'Atlassian',
    'Stripe',
    'Nvidia',
    'Twitter',
    'Airbnb',
  ];

  const filtered = problems.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.platformId.toLowerCase().includes(search.toLowerCase()) ||
      p.companies.some((c) => c.toLowerCase().includes(search.toLowerCase()));
    const matchesPlatform =
      selectedPlatform === 'All' || p.platform === selectedPlatform;
    const matchesCompany =
      selectedCompany === 'All' || p.companies.includes(selectedCompany);
    const matchesDiff =
      selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;
    const matchesCategory =
      selectedCategory === 'All' || (p.category || 'General').trim() === selectedCategory;
    const matchesStatus =
      selectedStatus === 'All' || (selectedStatus === 'Solved' ? p.solved : !p.solved);
    return matchesSearch && matchesPlatform && matchesCompany && matchesDiff && matchesCategory && matchesStatus;
  });

  const hasActiveFilters =
    search.trim() !== '' ||
    selectedCompany !== 'All' ||
    selectedDifficulty !== 'All' ||
    selectedCategory !== 'All' ||
    selectedPlatform !== 'All' ||
    selectedStatus !== 'All';

  const resetAllFilters = () => {
    setSearch('');
    setSelectedCompany('All');
    setSelectedDifficulty('All');
    setSelectedCategory('All');
    setSelectedPlatform('All');
    setSelectedStatus('All');
    setCurrentPage(1);
    setOpenDropdown(null);
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedProblems = filtered.slice(
    (safeCurrentPage - 1) * ITEMS_PER_PAGE,
    safeCurrentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)] tracking-tight flex items-center gap-2.5 flex-wrap">
            Problem Arena
            <span className="text-xs px-2.5 py-0.5 rounded-none bg-[var(--surface-muted)] text-[var(--text-muted)] font-mono font-semibold border border-[var(--border)]">
              Company-Wise Tracks
            </span>
            {isLoadingLive ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-medium ml-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Pulling full company archive ({totalTrackProblems} questions)...
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-medium ml-2 font-mono">
                {totalTrackProblems} Total Questions
              </span>
            )}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 flex items-center gap-2 flex-wrap">
            <span>Verified company tracks</span>
            <span>• Comprehensive interview archives ({selectedCompany} track)</span>
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowSyncConfig(true)}
            className="flex items-center gap-1.5"
          >
            <Settings className="w-4 h-4 text-[var(--text-muted)]" />
            <span>Direct Transfer Sync</span>
            {(leetcodeSession || githubToken) && (
              <span className="w-2 h-2 rounded-full bg-[var(--mg-pass)]" title="Connected" />
            )}
          </Button>
          <Button
            size="sm"
            variant={selectedCategory !== 'All' ? 'secondary' : 'primary'}
            className="flex items-center gap-1.5"
            onClick={() => {
              if (!requireSignedInUser('propose a problem')) return;
              setShowProposeModal(true);
            }}
          >
            <Sparkles className="w-4 h-4" /> Propose Question
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838]">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Solved in Arena</p>
          <p className="text-2xl font-bold text-neutral-900 dark:text-[#eff1f6] mt-1">
            {solvedCount} / {totalTrackProblems}
          </p>
          <div className="w-full bg-neutral-100 dark:bg-[#333333] h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-[var(--text)] h-full transition-all duration-300"
              style={{ width: `${Math.min(100, (solvedCount / Math.max(totalTrackProblems, 1)) * 100)}%` }}
            />
          </div>
        </Card>
        <Card className="p-4 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838]">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Easy Solved</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-[#00b8a3] mt-1">
            {easySolved} / {easyTrackTotal}
          </p>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">Foundations</p>
        </Card>
        <Card className="p-4 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838]">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Medium Solved</p>
          <p className="text-2xl font-bold text-amber-600 dark:text-[#ffc01e] mt-1">
            {mediumSolved} / {mediumTrackTotal}
          </p>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">Interview Standards</p>
        </Card>
        <Card className="p-4 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838]">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Hard Solved</p>
          <p className="text-2xl font-bold text-rose-600 dark:text-[#ff375f] mt-1">
            {hardSolved} / {hardTrackTotal}
          </p>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">Advanced</p>
        </Card>
      </div>

      {/* Exploratory 2D Topic × Difficulty Grid (keyboard & screen-reader accessible, real DB counts) */}
      <ExploratoryProblemGrid
        problems={problems}
        selectedCategory={selectedCategory}
        selectedDifficulty={selectedDifficulty}
        onSelectCell={(category, difficulty) => {
          setSelectedCategory(category);
          setSelectedDifficulty(difficulty);
          setCurrentPage(1);
        }}
        onClear={() => {
          setSelectedCategory('All');
          setSelectedDifficulty('All');
          setCurrentPage(1);
        }}
      />

      {/* Quick Company Track Capsule Bar (Horizontal Scrollable + 30-Day Trending) */}
      <div className="flex items-center justify-between gap-3 p-2 bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
        {/* Horizontal scrollable company pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-1 flex-1">
          <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1 shrink-0 mr-1">
            <Building2 className="w-3.5 h-3.5" /> Company:
          </span>
          {companiesList.map((comp) => (
            <button
              key={comp}
              type="button"
              onClick={() => {
                setSelectedCompany(comp);
                setCurrentPage(1);
              }}
              className={`px-3 py-1 rounded-[6px] text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                selectedCompany === comp
                  ? 'bg-[var(--text)] text-[var(--bg)] font-semibold'
                  : 'bg-[var(--surface-muted)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {comp}
            </button>
          ))}
        </div>

        {/* 30-Day Trending / All-Time Track */}
        <div className="flex items-center gap-1 shrink-0 pl-2 border-l border-[var(--border)]">
          <button
            type="button"
            onClick={() => setTimeframe('30days')}
            className={`px-3 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              timeframe === '30days'
                ? 'bg-[var(--text)] text-[var(--bg)] font-semibold'
                : 'bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <span>30-Day Trending</span>
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('all')}
            className={`px-3 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              timeframe === 'all'
                ? 'bg-[var(--text)] text-[var(--bg)] font-semibold'
                : 'bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <span>All-Time Track</span>
          </button>
        </div>
      </div>

      {/* LeetCode-Style Dropdown Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
        {/* Search input */}
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Search questions, topics, or companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4 text-neutral-400" />}
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2" data-filter-dropdown>
          {/* Difficulty Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'difficulty' ? null : 'difficulty')}
              className={`h-9 px-3 rounded-[6px] text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer select-none ${
                selectedDifficulty !== 'All'
                  ? 'bg-[var(--surface-muted)] border-[var(--text)] text-[var(--text)] font-semibold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {selectedDifficulty === 'Easy' && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                {selectedDifficulty === 'Medium' && <span className="w-2 h-2 rounded-full bg-amber-500" />}
                {selectedDifficulty === 'Hard' && <span className="w-2 h-2 rounded-full bg-rose-500" />}
                {selectedDifficulty === 'All' ? 'Difficulty' : selectedDifficulty}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${openDropdown === 'difficulty' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'difficulty' && (
              <div className="absolute left-0 top-full mt-1.5 w-40 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838] rounded-xl shadow-xl py-1 z-40 text-xs">
                {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => {
                      setSelectedDifficulty(diff);
                      setOpenDropdown(null);
                      setCurrentPage(1);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-[#333333] cursor-pointer ${
                      selectedDifficulty === diff
                        ? 'font-bold text-brand-600 dark:text-brand-400 bg-brand-50/50 dark:bg-[#333333]'
                        : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {diff === 'Easy' && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                      {diff === 'Medium' && <span className="w-2 h-2 rounded-full bg-amber-500" />}
                      {diff === 'Hard' && <span className="w-2 h-2 rounded-full bg-rose-500" />}
                      {diff === 'All' && <span className="w-2 h-2 rounded-full bg-neutral-400" />}
                      {diff === 'All' ? 'All Difficulties' : diff}
                    </span>
                    {selectedDifficulty === diff && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Status Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
              className={`h-9 px-3 rounded-[6px] text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer select-none ${
                selectedStatus !== 'All'
                  ? 'bg-[var(--surface-muted)] border-[var(--text)] text-[var(--text)] font-semibold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
              }`}
            >
              <span>{selectedStatus === 'All' ? 'Status' : selectedStatus}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${openDropdown === 'status' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'status' && (
              <div className="absolute left-0 top-full mt-1.5 w-36 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838] rounded-xl shadow-xl py-1 z-40 text-xs">
                {(['All', 'Solved', 'Unsolved'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setSelectedStatus(st);
                      setOpenDropdown(null);
                      setCurrentPage(1);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-[#333333] cursor-pointer ${
                      selectedStatus === st
                        ? 'font-bold text-brand-600 dark:text-brand-400 bg-brand-50/50 dark:bg-[#333333]'
                        : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <span>{st === 'All' ? 'All Status' : st}</span>
                    {selectedStatus === st && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Company Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'company' ? null : 'company')}
              className={`h-9 px-3 rounded-[6px] text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer select-none ${
                selectedCompany !== 'All'
                  ? 'bg-[var(--surface-muted)] border-[var(--text)] text-[var(--text)] font-semibold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-neutral-400" />
              <span>{selectedCompany === 'All' ? 'Company' : selectedCompany}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${openDropdown === 'company' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'company' && (
              <div className="absolute right-0 sm:left-0 top-full mt-1.5 w-60 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838] rounded-xl shadow-xl py-1 z-40 text-xs">
                <div className="p-2 border-b border-neutral-100 dark:border-[#383838]">
                  <input
                    type="text"
                    placeholder="Search company..."
                    value={companyFilterSearch}
                    onChange={(e) => setCompanyFilterSearch(e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded bg-neutral-100 dark:bg-[#202020] border border-neutral-200 dark:border-[#383838] text-neutral-900 dark:text-neutral-100 outline-none"
                    autoFocus
                  />
                </div>
                <div className="max-h-56 overflow-y-auto py-1">
                  {companiesList
                    .filter((c) => c.toLowerCase().includes(companyFilterSearch.toLowerCase()))
                    .map((comp) => (
                      <button
                        key={comp}
                        type="button"
                        onClick={() => {
                          setSelectedCompany(comp);
                          setOpenDropdown(null);
                          setCompanyFilterSearch('');
                          setCurrentPage(1);
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-[#333333] cursor-pointer ${
                          selectedCompany === comp
                            ? 'font-bold text-brand-600 dark:text-brand-400 bg-brand-50/50 dark:bg-[#333333]'
                            : 'text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        <span>{comp === 'All' ? 'All Companies' : comp}</span>
                        {selectedCompany === comp && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Platform Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'platform' ? null : 'platform')}
              className={`h-9 px-3 rounded-[6px] text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer select-none ${
                selectedPlatform !== 'All'
                  ? 'bg-[var(--surface-muted)] border-[var(--text)] text-[var(--text)] font-semibold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
              }`}
            >
              <span>{selectedPlatform === 'All' ? 'Platform' : selectedPlatform}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${openDropdown === 'platform' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'platform' && (
              <div className="absolute right-0 sm:left-0 top-full mt-1.5 w-44 bg-white dark:bg-[#282828] border border-neutral-200 dark:border-[#383838] rounded-xl shadow-xl py-1 z-40 text-xs">
                {['All', 'LeetCode', 'Codeforces', 'HackerRank'].map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => {
                      setSelectedPlatform(plat);
                      setOpenDropdown(null);
                      setCurrentPage(1);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-[#333333] cursor-pointer ${
                      selectedPlatform === plat
                        ? 'font-bold text-brand-600 dark:text-brand-400 bg-brand-50/50 dark:bg-[#333333]'
                        : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <span>{plat === 'All' ? 'All Platforms' : plat}</span>
                    {selectedPlatform === plat && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reset Filters button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="h-9 px-2.5 rounded-lg text-xs text-neutral-500 hover:text-rose-600 dark:text-neutral-400 dark:hover:text-rose-400 flex items-center gap-1 transition-colors cursor-pointer border border-dashed border-neutral-300 dark:border-neutral-700"
              title="Reset all filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Table Filter Status & Result Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 text-xs text-neutral-500 font-medium">
        <div>
          Showing{' '}
          <strong className="text-[var(--text)]">
            {filtered.length > 0 ? (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1 : 0} -{' '}
            {Math.min(safeCurrentPage * ITEMS_PER_PAGE, filtered.length)}
          </strong>{' '}
          of <strong className="text-[var(--text)]">{filtered.length}</strong> questions
          {selectedCategory !== 'All' && (
            <span className="ml-1.5 font-mono text-[var(--text)]">
              · topic: {selectedCategory}
            </span>
          )}
          {filtered.length !== totalTrackProblems && (
            <span> (filtered from {totalTrackProblems} total in {selectedCompany} track)</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-neutral-500 font-mono">
          <span>Page {safeCurrentPage} of {totalPages}</span>
        </div>
      </div>

      {/* Problems Table */}
      <Card className="overflow-hidden border border-neutral-200 dark:border-[#383838] bg-white dark:bg-[#282828]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 dark:bg-[#202020] border-b border-neutral-200 dark:border-[#383838] text-xs font-semibold text-neutral-600 dark:text-neutral-400">
              <tr>
                <th className="py-3 px-4 w-12 text-center">Status</th>
                <th className="py-3 px-4">Title &amp; Reference</th>
                <th className="py-3 px-4">Platform</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Top Companies</th>
                <th className="py-3 px-4">Acceptance</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-[#333333]">
              {paginatedProblems.map((problem) => (
                <tr
                  key={problem.id}
                  onClick={() => setActiveProblem(problem)}
                  className="hover:bg-neutral-50/80 dark:hover:bg-[#303030] transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-4 text-center">
                    {problem.solved ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 inline-block" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-neutral-300 dark:border-neutral-600 mx-auto group-hover:border-neutral-400 dark:group-hover:border-neutral-400" />
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-neutral-900 dark:text-[#eff1f6] group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                      {problem.title}
                    </div>
                    <div className="text-xs text-neutral-400 dark:text-neutral-500 font-mono mt-0.5">
                      {problem.platformId}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant="outline" className="font-mono text-xs dark:bg-[#202020] dark:border-[#383838] dark:text-neutral-300">
                      {problem.platform}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        problem.difficulty === 'Easy'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-[#00b8a3]/15 dark:text-[#00b8a3] dark:border-[#00b8a3]/30'
                          : problem.difficulty === 'Medium'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-[#ffc01e]/15 dark:text-[#ffc01e] dark:border-[#ffc01e]/30'
                          : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-[#ff375f]/15 dark:text-[#ff375f] dark:border-[#ff375f]/30'
                      }`}
                    >
                      {problem.difficulty}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-neutral-600 dark:text-neutral-400 text-xs">
                    {problem.category}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {problem.companies.slice(0, 3).map((comp) => (
                        <span
                          key={comp}
                          className="text-[11px] font-medium px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 dark:bg-[#333333] dark:border-[#3c3c3c] dark:text-neutral-300"
                        >
                          {comp}
                        </span>
                      ))}
                      {problem.companies.length > 3 && (
                        <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-mono">
                          +{problem.companies.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-neutral-500 dark:text-neutral-400 font-mono text-xs">
                    {problem.acceptance}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs font-medium"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveProblem(problem);
                      }}
                    >
                      Launch Code Space <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="px-4 py-3 bg-neutral-50 dark:bg-[#202020] border-t border-neutral-200 dark:border-[#383838] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-neutral-500 dark:text-neutral-400">
              Page <strong className="text-neutral-900 dark:text-[#eff1f6]">{safeCurrentPage}</strong> of{' '}
              <strong className="text-neutral-900 dark:text-[#eff1f6]">{totalPages}</strong> ({filtered.length} total questions)
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                disabled={safeCurrentPage <= 1}
                onClick={() => setCurrentPage(1)}
                className="h-8 px-2 text-xs dark:bg-[#282828] dark:border-[#383838] dark:text-neutral-300"
                title="First Page"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={safeCurrentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="h-8 px-2.5 text-xs flex items-center gap-1 dark:bg-[#282828] dark:border-[#383838] dark:text-neutral-300"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </Button>

              {/* Surrounding page number pills */}
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = safeCurrentPage - 2 + i;
                if (pageNum < 1) pageNum = i + 1;
                if (pageNum > totalPages) pageNum = totalPages - (Math.min(5, totalPages) - 1) + i;
                if (pageNum < 1 || pageNum > totalPages) return null;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-8 w-8 rounded-[6px] text-xs font-semibold cursor-pointer transition-colors ${
                      safeCurrentPage === pageNum
                        ? 'bg-[var(--text)] text-[var(--bg)]'
                        : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <Button
                size="sm"
                variant="outline"
                disabled={safeCurrentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 px-2.5 text-xs flex items-center gap-1 dark:bg-[#282828] dark:border-[#383838] dark:text-neutral-300"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={safeCurrentPage >= totalPages}
                onClick={() => setCurrentPage(totalPages)}
                className="h-8 px-2 text-xs dark:bg-[#282828] dark:border-[#383838] dark:text-neutral-300"
                title="Last Page"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* FULL IN-BROWSER CODE SPACE WORKBENCH */}
      {activeProblem && (
        <div
          ref={workbenchRef}
          className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center ${
            isFullscreen ? 'p-0' : 'p-2 sm:p-4'
          }`}
        >
          <div
            className={`bg-white dark:bg-[#1e1e1e] shadow-2xl w-full border-neutral-200 dark:border-[#383838] overflow-hidden flex flex-col ${
              isFullscreen
                ? 'h-screen max-w-none rounded-none border-0'
                : 'max-w-7xl rounded-2xl border h-[94vh]'
            }`}
          >
            {/* Code Space Top Header */}
            <div className="px-3 sm:px-5 py-2.5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#202020] text-neutral-900 dark:text-white flex items-center justify-between shrink-0 gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsDescriptionCollapsed((v) => !v)}
                  className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  title={isDescriptionCollapsed ? 'Show Problem Description' : 'Collapse Problem Description'}
                >
                  {isDescriptionCollapsed ? (
                    <PanelLeftOpen className="w-4 h-4" />
                  ) : (
                    <PanelLeftClose className="w-4 h-4" />
                  )}
                </button>
                <span className="text-xs px-2 sm:px-2.5 py-0.5 rounded font-mono font-bold bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-brand-400 border border-neutral-300 dark:border-neutral-700 shrink-0">
                  {activeProblem.platformId}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white truncate max-w-[150px] sm:max-w-xs md:max-w-md">
                  {activeProblem.title}
                </h3>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded shrink-0 ${
                    activeProblem.difficulty === 'Easy'
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      : activeProblem.difficulty === 'Medium'
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                      : 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {activeProblem.difficulty}
                </span>
                {activeProblem.solved && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> Solved
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSyncConfig(true)}
                  className="hidden sm:flex text-xs text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white items-center gap-1.5 transition-colors bg-white hover:bg-neutral-100 dark:bg-neutral-800 dark:hover:bg-neutral-700 px-2.5 py-1 rounded border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                  title="Configure Direct Transfer (LeetCode & GitHub)"
                >
                  <KeyRound className="w-3.5 h-3.5 text-brand-500" />
                  <span>{leetcodeSession ? 'Transfer Connected' : 'Setup Direct Transfer'}</span>
                </button>
                <a
                  href={activeProblem.platformUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden sm:flex text-xs text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white items-center gap-1.5 transition-colors bg-white hover:bg-neutral-100 dark:bg-neutral-800 dark:hover:bg-neutral-700 px-2.5 py-1 rounded border border-neutral-200 dark:border-neutral-700"
                  title="Open on official platform"
                >
                  <span>{activeProblem.platform}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 transition-colors cursor-pointer"
                  title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Enter Full Screen'}
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-4 h-4" />
                      <span className="hidden md:inline">Exit Full Screen</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-4 h-4" />
                      <span className="hidden md:inline">Full Screen</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeWorkbench}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-800 dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  title="Close Question"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Mobile Panel Switcher (Visible on mobile/tablet, hidden on lg desktop) */}
            <div className="lg:hidden flex border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 text-xs font-semibold shrink-0">
              <button
                type="button"
                onClick={() => setMobileTab('description')}
                className={`flex-1 py-2.5 text-center transition-colors cursor-pointer ${
                  mobileTab === 'description'
                    ? 'bg-white text-brand-600 dark:bg-neutral-800 dark:text-brand-400 border-b-2 border-brand-500 font-bold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Problem Statement
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('editor')}
                className={`flex-1 py-2.5 text-center transition-colors cursor-pointer ${
                  mobileTab === 'editor'
                    ? 'bg-white text-brand-600 dark:bg-neutral-800 dark:text-brand-400 border-b-2 border-brand-500 font-bold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Code Space &amp; Runner
              </button>
            </div>

            {/* Code Space Workbench Split Panels */}
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
              {/* Left Panel: Problem Statement & Specs */}
              {!isDescriptionCollapsed && (
                <div className={`w-full lg:w-5/12 border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-[#2e2e2e] overflow-y-auto p-4 sm:p-5 space-y-5 bg-white dark:bg-[#202020] ${mobileTab === 'description' ? 'flex flex-col flex-1' : 'hidden lg:flex lg:flex-col'}`}>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-2">
                      Problem Description
                    </h4>
                    <p className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                      {activeProblem.description}
                    </p>
                  </div>

                  {/* Company Tags */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-2">
                      Companies Asking This
                    </h4>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {activeProblem.companies.map((c) => (
                        <span
                          key={c}
                          className="text-xs font-medium px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-[#282828] text-neutral-800 dark:text-neutral-300 border border-neutral-200 dark:border-[#383838]"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Examples */}
                  {activeProblem.examples.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                        Examples
                      </h4>
                      {activeProblem.examples.map((ex, i) => (
                        <div
                          key={i}
                          className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#262626] border border-neutral-200/80 dark:border-[#383838] font-mono text-xs space-y-1.5"
                        >
                          <div className="text-neutral-700 dark:text-neutral-300">
                            <span className="font-semibold text-neutral-900 dark:text-[#eff1f6]">Input: </span>
                            {ex.input}
                          </div>
                          <div className="text-neutral-700 dark:text-neutral-300">
                            <span className="font-semibold text-neutral-900 dark:text-[#eff1f6]">Output: </span>
                            {ex.output}
                          </div>
                          {ex.explanation && (
                            <div className="text-neutral-500 dark:text-neutral-400 font-sans text-xs pt-1 border-t border-neutral-200/60 dark:border-[#383838]">
                              <span className="font-semibold text-neutral-700 dark:text-neutral-300">Explanation: </span>
                              {ex.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Constraints */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-2">
                      Constraints
                    </h4>
                    <ul className="list-disc list-inside space-y-1 font-mono text-xs text-neutral-600 dark:text-neutral-400">
                      {activeProblem.constraints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Recent In-App Submissions */}
                  {submissionsLog.filter((s) => s.problemId === activeProblem.id).length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-2 flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5" /> In-App Submissions
                      </h4>
                      <div className="space-y-1.5">
                        {submissionsLog
                          .filter((s) => s.problemId === activeProblem.id)
                          .slice(0, 5)
                          .map((sub) => (
                            <div
                              key={sub.id}
                              className="flex items-center justify-between px-3 py-2 rounded-lg bg-neutral-50 dark:bg-[#262626] border border-neutral-200/80 dark:border-[#383838] text-xs"
                            >
                              <span
                                className={`font-semibold ${
                                  sub.verdict === 'Accepted'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {sub.verdict}
                              </span>
                              <span className="font-mono text-neutral-500">
                                {sub.passed} • {sub.language} • {sub.timestamp}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Right Panel: Code Space Editor & Execution Console */}
              <div className={`w-full ${isDescriptionCollapsed ? 'lg:w-full' : 'lg:w-7/12'} flex flex-col min-h-0 bg-white dark:bg-[#1a1a1a] ${mobileTab === 'editor' ? 'flex flex-1' : 'hidden lg:flex'}`}>
                {/* Editor Top Bar */}
                <div className="px-4 py-2 bg-neutral-50 dark:bg-[#222222] border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs shrink-0 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-600 dark:text-neutral-400 font-medium">Language:</span>
                    <select
                      value={selectedLang}
                      onChange={(e) => setSelectedLang(e.target.value as SupportedLanguage)}
                      className="bg-white dark:bg-[#21262d] text-neutral-800 dark:text-white border border-neutral-300 dark:border-neutral-700 rounded-md px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
                    >
                      {JUDGE_LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3 text-neutral-500 dark:text-neutral-400">
                    <button
                      type="button"
                      onClick={() => handleCodeChange(formatCodeIndentation(userCode, selectedLang))}
                      className="flex items-center gap-1 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                      title="Auto-format indentation"
                    >
                      <Code2 className="w-3.5 h-3.5" /> Format
                    </button>
                    <button
                      type="button"
                      onClick={copyCodeToClipboard}
                      className="flex items-center gap-1 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                      title="Copy code to clipboard"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCodeChange(getProblemStarterCode(activeProblem, selectedLang))}
                      className="flex items-center gap-1 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                      title="Reset to clean initial starter template"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                  </div>
                </div>

                {/* Code Space Editor with Syntax Highlighting, Error Line, Auto-Indentation & Line Numbers */}
                <div className="flex-1 relative overflow-hidden font-mono text-xs">
                  <CodeEditor
                    value={userCode}
                    language={selectedLang}
                    resetKey={`${activeProblem.slug}:${selectedLang}`}
                    errorLine={runOutput?.status === 'error' ? runOutput.errorDetails?.line ?? null : null}
                    onChange={(next) => handleCodeChange(next)}
                    placeholder="Write your solution here..."
                  />
                </div>

                {/* Console Tab Strip (Custom Input & Test Results like LeetCode) */}
                <div className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#161b22] px-4 py-1.5 flex items-center justify-between text-xs shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConsoleTab((t) => (t === 'custom' ? 'closed' : 'custom'))}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                        consoleTab === 'custom'
                          ? 'bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-500/40'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      Custom Input
                    </button>
                    <button
                      type="button"
                      onClick={() => setConsoleTab((t) => (t === 'result' ? 'closed' : 'result'))}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                        consoleTab === 'result'
                          ? 'bg-white dark:bg-[#21262d] text-neutral-900 dark:text-white border border-neutral-200 dark:border-neutral-700'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      Test Result
                      {runOutput && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            runOutput.status === 'success' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                      )}
                    </button>
                  </div>
                  {consoleTab !== 'closed' && (
                    <button
                      type="button"
                      onClick={() => setConsoleTab('closed')}
                      className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 text-xs px-1 cursor-pointer"
                      title="Collapse Console"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Custom Input Drawer */}
                {consoleTab === 'custom' && (
                  <div className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#161b22] p-4 space-y-2 shrink-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-600 dark:text-neutral-400">
                        Custom Testcase Input (one parameter per line, supports multiple cases):
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomInputText(
                            formatCustomInputTemplate(
                              PROBLEM_JUDGE_SPECS[activeProblem.slug],
                              activeProblem.examples
                            )
                          )
                        }
                        className="text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                      >
                        Reset Sample 1
                      </button>
                    </div>
                    <textarea
                      value={customInputText}
                      onChange={(e) => setCustomInputText(e.target.value)}
                      rows={4}
                      spellCheck={false}
                      placeholder="nums = [2,7,11,15]\ntarget = 9"
                      className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0d1117] p-2.5 font-mono text-xs text-neutral-900 dark:text-neutral-100 focus:border-brand-500 focus:outline-none resize-y"
                    />
                  </div>
                )}

                {/* Execution Output Console */}
                {consoleTab === 'result' && runOutput && (
                  <div className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#161b22] p-4 text-xs font-mono shrink-0 max-h-80 overflow-y-auto space-y-3">
                    {/* Header Row */}
                    <div className="flex items-center justify-between pb-2 border-b border-neutral-200 dark:border-neutral-800 gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 border ${
                            runOutput.status === 'success'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {runOutput.status === 'success' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5" />
                          )}
                          {runOutput.verdict}
                        </span>

                        {runOutput.totalCount > 0 && (
                          <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-300">
                            {runOutput.passedCount}/{runOutput.totalCount} Passed
                            {runOutput.mode === 'submit' && runOutput.hiddenTotal > 0
                              ? ` (${runOutput.visiblePassed}/${runOutput.visibleTotal} Visible, ${runOutput.hiddenPassed}/${runOutput.hiddenTotal} Hidden)`
                              : ''}
                          </span>
                        )}

                        {runOutput.errorDetails?.line && (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700">
                            Line {runOutput.errorDetails.line}
                            {runOutput.errorDetails.column ? `, Col ${runOutput.errorDetails.column}` : ''}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        {runOutput.runtime && (
                          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                            Runtime: <strong className="text-neutral-800 dark:text-neutral-200">{runOutput.runtime}</strong>
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setRunOutput(null)}
                          className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 text-xs px-1 cursor-pointer"
                          title="Dismiss Output"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    {runOutput.status === 'success' && runOutput.message && (
                      <p className="text-neutral-700 dark:text-neutral-300 font-sans text-xs leading-relaxed">
                        {runOutput.message}
                      </p>
                    )}

                    {/* Per-Case Results Selector */}
                    {runOutput.testResults && runOutput.testResults.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {runOutput.testResults.map((tc, idx) => (
                            <button
                              key={tc.id}
                              type="button"
                              onClick={() => setSelectedTestIdx(idx)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                                selectedTestIdx === idx
                                  ? 'ring-2 ring-brand-500/40 border-brand-500 bg-white dark:bg-[#0d1117]'
                                  : 'bg-white/70 dark:bg-[#0d1117]/60 border-neutral-200 dark:border-neutral-800'
                              } ${
                                tc.passed
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  tc.passed ? 'bg-emerald-500' : 'bg-rose-500'
                                }`}
                              />
                              {tc.name}
                            </button>
                          ))}
                        </div>

                        {runOutput.testResults[selectedTestIdx] && (
                          <div className="bg-white dark:bg-[#0d1117] rounded-lg p-3 border border-neutral-200 dark:border-neutral-800 text-[11px] space-y-1.5">
                            {runOutput.testResults[selectedTestIdx].isVisible ? (
                              <>
                                <div className="text-neutral-700 dark:text-neutral-300">
                                  <span className="text-neutral-500">Input: </span>
                                  <span className="text-neutral-800 dark:text-neutral-200">
                                    {runOutput.testResults[selectedTestIdx].input}
                                  </span>
                                </div>
                                {!runOutput.testResults[selectedTestIdx].isCustom && (
                                  <div className="text-emerald-600 dark:text-emerald-400">
                                    <span className="text-neutral-500">Expected: </span>
                                    <span>{runOutput.testResults[selectedTestIdx].expected}</span>
                                  </div>
                                )}
                                <div
                                  className={
                                    runOutput.testResults[selectedTestIdx].passed
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-rose-600 dark:text-rose-400'
                                  }
                                >
                                  <span className="text-neutral-500">
                                    {runOutput.testResults[selectedTestIdx].isCustom
                                      ? 'Your Output: '
                                      : 'Actual Return: '}
                                  </span>
                                  <span>{runOutput.testResults[selectedTestIdx].actual}</span>
                                </div>
                                {runOutput.testResults[selectedTestIdx].stdout && (
                                  <div className="text-neutral-500 dark:text-neutral-400 pt-1 border-t border-neutral-200/70 dark:border-neutral-800">
                                    <span>Console Stdout (ignored by judge): </span>
                                    <span className="text-neutral-700 dark:text-neutral-300">
                                      {runOutput.testResults[selectedTestIdx].stdout}
                                    </span>
                                  </div>
                                )}
                                {runOutput.testResults[selectedTestIdx].error && (
                                  <div className="text-rose-600 dark:text-rose-400">
                                    <span className="text-neutral-500">Detail: </span>
                                    {runOutput.testResults[selectedTestIdx].error}
                                  </div>
                                )}
                              </>
                            ) : (
                              <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-300">
                                <span>
                                  {runOutput.testResults[selectedTestIdx].name} —{' '}
                                  <strong
                                    className={
                                      runOutput.testResults[selectedTestIdx].passed
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-rose-600 dark:text-rose-400'
                                    }
                                  >
                                    {runOutput.testResults[selectedTestIdx].passed
                                      ? 'Passed'
                                      : runOutput.testResults[selectedTestIdx].error || 'Failed'}
                                  </strong>
                                </span>
                                <span className="text-neutral-400">
                                  (Invisible test inputs &amp; answers are hidden)
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Compiler / Runtime Diagnostic */}
                    {runOutput.status === 'error' && runOutput.errorDetails && (
                      <div className="space-y-2.5">
                        <div className="text-rose-600 dark:text-rose-400 font-semibold text-xs leading-relaxed flex items-start gap-1.5">
                          <span className="select-none">▸</span>
                          <span>{runOutput.errorDetails.message}</span>
                        </div>

                        {runOutput.errorDetails.offendingLine && (
                          <div className="bg-white dark:bg-[#0d1117] rounded-lg p-3 border border-neutral-200 dark:border-neutral-800 overflow-x-auto">
                            <div className="text-neutral-500 dark:text-neutral-400 text-[11px] mb-1">Source context:</div>
                            <div className="text-neutral-800 dark:text-neutral-200 whitespace-pre">
                              <span className="text-neutral-400 dark:text-neutral-500 select-none mr-2">
                                {runOutput.errorDetails.line ? `${runOutput.errorDetails.line} | ` : '> '}
                              </span>
                              {runOutput.errorDetails.offendingLine}
                            </div>
                            {runOutput.errorDetails.pointer && (
                              <div className="text-rose-600 dark:text-rose-400 font-bold whitespace-pre">
                                <span className="text-transparent select-none mr-2">
                                  {runOutput.errorDetails.line ? `${runOutput.errorDetails.line} | ` : '> '}
                                </span>
                                {runOutput.errorDetails.pointer}
                              </div>
                            )}
                          </div>
                        )}

                        {runOutput.errorDetails.explanation && (
                          <div className="bg-amber-50 dark:bg-neutral-800/60 rounded-lg p-2.5 border border-amber-200/80 dark:border-neutral-700/60 text-[11px] space-y-1">
                            <div className="text-amber-800 dark:text-amber-400 font-semibold flex items-center gap-1">
                              <Info className="w-3.5 h-3.5" /> Why this occurred:
                            </div>
                            <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed pl-4 font-sans text-xs">
                              {runOutput.errorDetails.explanation}
                            </p>
                          </div>
                        )}

                        {runOutput.errorDetails.suggestion && (
                          <div className="bg-brand-50 dark:bg-brand-950/40 rounded-lg p-2.5 border border-brand-200 dark:border-brand-800/40 text-[11px] space-y-1">
                            <div className="text-brand-800 dark:text-brand-300 font-semibold flex items-center gap-1">
                              <Lightbulb className="w-3.5 h-3.5" /> How to fix:
                            </div>
                            <p className="text-neutral-800 dark:text-neutral-200 leading-relaxed pl-4 font-sans text-xs">
                              {runOutput.errorDetails.suggestion}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Code Space Action Buttons */}
                <div className="p-3 bg-neutral-50 dark:bg-[#161b22] border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between shrink-0 flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 text-xs font-mono">
                    <Terminal className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                    <span className="hidden sm:inline">
                      {consoleTab === 'custom'
                        ? 'Custom Mode (Run = Your Custom Input • Submit = Hidden Cases)'
                        : 'Real Judge (Run = Sample Only • Submit = Visible + Hidden)'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Run Sample Tests or Custom Input */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleRunCode}
                      loading={isRunning}
                      disabled={isSubmittingInApp || isSubmittingPlatform}
                      className="bg-white dark:bg-[#21262d] hover:bg-neutral-100 dark:hover:bg-[#303030] text-neutral-800 dark:text-neutral-200 border-neutral-300 dark:border-neutral-700 shadow-xs"
                      icon={<Play className="w-3.5 h-3.5 text-amber-500" />}
                    >
                      {consoleTab === 'custom' ? 'Run Custom' : 'Run Tests'}
                    </Button>

                    {/* In-App Submit (Visible + Hidden Cases) */}
                    <Button
                      size="sm"
                      onClick={handleInAppSubmit}
                      loading={isSubmittingInApp}
                      disabled={isRunning || isSubmittingPlatform}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-md"
                      icon={<ShieldCheck className="w-3.5 h-3.5 text-white" />}
                    >
                      Submit Solution
                    </Button>

                    {/* Direct Transfer & Submit to External Platform (No Manual Pasting) */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleSubmitToPlatform}
                      loading={isSubmittingPlatform}
                      disabled={isRunning || isSubmittingInApp}
                      className="bg-brand-600 hover:bg-brand-700 text-white border-brand-600 font-semibold shadow-sm"
                      icon={<Send className="w-3.5 h-3.5 text-white" />}
                    >
                      Transfer to {activeProblem.platform}
                    </Button>

                    {/* Direct Push to GitHub */}
                    {githubToken && githubRepo && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleSubmitAndCommit}
                        loading={isCommitting}
                        className="bg-white dark:bg-[#21262d] border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200"
                        icon={<GitCommit className="w-3.5 h-3.5 text-brand-500" />}
                      >
                        Push GitHub
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Platform Sync & Direct Code Transfer Modal */}
      {showSyncConfig && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-2xl max-w-lg w-full border border-neutral-200 dark:border-[#383838] overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-[#383838] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-brand-600" />
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  Direct Code Transfer &amp; Sync Settings
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSyncConfig(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSyncSettings} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/40 text-neutral-700 dark:text-neutral-300 leading-relaxed">
                <strong className="text-brand-700 dark:text-brand-300">Zero-Paste Direct Transfer:</strong>{' '}
                Add your LeetCode session cookies below so pressing <em>Transfer to LeetCode</em> submits your typed code directly to LeetCode&apos;s judge without opening tabs or manually pasting.
              </div>

              <div className="space-y-3">
                <Input
                  label="LeetCode Session Cookie (LEETCODE_SESSION)"
                  type="password"
                  placeholder="Paste LEETCODE_SESSION cookie value"
                  value={leetcodeSession}
                  onChange={(e) => setLeetcodeSession(e.target.value)}
                />
                <Input
                  label="LeetCode CSRF Token (csrftoken)"
                  type="text"
                  placeholder="Paste csrftoken cookie value"
                  value={leetcodeCsrf}
                  onChange={(e) => setLeetcodeCsrf(e.target.value)}
                />
              </div>

              <div className="pt-2 border-t border-neutral-200 dark:border-[#383838] space-y-3">
                <p className="font-semibold text-neutral-800 dark:text-neutral-200">
                  Optional: Direct GitHub Solutions Sync
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="GitHub Username"
                    type="text"
                    placeholder="octocat"
                    value={githubUser}
                    onChange={(e) => setGithubUser(e.target.value)}
                  />
                  <Input
                    label="Repository Name"
                    type="text"
                    placeholder="leetcode-solutions"
                    value={githubRepo}
                    onChange={(e) => setGithubRepo(e.target.value)}
                  />
                </div>
                <Input
                  label="GitHub Personal Access Token (repo scope)"
                  type="password"
                  placeholder="ghp_..."
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                />
              </div>

              {activeProblem && (
                <div className="pt-2 border-t border-neutral-200 dark:border-[#383838] flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-neutral-500">
                    Prefer browser tab? Auto-copy &amp; open {activeProblem.platform} (does not auto-mark solved):
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await copyCodeToClipboard();
                      window.open(activeProblem.platformUrl, '_blank');
                      setShowSyncConfig(false);
                    }}
                  >
                    Copy &amp; Open {activeProblem.platform}
                  </Button>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowSyncConfig(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Transfer Settings
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Problem Proposal & Review Modal */}
      <ProposeProblemModal
        isOpen={showProposeModal}
        onClose={() => setShowProposeModal(false)}
        existingTitles={problems.map((p) => p.title)}
        onProblemApproved={handleProblemApproved}
      />
    </div>
  );
}
