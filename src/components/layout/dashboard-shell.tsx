'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SidebarProvider } from './sidebar';
import { Topbar } from './topbar';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/toast';

interface DashboardShellProps {
  children: React.ReactNode;
  user: {
    display_name: string;
    username: string;
    avatar_url: string | null;
    email: string;
    isDemo?: boolean;
  } | null;
}

export function DashboardShell({ children, user }: DashboardShellProps) {
  const { toast } = useToast();
  const pathname = usePathname();
  const router = useRouter();

  // Prevent test attendees from leaving /contests (e.g. accessing /discussions or /problems) before submitting
  useEffect(() => {
    if (pathname.startsWith('/contests')) return;
    try {
      const raw = localStorage.getItem('mergegrid_active_assessment_recovery');
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.contest && !saved.finished) {
          toast({
            type: 'warning',
            title: 'Active Assessment Locked',
            message: 'You cannot access other pages until you submit your active test.',
          });
          router.replace('/contests');
        }
      }
    } catch {
      // Ignore
    }
  }, [pathname, router, toast]);

  const handleSignOut = async () => {
    try {
      const raw = localStorage.getItem('mergegrid_active_assessment_recovery');
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.contest && !saved.finished) {
          toast({
            type: 'warning',
            title: 'Submit Assessment First',
            message: 'Please submit your active test before signing out.',
          });
          router.replace('/contests');
          return;
        }
      }
    } catch {
      // Ignore
    }

    try {
      const supabase = createClient();
      await Promise.race([
        supabase.auth.signOut(),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ]);
    } catch {
      // Ignored if supabase is not connected
    }
    // Clear demo session & onboarding cookies + fallback sb auth cookies so sign-out never loops
    document.cookie = 'mergegrid_demo_session=; path=/; max-age=0';
    document.cookie = 'mergegrid_demo_onboarded=; path=/; max-age=0';
    document.cookie = 'mergegrid_onboarded_uid=; path=/; max-age=0';
    try {
      for (const rawCookie of document.cookie.split(';')) {
        const name = rawCookie.split('=')[0]?.trim();
        if (name && name.startsWith('sb-') && name.includes('-auth-token')) {
          document.cookie = `${name}=; path=/; max-age=0`;
        }
      }
    } catch {
      // Ignore
    }

    toast({ type: 'info', title: 'Signed out successfully' });
    window.location.assign('/login');
  };

  return (
    <SidebarProvider user={user} onSignOut={handleSignOut}>
      <Topbar />
      {user?.isDemo && (
        <div className="shrink-0 px-4 py-1.5 bg-amber-500/15 border-b border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Read-Only Demo Mode:</strong> You are exploring a limited demo account. Saving progress, submitting changes, and modifying real data are disabled.
          </span>
          <a
            href="/register"
            className="font-semibold underline hover:opacity-80 whitespace-nowrap"
          >
            Create a free account
          </a>
        </div>
      )}
      <main className="flex-1 overflow-y-auto bg-neutral-50 dark:bg-[#1a1a1a] transition-colors">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </SidebarProvider>
  );
}
