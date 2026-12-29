'use client';

import React, { useState, useEffect } from 'react';
import {
  Flame,
  Target,
  Code2,
  Trophy,
  MessageSquare,
  GitFork,
  FolderKanban,
  GraduationCap,
  TrendingUp,
  Clock,
  CheckCircle2,
  ArrowRight,
  Zap,
  BookOpen,
  Users,
  Calendar,
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

interface DashboardContentProps {
  displayName: string;
}

export function DashboardContent({ displayName }: DashboardContentProps) {
  const [greeting, setGreeting] = useState('Welcome back');
  const [solvedCount, setSolvedCount] = useState(0);
  const [contestsCount, setContestsCount] = useState(0);

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(
      hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
    );

    // Initial cache read
    try {
      const savedSolved = localStorage.getItem('mergegrid_solved_problems');
      if (savedSolved) {
        const parsed = JSON.parse(savedSolved);
        if (Array.isArray(parsed)) setSolvedCount(parsed.length);
      }
      const savedContests = localStorage.getItem('mergegrid_registered_contests');
      if (savedContests) {
        const parsed = JSON.parse(savedContests);
        if (Array.isArray(parsed)) setContestsCount(parsed.length);
      }
    } catch {
      // Ignore
    }

    // Sync live from Supabase independent of device
    async function syncSupabaseActivity() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Solved problems
          const { data: solvedRows } = await supabase
            .from('user_solved_problems')
            .select('problem_id')
            .eq('user_id', user.id);

          if (solvedRows && Array.isArray(solvedRows)) {
            setSolvedCount(solvedRows.length);
            localStorage.setItem(
              'mergegrid_solved_problems',
              JSON.stringify(solvedRows.map((r: any) => r.problem_id))
            );
          }

          // Fetch profile streak and stats
          const { data: profile } = await supabase
            .from('profiles')
            .select('problems_solved, streak_days')
            .eq('id', user.id)
            .single();

          if (profile?.problems_solved && profile.problems_solved > (solvedRows?.length || 0)) {
            setSolvedCount(profile.problems_solved);
          }
        }
      } catch {
        // Fallback
      }
    }

    syncSupabaseActivity();
  }, []);

  const quickLinks = [
    { label: 'Problem Arena', href: '/problems', icon: Code2 },
    { label: 'Live Contests', href: '/contests', icon: Trophy },
    { label: 'Discussions', href: '/discussions', icon: MessageSquare },
    { label: 'Open Source Hub', href: '/opensource', icon: GitFork },
    { label: 'Student Projects', href: '/projects', icon: FolderKanban },
    { label: 'Placement Archives', href: '/placements', icon: GraduationCap },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting section */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)] mb-1">
            Developer Workspace
          </p>
          <h1 className="font-display text-2xl sm:text-4xl text-[var(--text)]">
            {greeting}, {displayName}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/settings">
            <Button variant="outline" size="sm" icon={<Target className="w-3.5 h-3.5" />}>
              Settings
            </Button>
          </Link>
          {/* Single --accent primary button on /dashboard */}
          <Link href="/problems">
            <Button variant="primary" size="sm" icon={<Code2 className="w-3.5 h-3.5" />}>
              Solve a problem
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats strip — 0px hairline grid, mono digits */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
        <StatCard
          label="Solved"
          value={String(solvedCount)}
          sublabel="Problems completed"
        />
        <StatCard
          label="Contests"
          value={String(contestsCount)}
          sublabel="Registered"
        />
        <StatCard
          label="Reputation"
          value={String(100 + solvedCount * 50)}
          sublabel="Points"
        />
        <StatCard
          label="Workspace"
          value="LIVE"
          sublabel="Supabase synced"
        />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left column - 2/3 */}
        <div className="lg:col-span-2 space-y-4">
          <Card padding="none">
            <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-between">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text)]">
                Starter Problem Index
              </h2>
              <Link
                href="/problems"
                className="font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] flex items-center gap-1"
              >
                Full grid <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {[
                { idx: '01', title: 'Two Sum', difficulty: 'Easy', category: 'Arrays & Hashing' },
                { idx: '02', title: 'Valid Parentheses', difficulty: 'Easy', category: 'Stacks & Queues' },
                { idx: '03', title: 'Coin Change', difficulty: 'Medium', category: 'Dynamic Programming' },
              ].map((problem) => (
                <Link
                  key={problem.idx}
                  href={`/problems?q=${encodeURIComponent(problem.title)}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-[var(--surface-muted)]/60 transition-colors"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-[11px] text-[var(--text-subtle)] shrink-0">
                      {problem.idx}
                    </span>
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-[var(--text)] truncate block">
                        {problem.title}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)] block">
                        {problem.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-3">
                    <span
                      className={`font-mono text-[11px] font-semibold px-2 py-0.5 border ${
                        problem.difficulty === 'Easy'
                          ? 'bg-[var(--diff-easy-bg)] text-[var(--diff-easy)] border-[var(--diff-easy-border)]'
                          : 'bg-[var(--diff-medium-bg)] text-[var(--diff-medium)] border-[var(--diff-medium-border)]'
                      }`}
                    >
                      {problem.difficulty}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-subtle)]" />
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Micro Courses
                </p>
                <h2 className="font-display text-lg uppercase text-[var(--text)] mt-0.5">
                  Continue Structured Tracks
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  DSA, GATE CSE 2027, OA heuristics, and BMSCE competitive coding.
                </p>
              </div>
              <Link href="/courses" className="shrink-0">
                <Button size="sm" variant="outline">
                  Open Courses
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* Right column - 1/3 */}
        <div className="space-y-4">
          <Card padding="none">
            <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-muted)]">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text)]">
                Arena Index
              </h2>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between px-4 py-2.5 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)] transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <link.icon className="w-3.5 h-3.5" />
                    {link.label}
                  </span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Contests Arena
            </p>
            <h3 className="font-display text-base uppercase text-[var(--text)] mt-1">
              Scenario Assessments
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              Live ticking countdowns with full-length engineering scenario problems.
            </p>
            <div className="mt-3">
              <Link href="/contests">
                <Button size="sm" variant="outline" className="w-full">
                  View Contests
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sublabel,
}: {
  label: string;
  value: string;
  sublabel: string;
}) {
  return (
    <div className="p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
        {label}
      </p>
      <div className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
        {value}
      </div>
      <p className="font-mono text-[10px] text-[var(--text-subtle)] mt-0.5">{sublabel}</p>
    </div>
  );
}
