import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSafeRedirect } from '@/lib/safe-redirect';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const redirect = getSafeRedirect(searchParams.get('redirect'), '/dashboard', ['/login', '/register']);
  const errorParam = searchParams.get('error_description') || searchParams.get('error');

  if (errorParam) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorParam)}`);
  }

  if (code) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error && data?.user) {
        const user = data.user;

        // Check existing profile without overwriting customized fields
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id, username, display_name, college')
          .eq('id', user.id)
          .maybeSingle();

        const wasPreviouslyDeleted = user.user_metadata?.account_deleted === true;

        if (!existingProfile) {
          const username =
            user.user_metadata?.user_name ||
            user.user_metadata?.preferred_username ||
            user.email?.split('@')[0] ||
            `dev_${user.id.slice(0, 6)}`;
          const displayName =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.user_metadata?.display_name ||
            username;
          const avatarUrl =
            user.user_metadata?.avatar_url ||
            user.user_metadata?.picture ||
            `https://github.com/${username}.png`;

          await supabase.from('profiles').insert({
            id: user.id,
            username,
            display_name: displayName,
            avatar_url: avatarUrl,
            github_url: `https://github.com/${username}`,
            reputation_points: 120,
            problems_solved: 0,
          });
        }

        // Require initial setup (/onboarding) for ANY new/un-onboarded GitHub user or re-created deleted user
        const hasOnboardedMeta = user.user_metadata?.onboarded === true && !wasPreviouslyDeleted;
        const hasConfiguredCollege =
          Boolean(existingProfile?.college) && existingProfile?.college !== 'Engineering Guild';

        if (!hasOnboardedMeta || !existingProfile || !hasConfiguredCollege) {
          const res = NextResponse.redirect(
            `${origin}/onboarding?redirect=${encodeURIComponent(redirect)}`
          );
          res.cookies.delete('mergegrid_onboarded_uid');
          if (data.session?.provider_token) {
            res.cookies.set('mg_gh_provider_token', data.session.provider_token, {
              httpOnly: true,
              sameSite: 'lax',
              path: '/',
              maxAge: 60 * 60 * 24 * 30,
            });
          }
          return res;
        }

        const res = NextResponse.redirect(`${origin}${redirect}`);
        res.cookies.set('mergegrid_onboarded_uid', user.id, {
          path: '/',
          maxAge: 60 * 60 * 24 * 365,
          sameSite: 'lax',
        });
        if (data.session?.provider_token) {
          res.cookies.set('mg_gh_provider_token', data.session.provider_token, {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 30,
          });
        }
        return res;
      }

      if (error) {
        return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
      }

      return NextResponse.redirect(`${origin}${redirect}`);
    } catch (err) {
      console.error('[auth/callback] OAuth code exchange failed:', err);
      return NextResponse.redirect(`${origin}/login?error=auth_failed`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
