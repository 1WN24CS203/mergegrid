'use client';

import React from 'react';
import Link from 'next/link';
import {
  Code2,
  Trophy,
  Layers,
  GitFork,
  ArrowRight,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { activateClientDemoSession } from '@/lib/demo-mode';

export default function LandingPage() {
  const [liveCount, setLiveCount] = React.useState<number | null>(null);

  React.useEffect(() => {
    let active = true;
    fetch('/api/stats/problems')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d && typeof d.total === 'number') {
          setLiveCount(d.total);
        }
      })
      .catch((err) => {
        console.warn('[landing] Could not load live problem count:', err);
      });
    return () => { active = false; };
  }, []);

  const handleEnterDemo = () => {
    activateClientDemoSession();
    window.location.assign('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0a0d12] text-neutral-100 selection:bg-brand-500 selection:text-white overflow-x-hidden font-sans">
      {/* Background radial glow effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-[20%] left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-brand-600/20 via-emerald-500/10 to-transparent blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0a0d12]/80 border-b border-neutral-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 border border-neutral-700/60 p-1.5 flex items-center justify-center">
              <img src="/logo.png" alt="MergeGrid Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Merge<span className="text-brand-400">Grid</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-400">
            <Link href="#features" className="hover:text-white transition-colors">
              Features
            </Link>
            <Link href="/problems" className="hover:text-white transition-colors">
              Problems
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleEnterDemo}
              className="hidden sm:inline-flex text-xs font-medium text-neutral-300 hover:text-white px-3 py-2 rounded-lg border border-neutral-700/70 hover:bg-neutral-800/60 transition-all cursor-pointer"
            >
              Read-Only Demo
            </button>
            <Link
              href="/login"
              className="text-sm font-medium text-neutral-300 hover:text-white px-3 py-2 rounded-lg hover:bg-neutral-800/60 transition-all"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section — One Primary CTA: "Solve a problem" */}
      <section className="relative z-10 pt-20 pb-20 md:pt-28 md:pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
          Practice algorithms.{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-400 via-teal-300 to-emerald-400">
            Compete with real scenarios.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          Browse public coding problems and run sample tests without signing up. Sign in only when you want to submit solutions, save progress, join contests, or collaborate with study groups.
        </p>

        {/* Single Primary CTA */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3">
          <Link
            href="/problems"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-brand-500 to-emerald-500 text-white font-bold text-base shadow-xl shadow-brand-500/25 hover:brightness-110 transition-all"
          >
            Solve a problem <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="text-xs text-neutral-500">
            {liveCount !== null ? `${liveCount} curated problems live right now · ` : ''}
            No account needed to browse statements.{' '}
            <button
              type="button"
              onClick={handleEnterDemo}
              className="text-neutral-300 underline hover:text-white cursor-pointer"
            >
              Preview read-only demo
            </button>
          </p>
        </div>
      </section>

      {/* Real Implemented Features Section (no fabricated metrics or testimonials) */}
      <section id="features" className="relative z-10 py-20 border-t border-neutral-800/80 bg-neutral-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-3">
              What&apos;s Live Today
            </h2>
            <p className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Focused tools for structured coding prep.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Public Problem Arena</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Search, filter, read statements, and run sample test cases publicly. Sign in to submit against hidden tests and save solved status.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Scenario-Based Contests</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Random contest questions are wrapped in detailed engineering scenarios with rules, contracts, and timed proctored evaluation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Guided Micro Courses</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Step-by-step practice tracks for Data Structures, Competitive Coding (including BMSCE syllabus sessions), GATE CSE prep, and Aptitude speed drills.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Groups &amp; Practice Circles</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Organize study groups and host scoped contests for your peers backed by Supabase.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <GitFork className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">GitHub Repository Workspace</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Connect your GitHub account or token to explore repositories and commit solutions directly to your own repo.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Row-Level Security</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Powered by Supabase Auth and PostgreSQL RLS policies protecting private assessment results, preferences, and server-only test suites.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-neutral-800/80 bg-neutral-950 py-10 text-sm text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="MergeGrid Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-white">MergeGrid</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-neutral-400">
            <Link href="/problems" className="hover:text-white transition-colors">
              Problems
            </Link>
            <Link href="/login" className="hover:text-white transition-colors">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-white transition-colors">
              Create account
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms (Draft)
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy (Draft)
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
