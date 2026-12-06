import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const redirect = searchParams.get('redirect') || '/dashboard';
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

        // Require initial setup (/onboarding) for new GitHub signups or un-onboarded profiles
        const hasOnboardedMeta = user.user_metadata?.onboarded === true;
        const hasConfiguredCollege =
          Boolean(existingProfile?.college) && existingProfile?.college !== 'Engineering Guild';

        if (!hasOnboardedMeta && !hasConfiguredCollege) {
          return NextResponse.redirect(
            `${origin}/onboarding?redirect=${encodeURIComponent(redirect)}`
          );
        }

        return NextResponse.redirect(`${origin}${redirect}`);
      }

      if (error) {
        return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
      }

      return NextResponse.redirect(`${origin}${redirect}`);
    } catch {
      return NextResponse.redirect(`${origin}/login?error=auth_failed`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
