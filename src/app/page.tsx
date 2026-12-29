'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Play, CheckCircle2, XCircle, Loader2, Terminal } from 'lucide-react';
import { CodeEditor } from '@/components/ui/code-editor';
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

export default function LandingPage() {
  const [liveCount, setLiveCount] = useState<number | null>(null);
  const [recentSolvers, setRecentSolvers] = useState<number | null>(null);

  const [code, setCode] = useState(HERO_STARTER);
  const [running, setRunning] = useState(false);
  const [judgeError, setJudgeError] = useState<string | null>(null);
  const [judgeResult, setJudgeResult] = useState<JudgeResponse | null>(null);
  const [revealedCases, setRevealedCases] = useState<JudgeTestCaseOutcome[]>([]);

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

      // Reveal each real returned test case sequentially (instant color snap, not a fade)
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
    <div className="min-h-screen bg-[#0D0E10] text-[#F3F2EE] font-sans">
      {/* Hairline Header — no backdrop blur blobs */}
      <header className="sticky top-0 z-40 bg-[#0D0E10] border-b border-[#252930]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo.png" alt="MergeGrid Logo" className="w-7 h-7 object-contain" />
            <span className="text-base font-bold tracking-tight text-[#F3F2EE]">
              Merge<span className="text-[#FF6230]">Grid</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-mono uppercase tracking-wider text-[#A6A8AD]">
            <Link href="/problems" className="hover:text-[#F3F2EE]">
              Problems
            </Link>
            <Link href="/contests" className="hover:text-[#F3F2EE]">
              Contests
            </Link>
            <Link href="/courses" className="hover:text-[#F3F2EE]">
              Courses
            </Link>
            <Link href="/leaderboard" className="hover:text-[#F3F2EE]">
              Leaderboard
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/login"
              className="text-xs font-mono text-[#A6A8AD] hover:text-[#F3F2EE] px-2.5 py-1.5"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="text-xs font-semibold rounded-[6px] border border-[#373C46] text-[#F3F2EE] hover:border-[#FF6230] px-3 py-1.5"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero: Left statement + single CTA, Right REAL live judge panel */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Real signal strip — only shows DB values when actually available */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-mono text-[#A6A8AD] border-l-2 border-[#FF6230] pl-3">
              {liveCount !== null && (
                <span>
                  <strong className="text-[#F3F2EE]">{liveCount}</strong> problems indexed
                </span>
              )}
              {recentSolvers !== null && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FF6230] mg-live-dot" />
                  <strong className="text-[#F3F2EE]">{recentSolvers}</strong> solved in the last hour
                </span>
              )}
              {liveCount === null && recentSolvers === null && (
                <span>Public problem arena · Server-backed judge</span>
              )}
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F3F2EE] leading-[1.08]">
              Write code.
              <br />
              Run real judges.
              <br />
              <span className="text-[#FF6230]">Climb the board.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#A6A8AD] leading-relaxed">
              No fake hero screenshots and no throwaway demo accounts. Browse public coding problems immediately, run real code against our sandboxed judge, and compete in scenario-wrapped contests.
            </p>

            {/* Single Primary CTA */}
            <div className="pt-2">
              <Link
                href="/problems"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[6px] bg-[#FF6230] hover:bg-[#FF7A4D] text-[#0D0E10] font-bold text-sm"
              >
                Solve a problem <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Flat hairline spec table (0px radius) */}
            <div className="border-t border-[#252930] pt-6 grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-xs">
              <div>
                <div className="font-mono uppercase tracking-wider text-[#787B84]">Contests</div>
                <div className="text-[#F3F2EE] mt-0.5">Live ticking countdowns + full-length engineering scenarios</div>
              </div>
              <div>
                <div className="font-mono uppercase tracking-wider text-[#787B84]">Leaderboard</div>
                <div className="text-[#F3F2EE] mt-0.5">Supabase Realtime row reordering via FLIP transitions</div>
              </div>
              <div>
                <div className="font-mono uppercase tracking-wider text-[#787B84]">Micro Courses</div>
                <div className="text-[#F3F2EE] mt-0.5">DSA, BMSCE Competitive Coding, GATE CSE &amp; Aptitude</div>
              </div>
              <div>
                <div className="font-mono uppercase tracking-wider text-[#787B84]">Security</div>
                <div className="text-[#F3F2EE] mt-0.5">Strict PostgreSQL RLS, no unsigned demo bypass</div>
              </div>
            </div>
          </div>

          {/* Right column: REAL interactive judge execution panel */}
          <div className="lg:col-span-7 border border-[#252930] bg-[#141619]">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[#252930] bg-[#0D0E10]">
              <div className="flex items-center gap-2 text-xs font-mono text-[#A6A8AD]">
                <Terminal className="w-3.5 h-3.5 text-[#FF6230]" />
                <span>two-sum.js</span>
                <span className="text-[#5c6068]">·</span>
                <span className="text-[#787B84]">POST /api/judge/demo (node:vm)</span>
              </div>
              <button
                type="button"
                onClick={handleRunHeroSample}
                disabled={running}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#FF6230] hover:bg-[#FF7A4D] disabled:opacity-60 text-[#0D0E10] text-xs font-bold cursor-pointer"
              >
                {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Running…' : 'Run Sample'}
              </button>
            </div>

            <div className="h-[260px]">
              <CodeEditor
                value={code}
                onChange={(val) => setCode(val)}
                language="javascript"
              />
            </div>

            {/* Real Judge Output Strip */}
            <div className="border-t border-[#252930] bg-[#0D0E10] px-4 py-3 font-mono text-xs min-h-[96px]">
              {!running && !judgeError && !judgeResult && (
                <div className="text-[#787B84]">
                  Click <span className="text-[#F3F2EE]">Run Sample</span> to execute your code on the server and inspect real test verdicts and runtimes.
                </div>
              )}

              {running && (
                <div className="text-[#A6A8AD] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6230]" />
                  Evaluating inside server node:vm sandbox…
                </div>
              )}

              {judgeError && (
                <div className="text-[#F87171]">{judgeError}</div>
              )}

              {judgeResult && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#252930]">
                    <span
                      className={
                        judgeResult.status === 'success'
                          ? 'text-[#4ADE80] font-bold'
                          : 'text-[#F87171] font-bold'
                      }
                    >
                      {judgeResult.verdict} · {judgeResult.passedCount}/{judgeResult.totalCount} cases
                    </span>
                    {judgeResult.runtime && (
                      <span className="text-[#A6A8AD]">{judgeResult.runtime}</span>
                    )}
                  </div>

                  {judgeResult.errorDetails && (
                    <div className="text-[#F87171] text-[11px]">
                      {judgeResult.errorDetails.message}
                    </div>
                  )}

                  {revealedCases.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      {revealedCases.map((tc) => (
                        <div
                          key={tc.id}
                          className={`mg-verdict-snap border px-2.5 py-2 text-[11px] ${
                            tc.passed
                              ? 'border-[#4ADE80]/40 bg-[#4ADE80]/10 text-[#4ADE80]'
                              : 'border-[#F87171]/40 bg-[#F87171]/10 text-[#F87171]'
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
                            <span className="text-[#A6A8AD] font-normal">{tc.runtimeMs}ms</span>
                          </div>
                          {tc.actual !== undefined && (
                            <div className="text-[#A6A8AD] truncate mt-0.5">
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
          </div>
        </div>
      </main>

      {/* Flat Hairline Footer */}
      <footer className="border-t border-[#252930] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#787B84]">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="MergeGrid Logo" className="w-5 h-5 object-contain" />
            <span className="text-[#F3F2EE] font-bold">MergeGrid</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/problems" className="hover:text-[#F3F2EE]">Problems</Link>
            <Link href="/login" className="hover:text-[#F3F2EE]">Sign in</Link>
            <Link href="/register" className="hover:text-[#F3F2EE]">Register</Link>
            <Link href="/terms" className="hover:text-[#F3F2EE]">Terms (Draft)</Link>
            <Link href="/privacy" className="hover:text-[#F3F2EE]">Privacy (Draft)</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
