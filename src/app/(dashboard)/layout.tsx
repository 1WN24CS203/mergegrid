import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { cookies, headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { DEMO_USER } from '@/lib/demo-mode';

function hasSupabaseAuthCookie(allCookies: Array<{ name: string; value: string }>): boolean {
  return allCookies.some(
    (c) => c.name.startsWith('sb-') && c.name.includes('-auth-token') && Boolean(c.value)
  );
}

function decodeSupabaseCookieUser(
  allCookies: Array<{ name: string; value: string }>
): { sub: string; email?: string; user_metadata?: Record<string, any> } | null {
  try {
    const authCookies = allCookies
      .filter((c) => c.name.startsWith('sb-') && c.name.includes('-auth-token'))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (!authCookies.length) return null;
    let combined = authCookies.map((c) => c.value).join('');
    if (combined.startsWith('base64-')) {
      combined = Buffer.from(combined.slice(7), 'base64url').toString('utf8');
    }
    const parsed = JSON.parse(combined);
    const accessToken: string | undefined = parsed?.access_token;
    if (accessToken && accessToken.split('.').length === 3) {
      const payload = JSON.parse(Buffer.from(accessToken.split('.')[1], 'base64url').toString('utf8'));
      if (typeof payload?.exp === 'number' && payload.exp * 1000 <= Date.now()) {
        return null;
      }
      if (payload?.sub) {
        return {
          sub: payload.sub,
          email: payload.email || parsed?.user?.email || '',
          user_metadata: payload.user_metadata || parsed?.user?.user_metadata || {},
        };
      }
    }
    if (parsed?.user?.id) {
      return {
        sub: parsed.user.id,
        email: parsed.user.email || '',
        user_metadata: parsed.user.user_metadata || {},
      };
    }
  } catch {
    // Ignore malformed cookie fallback
  }
  return null;
}

async function DashboardSessionShell({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const currentPath = headerStore.get('x-mg-pathname') || '';
  const isPublicDashboardRoute =
    currentPath === '/problems' || currentPath.startsWith('/problems/');

  const demoCookie = cookieStore.get('mergegrid_demo_session')?.value;
  const onboardedUidCookie = cookieStore.get('mergegrid_onboarded_uid')?.value;
  const hasAuthCookie = hasSupabaseAuthCookie(cookieStore.getAll());

  let userId: string | null = null;
  let userEmail = '';
  let userMeta: Record<string, any> = {};
  let profile: Record<string, any> | null = null;
  let needsOnboarding = false;

  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const isSupabaseConfigured =
    Boolean(supabaseUrl) && !supabaseUrl.includes('placeholder');

  if (isSupabaseConfigured && hasAuthCookie) {
    try {
      const supabase = await createClient();
      let timedOut = false;

      // Fast path: verify JWT claims first (bounded timeout so slow DB/auth never freezes dashboard)
      const claimsResult = await Promise.race([
        supabase.auth.getClaims(),
        new Promise<'TIMEOUT'>((resolve) => setTimeout(() => resolve('TIMEOUT'), 1800)),
      ]);

      if (claimsResult === 'TIMEOUT') {
        timedOut = true;
      } else if (claimsResult && 'data' in claimsResult && claimsResult.data?.claims?.sub) {
        const claims = claimsResult.data.claims as Record<string, any>;
        userId = claims.sub;
        userEmail = claims.email || '';
        userMeta = claims.user_metadata || {};
      }

      if (!userId) {
        const sessionResult = await Promise.race([
          supabase.auth.getSession(),
          new Promise<'TIMEOUT'>((resolve) => setTimeout(() => resolve('TIMEOUT'), 1500)),
        ]);

        if (sessionResult === 'TIMEOUT') {
          timedOut = true;
        } else if (sessionResult?.data?.session?.user) {
          userId = sessionResult.data.session.user.id;
          userEmail = sessionResult.data.session.user.email || '';
          userMeta = sessionResult.data.session.user.user_metadata || {};
        } else if (timedOut) {
          const fallback = decodeSupabaseCookieUser(cookieStore.getAll());
          if (fallback?.sub) {
            userId = fallback.sub;
            userEmail = fallback.email || '';
            userMeta = fallback.user_metadata || {};
          }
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
          needsOnboarding = true;
        } else if (!profile && profileResult !== null) {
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

  if (needsOnboarding && !isPublicDashboardRoute) {
    redirect('/onboarding');
  }

  if (!userId && !demoCookie && !isPublicDashboardRoute) {
    redirect('/login');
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
        isDemo: false,
      }
    : demoCookie
    ? {
        display_name: DEMO_USER.display_name,
        username: DEMO_USER.username,
        avatar_url: DEMO_USER.avatar_url,
        email: DEMO_USER.email,
        isDemo: true,
      }
    : null;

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
