'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Menu, Search, Bell } from 'lucide-react';
import { useSidebar } from './sidebar';
import { ThemeToggle } from '@/components/theme/theme-provider';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Home',
  '/problems': 'Problems',
  '/contests': 'Contests Arena',
  '/groups': 'Groups & Practice Circles',
  '/discussions': 'Discussions',
  '/opensource': 'Open Source',
  '/projects': 'Projects',
  '/placements': 'Placements',
  '/study-planner': 'Study Planner',
  '/leaderboard': 'Leaderboard',
  '/notifications': 'Notifications',
  '/profile': 'Profile',
  '/settings': 'Settings',
};

export function Topbar() {
  const { setMobileOpen } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const title =
    Object.entries(pageTitles).find(([path]) => pathname.startsWith(path))?.[1] ||
    'MergeGrid';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/problems?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="h-14 shrink-0 bg-[var(--surface)] border-b border-[var(--border)] flex items-center gap-3 px-4 sm:px-6">
      {/* Mobile menu toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
        aria-label="Toggle Navigation Menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text)] truncate">{title}</span>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="hidden sm:flex items-center gap-2 bg-[var(--surface-muted)] border border-[var(--border)] rounded-[6px] px-3 h-8 w-64 transition-colors group"
      >
        <Search className="w-3.5 h-3.5 text-[var(--text-muted)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search problems, topics..."
          className="bg-transparent text-sm text-[var(--text)] placeholder-[var(--text-subtle)] outline-none w-full"
        />
        <kbd className="hidden md:inline-flex text-[10px] text-[var(--text-muted)] bg-[var(--surface)] border border-[var(--border)] rounded px-1.5 py-0.5 font-mono">
          ↵
        </kbd>
      </form>

      {/* Theme Toggle */}
      <ThemeToggle />

      {/* Notifications bell */}
      <Link
        href="/notifications"
        className="relative text-[var(--text-muted)] hover:text-[var(--text)] transition-colors p-1.5 rounded-[6px] hover:bg-[var(--surface-muted)]"
        title="View Notifications"
      >
        <Bell className="w-5 h-5" />
      </Link>
    </header>
  );
}
