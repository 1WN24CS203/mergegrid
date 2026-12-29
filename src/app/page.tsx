'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Play, CheckCircle2, XCircle, Loader2, Terminal } from 'lucide-react';
import { CodeEditor } from '@/components/ui/code-editor';
import { ThemeToggle } from '@/components/theme/theme-provider';
import { curatedProblemsCatalog } from '@/lib/problems-data';
import type { JudgeResponse, JudgeTestCaseOutcome } from '@/lib/judge-specs';

const HERO_STARTER = `// Fixed sample problem: Two Sum (runs in real server node:vm sandbox)
var twoSum = function(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
};`;

const RAIL_PROBLEMS = curatedProblemsCatalog.slice(0, 6);
const INTRO_STORAGE_KEY = 'mg_hero_intro_seen';

export default function LandingPage() {
  const [liveCount, setLiveCount] = useState<number | null>(null);
  const [recentSolvers, setRecentSolvers] = useState<number | null>(null);
  const [playIntro, setPlayIntro] = useState(false);

  const [code, setCode] = useState(HERO_STARTER);
  const [running, setRunning] = useState(false);
  const [judgeError, setJudgeError] = useState<string | null>(null);
  const [judgeResult, setJudgeResult] = useState<JudgeResponse | null>(null);
  const [revealedCases, setRevealedCases] = useState<JudgeTestCaseOutcome[]>([]);

  // Once-per-session, reduced-motion-safe arrival animation for decorative display word ONLY
  useEffect(() => {
    try {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      if (sessionStorage.getItem(INTRO_STORAGE_KEY) === '1') return;
      sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
      setPlayIntro(true);
    } catch {
      // Ignore storage / matchMedia restrictions
    }
  }, []);

  useEffect(() => {
    let active = true;
    const loadSignals = () => {
      fetch('/api/stats/problems')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && d && typeof d.total === 'number') setLiveCount(d.total);
        })
        .catch((err) => console.warn('[landing] Failed loading problem count:', err));

      fetch('/api/stats/presence')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && d && d.available && typeof d.recentDevelopersLastHour === 'number') {
            setRecentSolvers(d.recentDevelopersLastHour);
          }
        })
        .catch((err) => console.warn('[landing] Failed loading presence count:', err));
    };

    loadSignals();
    const interval = setInterval(loadSignals, 60_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const handleRunHeroSample = async () => {
    if (running) return;
    setRunning(true);
    setJudgeError(null);
    setJudgeResult(null);
    setRevealedCases([]);

    try {
      const res = await fetch('/api/judge/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setJudgeError(data?.error || `Execution returned HTTP ${res.status}.`);
        return;
      }

      const typed = data as JudgeResponse;
      setJudgeResult(typed);

      const cases = typed.testResults ?? [];
      cases.forEach((tc, idx) => {
        setTimeout(() => {
          setRevealedCases((prev) => [...prev, tc]);
        }, idx * 140);
      });
    } catch (err) {
      setJudgeError(err instanceof Error ? err.message : 'Unable to reach /api/judge/demo.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)] font-sans">
      {/* Giant rotated decorative display word — strictly non-interactive background */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0 flex items-center justify-center"
      >
        <span
          className={`mg-intro-word font-black uppercase tracking-[-0.06em] whitespace-nowrap text-[clamp(8rem,22vw,20rem)] leading-none text-[var(--text)] ${
            playIntro ? 'mg-intro-word-animate' : ''
          }`}
        >
          MERGEGRID
        </span>
      </div>

      {/* Left Vertical Edge Navigation (desktop) */}
      <aside
        aria-label="Primary vertical navigation"
        className="hidden xl:flex fixed left-0 top-0 bottom-0 z-30 w-12 flex-col items-center justify-between py-6 border-r border-[var(--border)] bg-[var(--bg)]"
      >
        <Link href="/" className="flex items-center justify-center" aria-label="MergeGrid Home">
          <img src="/logo.png" alt="" className="w-6 h-6 object-contain" />
        </Link>

        <nav className="flex flex-col items-center gap-7">
          {[
            { href: '/problems', label: 'Problems' },
            { href: '/contests', label: 'Contests' },
            { href: '/courses', label: 'Courses' },
            { href: '/leaderboard', label: 'Board' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="[writing-mode:vertical-rl] rotate-180 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <ThemeToggle />
      </aside>

      {/* Right Vertical Problem Rail (desktop, backed by real curated problems) */}
      <aside
        aria-label="Sample problem rail"
        className="hidden xl:flex fixed right-0 top-0 bottom-0 z-30 w-56 flex-col border-l border-[var(--border)] bg-[var(--surface)]"
      >
        <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border)]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Live Index
          </span>
          <span className="font-mono text-[10px] text-[var(--text-subtle)]">
            {liveCount !== null ? `${liveCount} Qs` : 'Arena'}
          </span>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border)]">
          {RAIL_PROBLEMS.map((p, idx) => (
            <Link
              key={p.id}
              href={`/problems?q=${encodeURIComponent(p.title)}`}
              className="block px-4 py-3.5 hover:bg-[var(--surface-muted)] transition-colors"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-subtle)] mb-1">
                <span>{String(idx + 1).padStart(2, '0')}</span>
                <span>{p.difficulty}</span>
              </div>
              <div className="text-xs font-semibold text-[var(--text)] truncate">{p.title}</div>
              <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{p.category}</div>
            </Link>
          ))}
        </div>
        <Link
          href="/problems"
          className="px-4 py-3 border-t border-[var(--border)] font-mono text-[11px] uppercase tracking-wider text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-between"
        >
          <span>Full Problem Grid</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </aside>

      {/* Main Content Shell (inset to clear vertical rails on xl) */}
      <div className="relative z-10 xl:pl-12 xl:pr-56 min-h-screen flex flex-col">
        {/* Top Bar — monochrome, hairline border */}
        <header className="sticky top-0 z-20 bg-[var(--bg)] border-b border-[var(--border)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <img src="/logo.png" alt="MergeGrid Logo" className="w-6 h-6 object-contain" />
              <span className="text-sm font-bold tracking-tight uppercase text-[var(--text)]">
                MergeGrid
              </span>
            </Link>

            <nav className="hidden md:flex xl:hidden items-center gap-6 text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              <Link href="/problems" className="hover:text-[var(--text)]">Problems</Link>
              <Link href="/contests" className="hover:text-[var(--text)]">Contests</Link>
              <Link href="/courses" className="hover:text-[var(--text)]">Courses</Link>
              <Link href="/leaderboard" className="hover:text-[var(--text)]">Leaderboard</Link>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <div className="xl:hidden">
                <ThemeToggle />
              </div>
              <Link
                href="/login"
                className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text)] px-2.5 py-1.5"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="text-xs font-semibold rounded-[6px] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-muted)] px-3 py-1.5"
              >
                Create account
              </Link>
            </div>
          </div>
        </header>

        {/* Cinematic Two-Tier Hero + Real Live Judge Panel */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 lg:py-14 space-y-10">
          {/* Oversized Two-Tier Headline backed cleanly on paper */}
          <section className="space-y-5">
            <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-1 bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-muted)]">
              {liveCount !== null ? (
                <span>
                  <strong className="text-[var(--text)]">{liveCount}</strong> problems indexed
                </span>
              ) : (
                <span>Public problem arena</span>
              )}
              {recentSolvers !== null && (
                <span className="inline-flex items-center gap-1.5 border-l border-[var(--border)] pl-3">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--text)] mg-live-dot" />
                  <strong className="text-[var(--text)]">{recentSolvers}</strong> solved last hour
                </span>
              )}
              <span className="border-l border-[var(--border)] pl-3 text-[var(--text-subtle)]">
                Server node:vm judge
              </span>
            </div>

            <div className="bg-[var(--bg)]/85 inline-block pr-4">
              <h1 className="tracking-[-0.045em] leading-[0.94] uppercase">
                <span className="block text-[clamp(2.9rem,7.2vw,6.1rem)] font-black text-[var(--text)]">
                  Write. Judge.
                </span>
                <span className="block text-[clamp(2rem,4.9vw,4.1rem)] font-light text-[var(--text-muted)] mt-1">
                  Climb the board.
                </span>
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5 pt-1">
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl leading-relaxed bg-[var(--bg)]/85">
                Public coding arena with a real server-backed judge, scenario-wrapped contests,
                and Realtime leaderboard rankings. Zero fake screenshots, zero unsigned demo bypass.
              </p>

              {/* THE SINGLE ACCENT ELEMENT ON THE LANDING PAGE */}
              <Link
                href="/problems"
                className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-bold text-sm"
              >
                Solve a problem <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          {/* Real Live Code-Execution Panel — Solid Surface Backing */}
          <section
            aria-label="Live server judge sample"
            className="border border-[var(--border)] bg-[var(--surface)]"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface-muted)]">
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)] min-w-0">
                <Terminal className="w-3.5 h-3.5 text-[var(--text)] shrink-0" />
                <span className="text-[var(--text)] font-semibold">two-sum.js</span>
                <span className="hidden sm:inline text-[var(--text-subtle)]">·</span>
                <span className="hidden sm:inline truncate text-[var(--text-subtle)]">
                  POST /api/judge/demo (real node:vm run)
                </span>
              </div>
              <button
                type="button"
                onClick={handleRunHeroSample}
                disabled={running}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] bg-[var(--text)] hover:opacity-90 disabled:opacity-60 text-[var(--bg)] text-xs font-bold cursor-pointer shrink-0"
              >
                {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Running…' : 'Run Sample'}
              </button>
            </div>

            <div className="h-[250px]">
              <CodeEditor
                value={code}
                onChange={(val) => setCode(val)}
                language="javascript"
              />
            </div>

            {/* Real Judge Output Strip (0px radius grid) */}
            <div className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-mono text-xs min-h-[88px]">
              {!running && !judgeError && !judgeResult && (
                <div className="text-[var(--text-muted)]">
                  Click <strong className="text-[var(--text)]">Run Sample</strong> to execute your code inside our server sandbox and inspect real test verdicts and runtimes.
                </div>
              )}

              {running && (
                <div className="text-[var(--text-muted)] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--text)]" />
                  Evaluating inside server node:vm sandbox…
                </div>
              )}

              {judgeError && (
                <div className="text-[var(--mg-fail)]">{judgeError}</div>
              )}

              {judgeResult && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                    <span
                      className={
                        judgeResult.status === 'success'
                          ? 'text-[var(--mg-pass)] font-bold'
                          : 'text-[var(--mg-fail)] font-bold'
                      }
                    >
                      {judgeResult.verdict} · {judgeResult.passedCount}/{judgeResult.totalCount} cases
                    </span>
                    {judgeResult.runtime && (
                      <span className="text-[var(--text-muted)]">{judgeResult.runtime}</span>
                    )}
                  </div>

                  {judgeResult.errorDetails && (
                    <div className="text-[var(--mg-fail)] text-[11px]">
                      {judgeResult.errorDetails.message}
                    </div>
                  )}

                  {revealedCases.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      {revealedCases.map((tc) => (
                        <div
                          key={tc.id}
                          className={`mg-verdict-snap border px-2.5 py-2 text-[11px] rounded-none ${
                            tc.passed
                              ? 'border-[var(--mg-pass)]/40 bg-[var(--mg-pass-tint)] text-[var(--mg-pass)]'
                              : 'border-[var(--mg-fail)]/40 bg-[var(--mg-fail-tint)] text-[var(--mg-fail)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 font-bold">
                            <span className="inline-flex items-center gap-1">
                              {tc.passed ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <XCircle className="w-3 h-3" />
                              )}
                              {tc.name}
                            </span>
                            <span className="text-[var(--text-muted)] font-normal">{tc.runtimeMs}ms</span>
                          </div>
                          {tc.actual !== undefined && (
                            <div className="text-[var(--text-muted)] truncate mt-0.5">
                              out: {tc.actual}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Flat Hairline Specification Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)] text-xs">
            {[
              { label: 'Contests', desc: 'Ticking live countdowns and full-length interview scenarios.' },
              { label: 'Leaderboard', desc: 'Supabase Realtime row reordering via FLIP transitions.' },
              { label: 'Micro Courses', desc: 'DSA, BMSCE Competitive Coding, GATE CSE & Aptitude.' },
              { label: 'Security', desc: 'Strict PostgreSQL RLS with server-enforced judge limits.' },
            ].map((spec) => (
              <div key={spec.label} className="p-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                  {spec.label}
                </div>
                <div className="text-[var(--text)] mt-1 leading-relaxed">{spec.desc}</div>
              </div>
            ))}
          </section>
        </main>

        {/* Flat Hairline Footer */}
        <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[var(--text-muted)]">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="MergeGrid Logo" className="w-4 h-4 object-contain" />
              <span className="text-[var(--text)] font-bold">MergeGrid</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/problems" className="hover:text-[var(--text)]">Problems</Link>
              <Link href="/login" className="hover:text-[var(--text)]">Sign in</Link>
              <Link href="/register" className="hover:text-[var(--text)]">Register</Link>
              <Link href="/terms" className="hover:text-[var(--text)]">Terms (Draft)</Link>
              <Link href="/privacy" className="hover:text-[var(--text)]">Privacy (Draft)</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
