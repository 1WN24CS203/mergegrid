'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GitFork,
  GitPullRequest,
  KeyRound,
  Loader2,
  LogOut,
  Search,
  Star,
} from 'lucide-react';
import { Github } from '@/components/ui/icons';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import {
  GitHubAuthInfo,
  GitHubOssWorkspace,
} from '@/components/oss/github-oss-workspace';

interface Repo {
  id: string;
  name: string;
  owner: string;
  description: string;
  stars: number;
  forks: number;
  openIssues: number;
  language: string;
  topics: string[];
  goodFirstIssues: number;
  githubUrl: string;
}

const defaultRepos: Repo[] = [
  {
    id: 'r-1',
    name: 'mergegrid',
    owner: '1WN24CS203',
    description: 'The all-in-one developer collaboration & competition platform built with Next.js & Supabase.',
    stars: 1,
    forks: 0,
    openIssues: 0,
    language: 'TypeScript',
    topics: ['NextJS', 'Supabase', 'Tailwind', 'Competitive-Coding'],
    goodFirstIssues: 0,
    githubUrl: 'https://github.com/1WN24CS203/mergegrid',
  },
];

function parseGitHubRepoUrl(rawUrl: string): { owner: string; name: string } | null {
  try {
    const cleaned = rawUrl.trim().replace(/\.git$/, '');
    const match = cleaned.match(/github\.com\/([^/\s]+)\/([^/\s?#]+)/i);
    if (match) return { owner: match[1], name: match[2] };
    const short = cleaned.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
    if (short) return { owner: short[1], name: short[2] };
  } catch {
    // Ignore
  }
  return null;
}

export default function OpenSourcePage() {
  const [repos, setRepos] = useState<Repo[]>(defaultRepos);
  const [search, setSearch] = useState('');
  const [selectedLang, setSelectedLang] = useState('All');

  const [ghAuth, setGhAuth] = useState<GitHubAuthInfo>({ connected: false, user: null, scopes: [] });
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [patInput, setPatInput] = useState('');
  const [savingPat, setSavingPat] = useState(false);
  const [oauthConnecting, setOauthConnecting] = useState(false);

  const [activeWorkspaceRepo, setActiveWorkspaceRepo] = useState<Repo | null>(null);
  const [workspaceSection, setWorkspaceSection] = useState<'code-pr' | 'issues'>('code-pr');
  const [copiedRepoId, setCopiedRepoId] = useState<string | null>(null);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [repoName, setRepoName] = useState('');
  const [repoOwner, setRepoOwner] = useState('');
  const [repoDesc, setRepoDesc] = useState('');
  const [repoLang, setRepoLang] = useState('TypeScript');
  const [repoUrl, setRepoUrl] = useState('');
  const [submittingRepo, setSubmittingRepo] = useState(false);

  const { toast } = useToast();

  const refreshGitHubAuth = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch('/api/github/oss?action=status', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.connected) {
        setGhAuth({
          connected: true,
          user: data.user,
          scopes: Array.isArray(data.scopes) ? data.scopes : [],
        });
      } else {
        setGhAuth({ connected: false, user: null, scopes: [] });
      }
    } catch {
      // Ignore network failure
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('mergegrid_repos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setRepos(parsed);
      }
    } catch {
      // Ignore
    }
    refreshGitHubAuth();
  }, [refreshGitHubAuth]);

  const handleConnectGitHubOAuth = async () => {
    setOauthConnecting(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          scopes: 'public_repo read:user',
          redirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent('/opensource')}`,
        },
      });
      if (error) {
        toast({ type: 'error', title: 'GitHub OAuth Error', message: error.message });
        setOauthConnecting(false);
      } else if (data?.url) {
        window.location.href = data.url;
      } else {
        setOauthConnecting(false);
      }
    } catch {
      toast({ type: 'error', title: 'Unable to start GitHub OAuth' });
      setOauthConnecting(false);
    }
  };

  const handleSavePat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patInput.trim()) return;
    setSavingPat(true);
    try {
      const res = await fetch('/api/github/oss', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_token', token: patInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Invalid GitHub Token', message: data.error });
        return;
      }
      setGhAuth({
        connected: true,
        user: data.user,
        scopes: Array.isArray(data.scopes) ? data.scopes : [],
      });
      setPatInput('');
      setShowAuthModal(false);
      toast({
        type: 'success',
        title: `Connected as @${data.user.login}`,
        message: 'You can now fork, push commits, and raise Pull Requests directly to GitHub.',
      });
    } catch {
      toast({ type: 'error', title: 'Failed to validate GitHub token' });
    } finally {
      setSavingPat(false);
    }
  };

  const handleDisconnectGitHub = async () => {
    try {
      await fetch('/api/github/oss', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear_token' }),
      });
      setGhAuth({ connected: false, user: null, scopes: [] });
      toast({ type: 'info', title: 'GitHub disconnected' });
    } catch {
      // Ignore
    }
  };

  const handleRepoUrlChange = (val: string) => {
    setRepoUrl(val);
    const parsed = parseGitHubRepoUrl(val);
    if (parsed) {
      if (!repoOwner.trim()) setRepoOwner(parsed.owner);
      if (!repoName.trim()) setRepoName(parsed.name);
    }
  };

  const handleAddRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedFromUrl = parseGitHubRepoUrl(repoUrl);
    const finalOwner = (repoOwner.trim() || parsedFromUrl?.owner || '').trim();
    const finalName = (repoName.trim() || parsedFromUrl?.name || '').trim();

    if (!finalOwner || !finalName) {
      toast({ type: 'error', title: 'Provide a valid GitHub Owner & Repository Name or URL' });
      return;
    }

    setSubmittingRepo(true);
    let fetchedMeta: any = null;
    try {
      const res = await fetch(
        `/api/github/oss?action=repo&owner=${encodeURIComponent(finalOwner)}&repo=${encodeURIComponent(finalName)}`
      );
      if (res.ok) {
        const payload = await res.json();
        fetchedMeta = payload.repository;
      }
    } catch {
      // Ignore if offline or private
    }

    const newRepo: Repo = {
      id: `r-${Date.now()}`,
      name: fetchedMeta?.name || finalName,
      owner: fetchedMeta?.owner || finalOwner,
      description:
        repoDesc.trim() ||
        fetchedMeta?.description ||
        'Open source developer project seeking contributors.',
      stars: fetchedMeta?.stars ?? 0,
      forks: fetchedMeta?.forks ?? 0,
      openIssues: fetchedMeta?.openIssues ?? 0,
      language: fetchedMeta?.language || repoLang,
      topics:
        Array.isArray(fetchedMeta?.topics) && fetchedMeta.topics.length > 0
          ? fetchedMeta.topics.slice(0, 6)
          : [repoLang, 'OpenSource'],
      goodFirstIssues: fetchedMeta?.openIssues ?? 0,
      githubUrl: fetchedMeta?.htmlUrl || repoUrl.trim() || `https://github.com/${finalOwner}/${finalName}`,
    };

    const updated = [newRepo, ...repos.filter((r) => !(r.owner === newRepo.owner && r.name === newRepo.name))];
    setRepos(updated);
    try {
      localStorage.setItem('mergegrid_repos', JSON.stringify(updated));
    } catch {
      // Ignore
    }

    setRepoName('');
    setRepoOwner('');
    setRepoDesc('');
    setRepoUrl('');
    setSubmittingRepo(false);
    setShowSubmitModal(false);
    toast({ type: 'success', title: `Added ${newRepo.owner}/${newRepo.name} to Open Source Hub!` });
  };

  const handleCopyQuickClone = async (repo: Repo) => {
    const cmd = `git clone https://github.com/${repo.owner}/${repo.name}.git`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedRepoId(repo.id);
      setTimeout(() => setCopiedRepoId(null), 1600);
      toast({ type: 'success', title: 'Clone command copied!', message: cmd });
    } catch {
      toast({ type: 'error', title: 'Copy failed' });
    }
  };

  if (activeWorkspaceRepo) {
    return (
      <>
        <GitHubOssWorkspace
          repo={activeWorkspaceRepo}
          ghAuth={ghAuth}
          initialSection={workspaceSection}
          onExit={() => setActiveWorkspaceRepo(null)}
          onRequireAuth={() => setShowAuthModal(true)}
        />
        {showAuthModal && (
          <GitHubConnectModal
            patInput={patInput}
            setPatInput={setPatInput}
            savingPat={savingPat}
            oauthConnecting={oauthConnecting}
            onConnectOAuth={handleConnectGitHubOAuth}
            onSavePat={handleSavePat}
            onClose={() => setShowAuthModal(false)}
          />
        )}
      </>
    );
  }

  const filtered = repos.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.owner.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase());
    const matchesLang = selectedLang === 'All' || r.language === selectedLang;
    return matchesSearch && matchesLang;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)] mb-1">
            Open Source Hub
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
            Open Source
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Fork, clone, edit files, and raise Pull Requests directly from MergeGrid to GitHub.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Github className="w-4 h-4" />}
            onClick={() => setShowAuthModal(true)}
          >
            {ghAuth.connected && ghAuth.user ? `@${ghAuth.user.login}` : 'Connect GitHub'}
          </Button>
          {/* Single --accent button on /opensource */}
          <Button
            variant="primary"
            size="sm"
            icon={<Github className="w-4 h-4" />}
            onClick={() => setShowSubmitModal(true)}
          >
            Add Repository
          </Button>
        </div>
      </div>

      {/* GitHub Auth Status Banner */}
      <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-[var(--border)] bg-[var(--surface)]">
        {checkingAuth ? (
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
            <Loader2 className="w-4 h-4 animate-spin" /> Checking GitHub connection...
          </div>
        ) : ghAuth.connected && ghAuth.user ? (
          <>
            <div className="flex items-center gap-3">
              {ghAuth.user.avatarUrl ? (
                <img
                  src={ghAuth.user.avatarUrl}
                  alt={ghAuth.user.login}
                  className="w-9 h-9 border border-[var(--border-strong)]"
                />
              ) : (
                <div className="w-9 h-9 bg-[var(--surface-muted)] border border-[var(--border-strong)] text-[var(--text)] flex items-center justify-center">
                  <Github className="w-4 h-4" />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--text)]">
                  <span>Connected as @{ghAuth.user.login}</span>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 border border-[var(--diff-easy-border)] bg-[var(--diff-easy-bg)] text-[var(--diff-easy)]">
                    Connected
                  </span>
                </div>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  {ghAuth.scopes.length ? `Scopes: ${ghAuth.scopes.join(', ')}` : 'Fine-grained / OAuth token active'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowAuthModal(true)} className="text-xs">
                Switch Token
              </Button>
              <Button size="sm" variant="ghost" onClick={handleDisconnectGitHub} className="text-xs text-[var(--mg-fail)] gap-1">
                <LogOut className="w-3.5 h-3.5" /> Disconnect
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text)]">
                <Github className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">
                  Connect GitHub to Fork, Push Branches &amp; Raise PRs
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Authorize via GitHub OAuth (public_repo) or a Personal Access Token.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleConnectGitHubOAuth}
                disabled={oauthConnecting}
                className="text-xs gap-1.5"
              >
                <Github className="w-3.5 h-3.5" />
                {oauthConnecting ? 'Redirecting...' : 'Authorize via GitHub'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAuthModal(true)}
                className="text-xs gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Use Token (PAT)
              </Button>
            </div>
          </>
        )}
      </Card>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search open source projects, owners, languages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {['All', 'TypeScript', 'Python', 'Go', 'Rust', 'JavaScript'].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setSelectedLang(lang)}
              className={`px-3 py-2 font-mono text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                selectedLang === lang
                  ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--text)] font-bold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Repositories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((repo) => (
          <Card key={repo.id} className="p-5 flex flex-col justify-between border-[var(--border)] bg-[var(--surface)]">
            <div>
              <div className="flex items-center justify-between mb-2 font-mono text-[11px] text-[var(--text-subtle)]">
                <span>{repo.owner} /</span>
                <span>{repo.goodFirstIssues} open issues</span>
              </div>
              <h3 className="font-display text-lg uppercase text-[var(--text)]">
                {repo.name}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed line-clamp-2">
                {repo.description}
              </p>

              <div className="mt-3 font-mono text-[11px] text-[var(--text-subtle)]">
                {repo.topics.join(' · ')}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] font-mono">
                <span>{repo.language}</span>
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5" /> {repo.stars}
                </span>
                <span className="flex items-center gap-1">
                  <GitFork className="w-3.5 h-3.5" /> {repo.forks}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyQuickClone(repo)}
                  className="h-8 px-2.5 text-xs gap-1"
                  title="Copy git clone command"
                >
                  {copiedRepoId === repo.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Clone
                </Button>
                <a
                  href={repo.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--border-strong)] text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setWorkspaceSection('issues');
                    setActiveWorkspaceRepo(repo);
                  }}
                  className="h-8 px-2.5 text-xs gap-1"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  Issue
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setWorkspaceSection('code-pr');
                    setActiveWorkspaceRepo(repo);
                  }}
                  className="h-8 px-2.5 text-xs font-semibold gap-1.5"
                >
                  <GitPullRequest className="w-3.5 h-3.5" />
                  Fork &amp; PR
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] border border-[var(--border-strong)] max-w-lg w-full p-6 space-y-4">
            <h3 className="font-display text-base uppercase text-[var(--text)]">
              Add GitHub Repository
            </h3>
            <form onSubmit={handleAddRepo} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text)] block mb-1">
                  GitHub Repository URL
                </label>
                <Input
                  placeholder="https://github.com/owner/repository"
                  value={repoUrl}
                  onChange={(e) => handleRepoUrlChange(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text)] block mb-1">
                    Owner / Organization
                  </label>
                  <Input
                    placeholder="e.g. 1WN24CS203"
                    value={repoOwner}
                    onChange={(e) => setRepoOwner(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text)] block mb-1">
                    Repository Name
                  </label>
                  <Input
                    placeholder="e.g. mergegrid"
                    value={repoName}
                    onChange={(e) => setRepoName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text)] block mb-1">
                  Description (optional — auto-fetched from GitHub)
                </label>
                <textarea
                  rows={2}
                  placeholder="Explain what the repository does..."
                  value={repoDesc}
                  onChange={(e) => setRepoDesc(e.target.value)}
                  className="w-full text-sm border border-[var(--border-strong)] rounded-[6px] p-2.5 bg-[var(--bg)] text-[var(--text)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text)] block mb-1">
                  Primary Language
                </label>
                <select
                  value={repoLang}
                  onChange={(e) => setRepoLang(e.target.value)}
                  className="w-full text-sm border border-[var(--border-strong)] rounded-[6px] p-2.5 bg-[var(--bg)] text-[var(--text)]"
                >
                  <option value="TypeScript">TypeScript</option>
                  <option value="Python">Python</option>
                  <option value="Go">Go</option>
                  <option value="Rust">Rust</option>
                  <option value="JavaScript">JavaScript</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowSubmitModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={submittingRepo}>
                  {submittingRepo ? 'Fetching Metadata...' : 'Add Repository'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAuthModal && (
        <GitHubConnectModal
          patInput={patInput}
          setPatInput={setPatInput}
          savingPat={savingPat}
          oauthConnecting={oauthConnecting}
          onConnectOAuth={handleConnectGitHubOAuth}
          onSavePat={handleSavePat}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
}

function GitHubConnectModal({
  patInput,
  setPatInput,
  savingPat,
  oauthConnecting,
  onConnectOAuth,
  onSavePat,
  onClose,
}: {
  patInput: string;
  setPatInput: (val: string) => void;
  savingPat: boolean;
  oauthConnecting: boolean;
  onConnectOAuth: () => void;
  onSavePat: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[var(--surface)] border border-[var(--border-strong)] max-w-md w-full p-6 space-y-5">
        <div>
          <h3 className="font-display text-base uppercase text-[var(--text)] flex items-center gap-2">
            <Github className="w-5 h-5" />
            Connect GitHub
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Required to create forks, push commits, and open Pull Requests directly on GitHub.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={onConnectOAuth}
          disabled={oauthConnecting}
          className="w-full gap-2"
        >
          <Github className="w-4 h-4" />
          {oauthConnecting ? 'Redirecting to GitHub...' : 'Authorize with GitHub OAuth'}
        </Button>

        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-[var(--border)]" />
          <span className="bg-[var(--surface)] px-2 font-mono text-[10px] text-[var(--text-subtle)] uppercase tracking-wider shrink-0">
            or PAT
          </span>
          <div className="w-full border-t border-[var(--border)]" />
        </div>

        <form onSubmit={onSavePat} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-[var(--text)] block mb-1">
              GitHub Personal Access Token (public_repo / repo)
            </label>
            <Input
              type="password"
              value={patInput}
              onChange={(e) => setPatInput(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="font-mono text-xs"
              required
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="outline" disabled={savingPat}>
              {savingPat ? 'Verifying...' : 'Verify & Connect'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
