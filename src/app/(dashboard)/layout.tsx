import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/layout/dashboard-shell';

function hasSupabaseAuthCookie(allCookies: Array<{ name: string; value: string }>): boolean {
  return allCookies.some(
    (c) => c.name.startsWith('sb-') && c.name.includes('-auth-token') && Boolean(c.value)
  );
}

async function DashboardSessionShell({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const demoCookie = cookieStore.get('mergegrid_demo_session')?.value;
  const demoOnboardedCookie = cookieStore.get('mergegrid_demo_onboarded')?.value;
  const onboardedUidCookie = cookieStore.get('mergegrid_onboarded_uid')?.value;
  const hasAuthCookie = hasSupabaseAuthCookie(cookieStore.getAll());

  let userId: string | null = null;
  let userEmail = '';
  let userMeta: Record<string, any> = {};
  let profile: Record<string, any> | null = null;

  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const isSupabaseConfigured =
    Boolean(supabaseUrl) && !supabaseUrl.includes('placeholder');

  if (isSupabaseConfigured && hasAuthCookie) {
    try {
      const supabase = await createClient();

      // Fast path: verify JWT claims first (avoids redundant remote /auth/v1/user call when possible)
      const claimsResult = await Promise.race([
        supabase.auth.getClaims(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
      ]);

      if (claimsResult && 'data' in claimsResult && claimsResult.data?.claims?.sub) {
        const claims = claimsResult.data.claims as Record<string, any>;
        userId = claims.sub;
        userEmail = claims.email || '';
        userMeta = claims.user_metadata || {};
      } else {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session?.user) {
          userId = sessionData.session.user.id;
          userEmail = sessionData.session.user.email || '';
          userMeta = sessionData.session.user.user_metadata || {};
        }
      }

      if (userId) {
        // Bounded profile lookup so slow DB queries never freeze dashboard entry
        const profileResult = await Promise.race([
          supabase.from('profiles').select('display_name, username, avatar_url, college').eq('id', userId).maybeSingle(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
        ]);

        if (profileResult && 'data' in profileResult && profileResult.data) {
          profile = profileResult.data;
        }

        const hasOnboardedMeta =
          (userMeta?.onboarded === true || onboardedUidCookie === userId) &&
          userMeta?.account_deleted !== true;
        const hasConfiguredCollege =
          profileResult === null
            ? true
            : Boolean(profile?.college) && profile?.college !== 'Engineering Guild';

        if ((!hasOnboardedMeta || !hasConfiguredCollege) && !demoCookie) {
          redirect('/onboarding');
        }

        if (!profile && profileResult !== null) {
          // Ensure profile exists asynchronously without blocking page load
          const username =
            userMeta?.user_name ||
            userMeta?.preferred_username ||
            userEmail?.split('@')[0] ||
            `dev_${userId.slice(0, 6)}`;
          const displayName =
            userMeta?.full_name ||
            userMeta?.name ||
            userMeta?.display_name ||
            username;
          const avatarUrl =
            userMeta?.avatar_url ||
            userMeta?.picture ||
            `https://github.com/${username}.png`;

          void supabase
            .from('profiles')
            .upsert(
              {
                id: userId,
                username,
                display_name: displayName,
                avatar_url: avatarUrl,
                github_url: `https://github.com/${username}`,
                reputation_points: 120,
                problems_solved: 0,
              },
              { onConflict: 'id' }
            )
            .then(() => {}, () => {});
        }
      }
    } catch {
      userId = null;
    }
  }

  if (!userId && !demoCookie) {
    redirect('/login');
  }

  if (!userId && demoCookie && !demoOnboardedCookie) {
    redirect('/onboarding');
  }

  const userData = userId
    ? {
        display_name:
          profile?.display_name ||
          userMeta?.full_name ||
          userMeta?.name ||
          userMeta?.display_name ||
          userMeta?.user_name ||
          userMeta?.preferred_username ||
          userEmail?.split('@')[0] ||
          'Developer',
        username:
          profile?.username ||
          userMeta?.user_name ||
          userMeta?.preferred_username ||
          userEmail?.split('@')[0] ||
          'developer',
        avatar_url:
          profile?.avatar_url ||
          userMeta?.avatar_url ||
          userMeta?.picture ||
          null,
        email: userEmail,
      }
    : {
        display_name: 'Developer',
        username: 'developer',
        avatar_url: null,
        email: 'developer@mergegrid.dev',
      };

  return <DashboardShell user={userData}>{children}</DashboardShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen bg-neutral-50 dark:bg-[#1a1a1a] items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <DashboardSessionShell>{children}</DashboardSessionShell>
    </Suspense>
  );
}
