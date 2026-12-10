import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

function sanitizeSupabaseUrl(url?: string): string {
  if (!url) return '';
  return url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
}

function getSupabaseAuthCookies(request: NextRequest) {
  return request.cookies
    .getAll()
    .filter(
      (cookie) =>
        cookie.name.startsWith('sb-') &&
        cookie.name.includes('-auth-token') &&
        Boolean(cookie.value)
    );
}

function hasNonExpiredJwtCookie(request: NextRequest): boolean {
  try {
    const authCookies = getSupabaseAuthCookies(request).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    if (!authCookies.length) return false;

    let combined = authCookies.map((c) => c.value).join('');
    if (combined.startsWith('base64-')) {
      combined = atob(combined.slice(7).replace(/-/g, '+').replace(/_/g, '/'));
    }
    const parsed = JSON.parse(combined);
    const accessToken: string | undefined = parsed?.access_token;
    if (!accessToken || accessToken.split('.').length !== 3) return false;

    const payloadJson = atob(
      accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    );
    const payload = JSON.parse(payloadJson);
    if (!payload?.sub) return false;

    // Require unexpired token (or valid exp in the future) so stale/signed-out cookies never keep loops alive
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function clearAuthCookiesOnResponse(request: NextRequest, response: NextResponse) {
  for (const cookie of getSupabaseAuthCookies(request)) {
    response.cookies.set(cookie.name, '', { path: '/', maxAge: 0 });
  }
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

  let timedOutOrNetworkError = false;

  try {
    const claimsResult = await Promise.race([
      supabase.auth.getClaims(),
      new Promise<'TIMEOUT'>((resolve) => setTimeout(() => resolve('TIMEOUT'), 2000)),
    ]);

    if (claimsResult === 'TIMEOUT') {
      timedOutOrNetworkError = true;
    } else if (claimsResult && 'data' in claimsResult && claimsResult.data?.claims?.sub) {
      return { isAuthenticated: true, response: supabaseResponse };
    }

    const sessionResult = await Promise.race([
      supabase.auth.getSession(),
      new Promise<'TIMEOUT'>((resolve) => setTimeout(() => resolve('TIMEOUT'), 2000)),
    ]);

    if (sessionResult === 'TIMEOUT') {
      timedOutOrNetworkError = true;
    } else if (sessionResult?.data?.session?.user) {
      return { isAuthenticated: true, response: supabaseResponse };
    }
  } catch {
    timedOutOrNetworkError = true;
  }

  // Only allow offline fallback if verification timed out/failed on network AND JWT is structurally valid & unexpired
  const validFallback = timedOutOrNetworkError && hasNonExpiredJwtCookie(request);
  return { isAuthenticated: validFallback, response: supabaseResponse };
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith('/api/')) {
    return NextResponse.next({ request });
  }

  const demoSession = request.cookies.get('mergegrid_demo_session')?.value;
  const authCookies = getSupabaseAuthCookies(request);
  const hasAuthCookie = authCookies.length > 0;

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

  // Fast-path: no cookies on a new/logged-out device -> always redirect protected routes (including prefetches!) to /login
  if (!hasAuthCookie && !demoSession) {
    if (isProtected) {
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
    const redirectRes = NextResponse.redirect(url);
    if (hasAuthCookie) {
      clearAuthCookiesOnResponse(request, redirectRes);
    }
    return redirectRes;
  }

  if (!isAuthenticated && hasAuthCookie) {
    clearAuthCookiesOnResponse(request, supabaseResponse);
  }

  if (isAuthenticated && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
