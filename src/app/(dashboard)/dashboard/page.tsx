import React, { Suspense } from 'react';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { DashboardContent } from '@/components/dashboard/dashboard-content';

async function DashboardContentLoader() {
  const cookieStore = await cookies();
  const demoCookie = cookieStore.get('mergegrid_demo_session')?.value;

  const hasAuthCookie = cookieStore
    .getAll()
    .some((c) => c.name.startsWith('sb-') && c.name.includes('-auth-token') && Boolean(c.value));

  let displayName = 'Developer';

  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const isConfigured = Boolean(supabaseUrl) && !supabaseUrl.includes('placeholder');

  if (isConfigured && hasAuthCookie) {
    try {
      const supabase = await createClient();
      const claimsRes = await Promise.race([
        supabase.auth.getClaims(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      const claims = claimsRes && 'data' in claimsRes ? (claimsRes.data?.claims as Record<string, any> | undefined) : undefined;
      let userId: string | undefined = claims?.sub;
      let meta: Record<string, any> = claims?.user_metadata || {};
      let email: string = claims?.email || '';

      if (!userId) {
        const sessionRes = await Promise.race([
          supabase.auth.getSession(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
        ]);
        const user = sessionRes && 'data' in sessionRes ? sessionRes.data?.session?.user : undefined;
        if (user) {
          userId = user.id;
          meta = user.user_metadata || {};
          email = user.email || '';
        }
      }

      if (userId) {
        const profileRes = await Promise.race([
          supabase.from('profiles').select('display_name, username').eq('id', userId).maybeSingle(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
        ]);
        const profile = profileRes && 'data' in profileRes ? profileRes.data : null;

        displayName =
          profile?.display_name ||
          meta?.full_name ||
          meta?.name ||
          meta?.display_name ||
          meta?.user_name ||
          meta?.preferred_username ||
          email?.split('@')[0] ||
          'Developer';
      }
    } catch {
      // Fallback safely
    }
  }

  // Handle demo session naming if not logged into Supabase
  if (displayName === 'Developer' && demoCookie) {
    displayName = 'Developer';
  }

  return <DashboardContent displayName={displayName} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 animate-pulse">
          <div className="h-8 bg-neutral-200 rounded w-1/4" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="h-20 bg-neutral-100 rounded-xl" />
            <div className="h-20 bg-neutral-100 rounded-xl" />
            <div className="h-20 bg-neutral-100 rounded-xl" />
            <div className="h-20 bg-neutral-100 rounded-xl" />
          </div>
        </div>
      }
    >
      <DashboardContentLoader />
    </Suspense>
  );
}
