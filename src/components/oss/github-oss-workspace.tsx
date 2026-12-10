'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  FileCode2,
  FilePlus2,
  GitBranch,
  GitCommitHorizontal,
  GitFork,
  GitMerge,
  GitPullRequest,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Terminal,
} from 'lucide-react';
import { Github } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { CodeEditor } from '@/components/ui/code-editor';

export interface OssRepoTarget {
  id: string;
  owner: string;
  name: string;
  description: string;
  language: string;
  githubUrl: string;
  stars: number;
  forks: number;
}

export interface GitHubAuthInfo {
  connected: boolean;
  user: {
    login: string;
    name: string;
    avatarUrl: string;
    htmlUrl: string;
  } | null;
  scopes: string[];
}

interface RepoLiveDetails {
  owner: string;
  name: string;
  fullName: string;
  description: string;
  stars: number;
  forks: number;
  openIssues: number;
  language: string;
  defaultBranch: string;
  htmlUrl: string;
  cloneUrl: string;
  sshUrl: string;
  permissions?: { admin?: boolean; maintain?: boolean; push?: boolean; pull?: boolean } | null;
}

interface ForkLiveDetails {
  owner: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  htmlUrl: string;
  cloneUrl: string;
  sshUrl: string;
}

interface OpenPrItem {
  number: number;
  title: string;
  state: string;
  htmlUrl: string;
  author: string;
  headLabel: string;
  baseRef: string;
}

interface OpenIssueItem {
  number: number;
  title: string;
  state: string;
  htmlUrl: string;
  author: string;
  labels: Array<{ name: string; color: string }>;
}

interface TreeEntry {
  path: string;
  sha: string;
  size: number;
}

interface FileDraft {
  path: string;
  originalContent: string;
  editedContent: string;
  isNew?: boolean;
}

interface GitHubOssWorkspaceProps {
  repo: OssRepoTarget;
  ghAuth: GitHubAuthInfo;
  patToken?: string;
  initialSection?: 'code-pr' | 'issues';
  onExit: () => void;
  onRequireAuth: () => void;
}

function inferEditorLang(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() || '';
  if (ext === 'ts' || ext === 'tsx') return 'typescript';
  if (ext === 'js' || ext === 'jsx' || ext === 'mjs') return 'javascript';
  if (ext === 'py') return 'python';
  if (ext === 'java') return 'java';
  if (ext === 'cpp' || ext === 'cc' || ext === 'h' || ext === 'hpp') return 'cpp';
  if (ext === 'c') return 'c';
  if (ext === 'rs') return 'rust';
  if (ext === 'go') return 'go';
  return 'typescript';
}

function computeSimpleLineDiff(original: string, edited: string) {
  const a = original.split('\n');
  const b = edited.split('\n');
  const max = Math.max(a.length, b.length);
  const rows: Array<{ kind: 'same' | 'del' | 'add'; lineNo: number; text: string }> = [];
  for (let i = 0; i < max; i++) {
    if (a[i] === b[i]) {
      if (a[i] !== undefined) rows.push({ kind: 'same', lineNo: i + 1, text: a[i] });
    } else {
      if (a[i] !== undefined) rows.push({ kind: 'del', lineNo: i + 1, text: a[i] });
      if (b[i] !== undefined) rows.push({ kind: 'add', lineNo: i + 1, text: b[i] });
    }
  }
  return rows;
}

