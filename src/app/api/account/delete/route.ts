import { NextRequest, NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { createClient as createServerSupabase } from '@/lib/supabase/server';
import { releaseGovernanceRoleOnAccountDelete } from '@/lib/course-governance-store';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  try {
    const { userId, confirmationPhrase } = await request.json();

    if (confirmationPhrase !== 'DELETE MY ACCOUNT FOREVER') {
      return NextResponse.json(
        { error: 'Confirmation phrase mismatch. Deletion aborted.' },
        { status: 400 }
      );
    }

    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    const isSupabaseConfigured = Boolean(supabaseUrl && !supabaseUrl.includes('placeholder'));

    let deletedViaRpc = false;
    let deletedAuthUser = false;
    let deletedProfileRows = 0;
    let effectiveUserId: string | null = typeof userId === 'string' && UUID_REGEX.test(userId) ? userId : null;

    if (isSupabaseConfigured) {
      const sessionClient = await createServerSupabase();
      const {
        data: { user },
      } = await sessionClient.auth.getUser();

      if (user?.id) {
        effectiveUserId = user.id;

        // 0. Mark auth metadata wiped BEFORE deleting/signing out so any cached JWT/auth fallback
        //    cannot bypass onboarding or impersonate an active profile even if auth.users deletion requires service_role
        try {
          await sessionClient.auth.updateUser({
            data: {
              onboarded: false,
              account_deleted: true,
              display_name: null,
              full_name: null,
              name: null,
              user_name: null,
              preferred_username: null,
              college: null,
            },
          });
        } catch {
          // Continue
        }

        // 1. Primary path: SECURITY DEFINER RPC deletes all owned tables AND attempts auth.users deletion
        const { data: rpcData, error: rpcError } = await sessionClient.rpc('delete_my_account');
        if (!rpcError && rpcData?.deleted) {
          deletedViaRpc = true;
          deletedProfileRows = 1;
          deletedAuthUser = Boolean(rpcData?.deleted_auth);
        } else {
          // 2. Authenticated fallback: delete every user-owned row via RLS session client
          await sessionClient.from('user_solved_problems').delete().eq('user_id', user.id);
          await sessionClient.from('user_preferences').delete().eq('user_id', user.id);
          await sessionClient.from('user_assessment_results').delete().eq('user_id', user.id);
          await sessionClient.from('proctor_incidents').delete().eq('user_id', user.id);
          await sessionClient.from('group_members').delete().eq('user_id', user.id);
          await sessionClient.from('contests').delete().eq('created_by', user.id);
          await sessionClient.from('groups').delete().eq('leader_id', user.id);
          await sessionClient.from('course_governance_roles').delete().eq('user_id', user.id);

          const { data: deletedProfs } = await sessionClient
            .from('profiles')
            .delete()
            .eq('id', user.id)
            .select('id');
          if (Array.isArray(deletedProfs) && deletedProfs.length > 0) {
            deletedProfileRows = deletedProfs.length;
          }
        }
      }

      // 3. Service Role Admin cleanup if SUPABASE_SERVICE_ROLE_KEY is configured
      if (serviceRoleKey && effectiveUserId) {
        try {
          const adminClient = createAdminClient(supabaseUrl, serviceRoleKey);
          await adminClient.from('user_solved_problems').delete().eq('user_id', effectiveUserId);
          await adminClient.from('user_preferences').delete().eq('user_id', effectiveUserId);
          await adminClient.from('user_assessment_results').delete().eq('user_id', effectiveUserId);
          await adminClient.from('proctor_incidents').delete().eq('user_id', effectiveUserId);
          await adminClient.from('group_members').delete().eq('user_id', effectiveUserId);
          await adminClient.from('contests').delete().eq('created_by', effectiveUserId);
          await adminClient.from('groups').delete().eq('leader_id', effectiveUserId);
          await adminClient.from('course_governance_roles').delete().eq('user_id', effectiveUserId);
          await adminClient.from('profiles').delete().eq('id', effectiveUserId);

          const { error: adminErr } = await adminClient.auth.admin.deleteUser(effectiveUserId);
          if (!adminErr) {
            deletedAuthUser = true;
          }
        } catch {
          // Ignore if service key lacks permissions
        }
      }

      // Sign out session globally so refresh/access tokens are revoked
      try {
        await sessionClient.auth.signOut({ scope: 'global' });
      } catch {
        // User may already be removed from auth.users
      }
    }

    if (effectiveUserId) {
      await releaseGovernanceRoleOnAccountDelete(effectiveUserId);
    }

    const response = NextResponse.json({
      success: true,
      deletedViaRpc,
      deletedAuthUser,
      deletedProfileRows,
      message: deletedAuthUser
        ? 'Account, authentication credentials, and all database records permanently deleted.'
        : 'All profile & activity records deleted and session erased. You will be prompted to set up a fresh profile if you sign in again.',
    });

    // Clear all demo, onboarding, and Supabase auth cookies
    response.cookies.delete('mergegrid_demo_session');
    response.cookies.delete('mergegrid_demo_onboarded');
    response.cookies.delete('mergegrid_onboarded_uid');
    request.cookies.getAll().forEach((c) => {
      if (c.name.startsWith('sb-') || c.name.startsWith('mergegrid_')) {
        response.cookies.delete(c.name);
      }
    });

    return response;
  } catch (error: any) {
    console.error('Account deletion route error:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred while deleting account.' },
      { status: 500 }
    );
  }
}
