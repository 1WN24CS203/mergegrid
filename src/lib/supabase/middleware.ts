import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

function sanitizeSupabaseUrl(url?: string): string {
  if (!url) return '';
  return url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
}

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith('sb-') &&
        cookie.name.includes('-auth-token') &&
        Boolean(cookie.value)
    );
}

async function resolveMiddlewareAuth(
  request: NextRequest,
  supabaseUrl: string,
  supabaseKey: string
): Promise<{ isAuthenticated: boolean; response: NextResponse }> {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, {
            ...options,
            path: options?.path || '/',
            maxAge: options?.maxAge ?? 60 * 60 * 24 * 365,
            sameSite: options?.sameSite ?? 'lax',
          })
        );
      },
    },
  });

  try {
    // Prefer fast local/JWKS JWT claim verification with a tight timeout so navigation never stalls
    const claimsResult = await Promise.race([
      supabase.auth.getClaims(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
    ]);

    if (claimsResult && 'data' in claimsResult && claimsResult.data?.claims?.sub) {
      return { isAuthenticated: true, response: supabaseResponse };
    }

    // Fallback to getSession() only if claims timed out or had no cached JWKS, without blocking indefinitely
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData?.session?.user) {
      return { isAuthenticated: true, response: supabaseResponse };
    }
  } catch {
    // Fallback to cookie presence check on transient network issues
  }

  // Keep existing login remembered across transient offline/timeout windows if sb-*-auth-token is present
  return { isAuthenticated: hasSupabaseAuthCookie(request), response: supabaseResponse };
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Never block or run auth round-trips on API routes or static/internal prefetches
  if (pathname.startsWith('/api/')) {
    return NextResponse.next({ request });
  }

  const demoSession = request.cookies.get('mergegrid_demo_session')?.value;
  const hasAuthCookie = hasSupabaseAuthCookie(request);

  const protectedPaths = [
    '/onboarding',
    '/dashboard',
    '/problems',
    '/courses',
    '/contests',
    '/discussions',
    '/opensource',
    '/projects',
    '/placements',
    '/leaderboard',
    '/notifications',
    '/profile',
    '/settings',
    '/groups',
  ];

  const isProtected = protectedPaths.some((path) => pathname.startsWith(path));
  const authPaths = ['/login', '/register'];
  const isAuthPage = authPaths.some((path) => pathname.startsWith(path));

  // Fast-path: if no Supabase auth cookie and no demo cookie exist, skip remote Supabase checks completely
  if (!hasAuthCookie && !demoSession) {
    const isPrefetch =
      request.headers.get('next-router-prefetch') === '1' ||
      request.headers.get('purpose') === 'prefetch';

    if (isProtected && !isPrefetch) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });
  let isAuthenticated = Boolean(demoSession);

  if (!isAuthenticated && hasAuthCookie) {
    const supabaseUrl = sanitizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const supabaseKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

    const isSupabaseConfigured =
      Boolean(supabaseUrl) &&
      !supabaseUrl.includes('placeholder') &&
      Boolean(supabaseKey) &&
      !supabaseKey.includes('placeholder');

    if (isSupabaseConfigured) {
      const resolved = await resolveMiddlewareAuth(request, supabaseUrl, supabaseKey);
      isAuthenticated = resolved.isAuthenticated;
      supabaseResponse = resolved.response;
    }
  }

  if (!isAuthenticated && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  if (isAuthenticated && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