export function GitHubOssWorkspace({
  repo,
  ghAuth,
  patToken,
  initialSection = 'code-pr',
  onExit,
  onRequireAuth,
}: GitHubOssWorkspaceProps) {
  const { toast } = useToast();

  const [activeSection, setActiveSection] = useState<'code-pr' | 'issues'>(initialSection);
  const [loadingRepo, setLoadingRepo] = useState(true);
  const [liveRepo, setLiveRepo] = useState<RepoLiveDetails | null>(null);
  const [forkDetails, setForkDetails] = useState<ForkLiveDetails | null>(null);
  const [openPulls, setOpenPulls] = useState<OpenPrItem[]>([]);
  const [openIssues, setOpenIssues] = useState<OpenIssueItem[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [issueTitle, setIssueTitle] = useState('');
  const [issueBody, setIssueBody] = useState('');
  const [issueLabels, setIssueLabels] = useState<string[]>([]);
  const [isCreatingIssue, setIsCreatingIssue] = useState(false);
  const [createdIssue, setCreatedIssue] = useState<OpenIssueItem | null>(null);

  const [files, setFiles] = useState<TreeEntry[]>([]);
  const [fileSearch, setFileSearch] = useState('');
  const [loadingTree, setLoadingTree] = useState(false);

  const [activeFilePath, setActiveFilePath] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, FileDraft>>({});
  const [loadingFile, setLoadingFile] = useState(false);
  const [editorMode, setEditorMode] = useState<'edit' | 'diff'>('edit');

  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [newFilePath, setNewFilePath] = useState('');

  const [cloneTab, setCloneTab] = useState<'https' | 'ssh' | 'gh'>('https');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const [isForking, setIsForking] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const [featureBranch, setFeatureBranch] = useState(() => `feat/contrib-${String(Date.now()).slice(-5)}`);
  const [commitMessage, setCommitMessage] = useState('');
  const [isCommitting, setIsCommitting] = useState(false);
  const [lastCommitResult, setLastCommitResult] = useState<{ sha: string; branch: string; htmlUrl: string } | null>(null);

  const [prTitle, setPrTitle] = useState('');
  const [prBody, setPrBody] = useState('');
  const [isCreatingPr, setIsCreatingPr] = useState(false);
  const [createdPr, setCreatedPr] = useState<OpenPrItem | null>(null);
  const [mergeMethod, setMergeMethod] = useState<'squash' | 'merge' | 'rebase'>('squash');
  const [mergingPrNumber, setMergingPrNumber] = useState<number | null>(null);

  const apiHeaders = useMemo(() => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (patToken?.trim()) h['x-github-token'] = patToken.trim();
    return h;
  }, [patToken]);

  const loadRepositoryData = useCallback(async () => {
    setLoadingRepo(true);
    setLoadError(null);
    try {
      const res = await fetch(
        `/api/github/oss?action=repo&owner=${encodeURIComponent(repo.owner)}&repo=${encodeURIComponent(repo.name)}`,
        { headers: apiHeaders }
      );
      const data = await res.json();
      if (!res.ok) {
        setLoadError(data.error || 'Could not load repository metadata from GitHub.');
        setLoadingRepo(false);
        return;
      }

      setLiveRepo(data.repository);
      setForkDetails(data.fork);
      setOpenPulls(Array.isArray(data.openPulls) ? data.openPulls : []);
      setOpenIssues(Array.isArray(data.openIssuesList) ? data.openIssuesList : []);

      // Load file tree from fork if available, else upstream default branch
      const treeOwner = data.fork?.owner || data.repository.owner;
      const treeBranch = data.fork?.defaultBranch || data.repository.defaultBranch || 'main';
      setLoadingTree(true);
      const treeRes = await fetch(
        `/api/github/oss?action=tree&owner=${encodeURIComponent(treeOwner)}&repo=${encodeURIComponent(repo.name)}&branch=${encodeURIComponent(treeBranch)}`,
        { headers: apiHeaders }
      );
      const treeData = await treeRes.json();
      if (treeRes.ok && Array.isArray(treeData.files)) {
        setFiles(treeData.files);
        const readme = treeData.files.find((f: TreeEntry) => f.path.toLowerCase() === 'readme.md') || treeData.files[0];
        if (readme) {
          setActiveFilePath((prev) => prev || readme.path);
        }
      }
      setLoadingTree(false);
    } catch {
      setLoadError('Network error while connecting to GitHub.');
    } finally {
      setLoadingRepo(false);
    }
  }, [repo.owner, repo.name, apiHeaders]);

  useEffect(() => {
    loadRepositoryData();
  }, [loadRepositoryData]);

  // Fetch active file contents when clicked if not already drafted
  useEffect(() => {
    if (!activeFilePath || !liveRepo) return;
    if (drafts[activeFilePath]) return;

    let cancelled = false;
    async function loadFile() {
      setLoadingFile(true);
      try {
        const readOwner = forkDetails?.owner || liveRepo!.owner;
        const readRef = forkDetails?.defaultBranch || liveRepo!.defaultBranch || 'main';
        const res = await fetch(
          `/api/github/oss?action=file&owner=${encodeURIComponent(readOwner)}&repo=${encodeURIComponent(repo.name)}&path=${encodeURIComponent(activeFilePath!)}&ref=${encodeURIComponent(readRef)}`,
          { headers: apiHeaders }
        );
        const data = await res.json();
        if (!cancelled && res.ok) {
          setDrafts((prev) => ({
            ...prev,
            [activeFilePath!]: {
              path: data.path,
              originalContent: data.content,
              editedContent: data.content,
            },
          }));
        } else if (!cancelled && !res.ok) {
          toast({ type: 'error', title: 'Unable to open file', message: data.error });
        }
      } catch {
        if (!cancelled) toast({ type: 'error', title: 'Error reading file from GitHub' });
      } finally {
        if (!cancelled) setLoadingFile(false);
      }
    }
    loadFile();
    return () => {
      cancelled = true;
    };
  }, [activeFilePath, liveRepo, forkDetails, drafts, repo.name, apiHeaders, toast]);

  const modifiedFiles = useMemo(
    () =>
      Object.values(drafts).filter(
        (d) => d.isNew || d.editedContent !== d.originalContent
      ),
    [drafts]
  );

  const filteredFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    const list = q ? files.filter((f) => f.path.toLowerCase().includes(q)) : files;
    return list.slice(0, 120);
  }, [files, fileSearch]);

  const cloneTarget = forkDetails || liveRepo;
  const cloneCommand = useMemo(() => {
    if (!cloneTarget) return `git clone ${repo.githubUrl}.git`;
    const baseCmd =
      cloneTab === 'https'
        ? `git clone ${cloneTarget.cloneUrl}`
        : cloneTab === 'ssh'
          ? `git clone ${cloneTarget.sshUrl}`
          : `gh repo clone ${cloneTarget.fullName}`;
    return `${baseCmd} && cd ${cloneTarget.name} && git checkout -b ${featureBranch || 'feat/contribution'}`;
  }, [cloneTarget, cloneTab, repo.githubUrl, featureBranch]);

  const handleCopyClone = async () => {
    try {
      await navigator.clipboard.writeText(cloneCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
      toast({ type: 'success', title: 'Clone command copied!', message: 'Ready to run in your terminal.' });
    } catch {
      toast({ type: 'error', title: 'Copy failed' });
    }
  };

  const handleFork = async () => {
    if (!ghAuth.connected) {
      onRequireAuth();
      return;
    }
    setIsForking(true);
    try {
      const res = await fetch('/api/github/oss', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'fork',
          owner: repo.owner,
          repo: repo.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Fork Failed', message: data.error });
        return;
      }
      setForkDetails(data.fork);
      toast({
        type: 'success',
        title: data.alreadyExisted ? 'Repository Ready!' : `Forked to ${data.fork.fullName}`,
        message: 'You can now clone, edit files, commit to a branch, and raise a Pull Request.',
      });
    } catch {
      toast({ type: 'error', title: 'Failed to fork repository' });
    } finally {
      setIsForking(false);
    }
  };

  const handleSyncFork = async () => {
    if (!forkDetails) return;
    setIsSyncing(true);
    try {
      const res = await fetch('/api/github/oss', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'sync_fork',
          owner: repo.owner,
          repo: repo.name,
          forkOwner: forkDetails.owner,
          branch: forkDetails.defaultBranch,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'warning', title: 'Sync Notice', message: data.error });
        return;
      }
      toast({ type: 'success', title: 'Fork Synced', message: data.message });
      loadRepositoryData();
    } catch {
      toast({ type: 'error', title: 'Failed to sync fork' });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateNewFile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFilePath.trim().replace(/^\/+/, '');
    if (!clean || clean.includes('..')) {
      toast({ type: 'error', title: 'Enter a valid relative file path (e.g. docs/notes.md)' });
      return;
    }
    if (!files.some((f) => f.path === clean)) {
      setFiles((prev) => [{ path: clean, sha: 'new', size: 0 }, ...prev]);
    }
    setDrafts((prev) => ({
      ...prev,
      [clean]: prev[clean] || {
        path: clean,
        originalContent: '',
        editedContent: '',
        isNew: true,
      },
    }));
    setActiveFilePath(clean);
    setEditorMode('edit');
    setNewFilePath('');
    setShowNewFileInput(false);
  };

  const handleCommitAndPush = async () => {
    if (!ghAuth.connected) {
      onRequireAuth();
      return;
    }
    if (!forkDetails) {
      toast({ type: 'warning', title: 'Fork First', message: 'Fork the repository first (Step 1) before pushing commits.' });
      return;
    }
    if (modifiedFiles.length === 0) {
      toast({ type: 'warning', title: 'No File Changes', message: 'Edit an existing file or create a new file first.' });
      return;
    }
    const cleanMsg = commitMessage.trim() || `chore: update ${modifiedFiles.map((f) => f.path).join(', ')}`;
    const cleanBranch = featureBranch.trim();
    if (!cleanBranch) {
      toast({ type: 'error', title: 'Feature branch name is required' });
      return;
    }

    setIsCommitting(true);
    try {
      const res = await fetch('/api/github/oss', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'commit_files',
          owner: repo.owner,
          repo: repo.name,
          forkOwner: forkDetails.owner,
          baseBranch: liveRepo?.defaultBranch || forkDetails.defaultBranch || 'main',
          targetBranch: cleanBranch,
          commitMessage: cleanMsg,
          files: modifiedFiles.map((f) => ({ path: f.path, content: f.editedContent })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Commit Push Failed', message: data.error });
        return;
      }

      setLastCommitResult({
        sha: data.commitSha,
        branch: data.branch,
        htmlUrl: data.htmlUrl,
      });
      if (!prTitle.trim()) {
        setPrTitle(cleanMsg);
      }
      if (!prBody.trim()) {
        setPrBody(
          `### Summary\n${cleanMsg}\n\n### Files Changed\n${modifiedFiles.map((f) => `- \`${f.path}\``).join('\n')}\n\n_Raised directly from MergeGrid Open Source Hub._`
        );
      }

      toast({
        type: 'success',
        title: `Pushed to ${forkDetails.owner}:${data.branch}`,
        message: `Commit ${String(data.commitSha).slice(0, 7)} created! Ready to raise Pull Request.`,
      });
    } catch {
      toast({ type: 'error', title: 'Failed to push commit to GitHub' });
    } finally {
      setIsCommitting(false);
    }
  };

  const handleRaisePr = async () => {
    if (!ghAuth.connected || !forkDetails) {
      onRequireAuth();
      return;
    }
    const cleanTitle = prTitle.trim();
    if (!cleanTitle) {
      toast({ type: 'error', title: 'Pull Request title is required' });
      return;
    }

    setIsCreatingPr(true);
    try {
      const res = await fetch('/api/github/oss', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'create_pr',
          owner: repo.owner,
          repo: repo.name,
          forkOwner: forkDetails.owner,
          headBranch: featureBranch.trim(),
          baseBranch: liveRepo?.defaultBranch || 'main',
          title: cleanTitle,
          body: prBody.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'PR Creation Failed', message: data.error });
        return;
      }
      setCreatedPr(data.pullRequest);
      setOpenPulls((prev) => [data.pullRequest, ...prev.filter((p) => p.number !== data.pullRequest.number)]);
      toast({
        type: 'success',
        title: `Pull Request #${data.pullRequest.number} Opened!`,
        message: `Successfully raised PR to ${repo.owner}/${repo.name} on GitHub.`,
      });
    } catch {
      toast({ type: 'error', title: 'Network error creating Pull Request' });
    } finally {
      setIsCreatingPr(false);
    }
  };

  const toggleIssueLabel = (label: string) => {
    setIssueLabels((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  const handleRaiseIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ghAuth.connected) {
      onRequireAuth();
      return;
    }
    const cleanTitle = issueTitle.trim();
    if (!cleanTitle) {
      toast({ type: 'error', title: 'Issue title is required' });
      return;
    }

    setIsCreatingIssue(true);
    try {
      const res = await fetch('/api/github/oss', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'create_issue',
          owner: repo.owner,
          repo: repo.name,
          title: cleanTitle,
          body: issueBody.trim(),
          labels: issueLabels,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Could not raise issue', message: data.error });
        return;
      }

      setCreatedIssue(data.issue);
      setOpenIssues((prev) => [data.issue, ...prev]);
      setIssueTitle('');
      setIssueBody('');
      setIssueLabels([]);
      toast({
        type: 'success',
        title: `Issue #${data.issue.number} Created!`,
        message: `Raised directly on ${repo.owner}/${repo.name} on GitHub.`,
      });
    } catch {
      toast({ type: 'error', title: 'Network error raising issue' });
    } finally {
      setIsCreatingIssue(false);
    }
  };

  const handleMergePr = async (prNumber: number) => {
    if (!ghAuth.connected) {
      onRequireAuth();
      return;
    }
    setMergingPrNumber(prNumber);
    try {
      const res = await fetch('/api/github/oss', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          action: 'merge_pr',
          owner: repo.owner,
          repo: repo.name,
          pullNumber: prNumber,
          mergeMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Merge Failed', message: data.error });
        return;
      }
      setOpenPulls((prev) => prev.filter((p) => p.number !== prNumber));
      if (createdPr?.number === prNumber) {
        setCreatedPr((p) => (p ? { ...p, state: 'merged' } : null));
      }
      toast({
        type: 'success',
        title: `PR #${prNumber} Merged on GitHub!`,
        message: data.message,
      });
    } catch {
      toast({ type: 'error', title: 'Failed to merge Pull Request' });
    } finally {
      setMergingPrNumber(null);
    }
  };

  const activeDraft = activeFilePath ? drafts[activeFilePath] : undefined;
  const activeDiffRows = useMemo(() => {
    if (!activeDraft || editorMode !== 'diff') return [];
    return computeSimpleLineDiff(activeDraft.originalContent, activeDraft.editedContent);
  }, [activeDraft, editorMode]);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="rounded-2xl border border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={onExit}
              className="gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              All Repos
            </Button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Github className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                <h1 className="text-lg font-bold text-neutral-900 dark:text-white font-mono">
                  {repo.owner}/{repo.name}
                </h1>
                {liveRepo && (
                  <Badge className="bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/20 font-mono text-[11px]">
                    <GitBranch className="w-3 h-3 mr-1" />
                    {liveRepo.defaultBranch}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                {liveRepo?.description || repo.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {forkDetails ? (
              <>
                <a
                  href={forkDetails.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Fork: {forkDetails.fullName}
                  <ExternalLink className="w-3 h-3" />
                </a>
                {forkDetails.owner.toLowerCase() !== repo.owner.toLowerCase() && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleSyncFork}
                    disabled={isSyncing}
                    className="gap-1.5 text-xs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    Sync Upstream
                  </Button>
                )}
              </>
            ) : (
              <Button
                size="sm"
                onClick={handleFork}
                disabled={isForking}
                className="bg-neutral-900 hover:bg-neutral-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white gap-1.5 text-xs"
              >
                {isForking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GitFork className="w-3.5 h-3.5" />}
                {isForking ? 'Forking on GitHub...' : '1. Fork to My GitHub'}
              </Button>
            )}
          </div>
        </div>

        {/* Direct Clone Bar */}
        <div className="rounded-xl border border-neutral-200 dark:border-[#30363D] bg-neutral-50 dark:bg-[#0D1117] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <Terminal className="w-4 h-4 text-brand-500 shrink-0" />
            <span className="font-semibold text-neutral-700 dark:text-neutral-200">Clone Locally:</span>
            <div className="flex items-center rounded-md border border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-0.5">
              {(['https', 'ssh', 'gh'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCloneTab(mode)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase cursor-pointer ${
                    cloneTab === mode
                      ? 'bg-neutral-900 text-white dark:bg-sky-600'
                      : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex items-center gap-2 min-w-0">
            <code className="flex-1 truncate rounded-md border border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] px-3 py-1.5 text-xs font-mono text-neutral-800 dark:text-emerald-300">
              {cloneCommand}
            </code>
            <Button size="sm" variant="outline" onClick={handleCopyClone} className="shrink-0 gap-1 text-xs">
              {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCmd ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>
      </div>

      {loadError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-300">
          {loadError}
        </div>
      )}

      {/* Section Tabs: Fork/Clone/PR vs Raise Issues */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveSection('code-pr')}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
            activeSection === 'code-pr'
              ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
              : 'border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-[#21262D]'
          }`}
        >
          <GitPullRequest className="w-4 h-4" />
          Fork, Clone, Edit &amp; Pull Requests ({openPulls.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('issues')}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
            activeSection === 'issues'
              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-[#21262D]'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          Raise &amp; View GitHub Issues ({openIssues.length})
        </button>
      </div>

      {activeSection === 'issues' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Raise New Issue Form */}
          <div className="lg:col-span-6 rounded-2xl border border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-emerald-500" />
                Raise an Issue on {repo.owner}/{repo.name}
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Report a bug, request a feature, or propose an enhancement directly on GitHub.
              </p>
            </div>

            <form onSubmit={handleRaiseIssue} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Issue Title
                </label>
                <Input
                  value={issueTitle}
                  onChange={(e) => setIssueTitle(e.target.value)}
                  placeholder="e.g. Bug: dark mode contrast issue on mobile sidebar"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Description / Steps to Reproduce
                </label>
                <textarea
                  rows={5}
                  value={issueBody}
                  onChange={(e) => setIssueBody(e.target.value)}
                  placeholder="Describe the issue, expected behavior, and any relevant context..."
                  className="w-full text-xs border border-neutral-200 dark:border-[#30363D] rounded-lg p-3 bg-white dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1.5">
                  Labels (optional)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['bug', 'enhancement', 'documentation', 'good first issue', 'question'].map((lbl) => {
                    const active = issueLabels.includes(lbl);
                    return (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => toggleIssueLabel(lbl)}
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-mono transition-colors cursor-pointer ${
                          active
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-neutral-200 dark:border-[#30363D] bg-neutral-50 dark:bg-[#0D1117] text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={isCreatingIssue}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold gap-1.5"
                >
                  {isCreatingIssue ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  {isCreatingIssue ? 'Creating Issue...' : 'Raise Issue on GitHub'}
                </Button>

                {createdIssue && (
                  <a
                    href={createdIssue.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    Issue #{createdIssue.number} Opened
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </form>
          </div>

          {/* Open Issues Feed */}
          <div className="lg:col-span-6 rounded-2xl border border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 flex flex-col max-h-[560px]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Open Issues ({openIssues.length})
              </h2>
              <Button size="sm" variant="outline" onClick={loadRepositoryData} className="h-7 px-2 text-xs gap-1">
                <RefreshCw className={`w-3 h-3 ${loadingRepo ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {loadingRepo ? (
                <div className="flex items-center justify-center py-12 text-xs text-neutral-500 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading issues from GitHub...
                </div>
              ) : openIssues.length === 0 ? (
                <p className="text-xs text-neutral-500 py-10 text-center">
                  No open issues yet on {repo.owner}/{repo.name}.
                </p>
              ) : (
                openIssues.map((iss) => (
                  <a
                    key={iss.number}
                    href={iss.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-xl border border-neutral-200 dark:border-[#30363D] bg-neutral-50 dark:bg-[#0D1117] p-3 hover:border-emerald-500/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                        #{iss.number} {iss.title}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                        @{iss.author}
                      </span>
                      {iss.labels.map((lbl) => (
                        <span
                          key={lbl.name}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
                        >
                          {lbl.name}
                        </span>
                      ))}
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Main Split Workspace: File Tree (Left) + Code Editor & PR Console (Right) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Cloned File Tree Explorer */}
        <div className="lg:col-span-4 rounded-2xl border border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-4 flex flex-col max-h-[720px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-sky-500" />
              2. Cloned Files ({files.length})
            </h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowNewFileInput((v) => !v)}
              className="h-7 px-2 text-xs gap-1"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              New File
            </Button>
          </div>

          {showNewFileInput && (
            <form onSubmit={handleCreateNewFile} className="flex gap-1.5 mb-3">
              <Input
                value={newFilePath}
                onChange={(e) => setNewFilePath(e.target.value)}
                placeholder="e.g. docs/fix-guide.md"
                className="h-8 text-xs font-mono"
              />
              <Button type="submit" size="sm" className="h-8 px-3 text-xs">
                Add
              </Button>
            </form>
          )}

          <div className="mb-3">
            <Input
              value={fileSearch}
              onChange={(e) => setFileSearch(e.target.value)}
              placeholder="Filter files by path..."
              icon={<Search className="w-3.5 h-3.5" />}
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {loadingRepo || loadingTree ? (
              <div className="flex items-center justify-center py-12 text-xs text-neutral-500 gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Cloning file tree from GitHub...
              </div>
            ) : filteredFiles.length === 0 ? (
              <p className="text-xs text-neutral-500 py-8 text-center">No matching files found.</p>
            ) : (
              filteredFiles.map((f) => {
                const draft = drafts[f.path];
                const isChanged = Boolean(draft && (draft.isNew || draft.editedContent !== draft.originalContent));
                const isActive = f.path === activeFilePath;
                return (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => setActiveFilePath(f.path)}
                    className={`w-full text-left flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-mono transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/40'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-[#21262D]'
                    }`}
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      {f.path}
                    </span>
                    {isChanged && (
                      <span className="shrink-0 w-2 h-2 rounded-full bg-amber-500" title="Modified" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Code Editor + Commit & PR Flow */}
        <div className="lg:col-span-8 space-y-5">
          {/* File Editor Card */}
          <div className="rounded-2xl border border-neutral-200 dark:border-[#30363D] bg-[#0D1117] text-[#E6EDF3] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] bg-[#161B22] px-4 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-mono text-white truncate">
                  {activeFilePath || 'Select a file to edit'}
                </span>
                {activeDraft && (activeDraft.isNew || activeDraft.editedContent !== activeDraft.originalContent) && (
                  <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30 text-[10px]">
                    {activeDraft.isNew ? 'New File' : 'Modified'}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-md border border-[#30363D] bg-[#0D1117] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setEditorMode('edit')}
                    className={`px-2.5 py-1 rounded cursor-pointer ${
                      editorMode === 'edit' ? 'bg-sky-600 text-white' : 'text-[#8B949E] hover:text-white'
                    }`}
                  >
                    Edit File
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('diff')}
                    className={`px-2.5 py-1 rounded cursor-pointer ${
                      editorMode === 'diff' ? 'bg-sky-600 text-white' : 'text-[#8B949E] hover:text-white'
                    }`}
                  >
                    Diff Preview
                  </button>
                </div>

                {activeDraft && activeDraft.editedContent !== activeDraft.originalContent && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setDrafts((prev) => ({
                        ...prev,
                        [activeDraft.path]: { ...activeDraft, editedContent: activeDraft.originalContent },
                      }))
                    }
                    className="h-7 px-2 text-xs text-[#8B949E] hover:text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1" />
                    Reset
                  </Button>
                )}
              </div>
            </div>

            <div className="h-[340px]">
              {loadingFile ? (
                <div className="h-full flex items-center justify-center text-xs text-[#8B949E] gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading file contents...
                </div>
              ) : !activeDraft ? (
                <div className="h-full flex items-center justify-center text-xs text-[#8B949E]">
                  Pick a file on the left (or create a new file) to make your contribution edits.
                </div>
              ) : editorMode === 'edit' ? (
                <CodeEditor
                  value={activeDraft.editedContent}
                  language={inferEditorLang(activeDraft.path)}
                  resetKey={activeDraft.path}
                  onChange={(val) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [activeDraft.path]: { ...activeDraft, editedContent: val },
                    }))
                  }
                  className="h-full"
                />
              ) : (
                <div className="h-full overflow-y-auto p-3 font-mono text-xs space-y-0.5">
                  {activeDraft.editedContent === activeDraft.originalContent && !activeDraft.isNew ? (
                    <p className="text-[#8B949E] p-4">No unsaved line edits in {activeDraft.path}.</p>
                  ) : (
                    activeDiffRows.map((row, idx) => (
                      <div
                        key={idx}
                        className={`px-2 py-0.5 whitespace-pre-wrap break-all ${
                          row.kind === 'add'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : row.kind === 'del'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'text-[#8B949E]'
                        }`}
                      >
                        <span className="inline-block w-8 select-none opacity-60">{row.lineNo}</span>
                        <span className="inline-block w-4 select-none">
                          {row.kind === 'add' ? '+' : row.kind === 'del' ? '-' : ' '}
                        </span>
                        {row.text}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Commit & Push to Fork -> Raise PR to Upstream GitHub */}
          <div className="rounded-2xl border border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <GitPullRequest className="w-4 h-4 text-emerald-500" />
                3. Commit to Branch &amp; Raise Pull Request Directly to GitHub
              </h2>
              <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/20 font-mono text-[11px]">
                {modifiedFiles.length} modified file(s) staged
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Feature Branch on Fork
                </label>
                <Input
                  value={featureBranch}
                  onChange={(e) => setFeatureBranch(e.target.value)}
                  placeholder="feat/my-contribution"
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Commit Message
                </label>
                <Input
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="fix: improve documentation or edge case"
                  className="text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                onClick={handleCommitAndPush}
                disabled={isCommitting || modifiedFiles.length === 0 || !forkDetails}
                className="bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 text-xs"
              >
                {isCommitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GitCommitHorizontal className="w-3.5 h-3.5" />}
                {isCommitting ? 'Pushing Commit...' : `Commit & Push ${modifiedFiles.length} File(s) to Fork`}
              </Button>

              {lastCommitResult && (
                <a
                  href={lastCommitResult.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-mono text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  Pushed {lastCommitResult.sha.slice(0, 7)} on {lastCommitResult.branch}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* Raise PR Form */}
            <div className="pt-4 border-t border-neutral-200 dark:border-[#30363D] space-y-3">
              <div className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                PR Route: <strong>{forkDetails?.owner || ghAuth.user?.login || 'your-fork'}:{featureBranch}</strong> → <strong>{repo.owner}:{liveRepo?.defaultBranch || 'main'}</strong>
              </div>

              <Input
                value={prTitle}
                onChange={(e) => setPrTitle(e.target.value)}
                placeholder="Pull Request Title (e.g. feat: add helper / fix typo)"
                className="text-sm"
              />

              <textarea
                rows={3}
                value={prBody}
                onChange={(e) => setPrBody(e.target.value)}
                placeholder="Describe your changes for upstream maintainers..."
                className="w-full text-xs border border-neutral-200 dark:border-[#30363D] rounded-lg p-2.5 bg-white dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  onClick={handleRaisePr}
                  disabled={isCreatingPr || !forkDetails}
                  className="bg-sky-600 hover:bg-sky-500 text-white gap-1.5 text-xs font-semibold"
                >
                  {isCreatingPr ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GitPullRequest className="w-3.5 h-3.5" />}
                  {isCreatingPr ? 'Raising PR on GitHub...' : 'Raise Pull Request to Merge'}
                </Button>

                {createdPr && (
                  <a
                    href={createdPr.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-600 dark:text-sky-300"
                  >
                    PR #{createdPr.number} ({createdPr.state})
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {/* Open Pull Requests + Direct Merge Action */}
            {openPulls.length > 0 && (
              <div className="pt-4 border-t border-neutral-200 dark:border-[#30363D] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Open Pull Requests on {repo.owner}/{repo.name}
                  </h3>
                  <select
                    value={mergeMethod}
                    onChange={(e) => setMergeMethod(e.target.value as 'squash' | 'merge' | 'rebase')}
                    className="text-xs rounded-md border border-neutral-200 dark:border-[#30363D] bg-white dark:bg-[#0D1117] px-2 py-1 text-neutral-700 dark:text-neutral-200"
                  >
                    <option value="squash">Squash &amp; Merge</option>
                    <option value="merge">Create Merge Commit</option>
                    <option value="rebase">Rebase &amp; Merge</option>
                  </select>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {openPulls.map((pr) => (
                    <div
                      key={pr.number}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200 dark:border-[#30363D] bg-neutral-50 dark:bg-[#0D1117] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <a
                          href={pr.htmlUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-neutral-900 dark:text-white hover:text-sky-500 inline-flex items-center gap-1"
                        >
                          #{pr.number} {pr.title}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                          by @{pr.author} • {pr.headLabel} → {pr.baseRef}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={mergingPrNumber === pr.number}
                        onClick={() => handleMergePr(pr.number)}
                        className="h-7 px-2.5 text-[11px] gap-1 border-purple-500/40 text-purple-600 dark:text-purple-300 hover:bg-purple-500/10"
                      >
                        {mergingPrNumber === pr.number ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <GitMerge className="w-3 h-3" />
                        )}
                        Merge PR
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
