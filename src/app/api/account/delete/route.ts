import { NextRequest, NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { createClient as createServerSupabase } from '@/lib/supabase/server';
import { releaseGovernanceRoleOnAccountDelete } from '@/lib/course-governance-store';

export async function POST(request: NextRequest) {
  try {
    // Reject read-only demo accounts from performing account deletion
    if (request.cookies.get('mergegrid_demo_session')?.value) {
      return NextResponse.json(
        { error: 'Demo accounts are read-only and cannot delete accounts.' },
        { status: 403 }
      );
    }

    const { confirmationPhrase } = await request.json();

    if (confirmationPhrase !== 'DELETE MY ACCOUNT FOREVER') {
      return NextResponse.json(
        { error: 'Confirmation phrase mismatch. Deletion aborted.' },
        { status: 400 }
      );
    }

    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    const isSupabaseConfigured = Boolean(supabaseUrl && !supabaseUrl.includes('placeholder'));

    if (!isSupabaseConfigured) {
      return NextResponse.json(
        { success: false, error: 'Authentication backend is not configured.' },
        { status: 503 }
      );
    }

    const sessionClient = await createServerSupabase();
    const {
      data: { user },
      error: getUserError,
    } = await sessionClient.auth.getUser();

    if (getUserError) {
      console.error('[api/account/delete] Failed to verify session user:', getUserError.message);
    }

    if (!user?.id) {
      return NextResponse.json(
        { success: false, error: 'You must be signed in to delete your account.' },
        { status: 401 }
      );
    }

    const effectiveUserId = user.id;
    const errors: string[] = [];
    let deletedViaRpc = false;
    let deletedAuthUser = false;
    let deletedProfileRows = 0;

    // 1. Mark auth metadata wiped before deletion
    const { error: metaErr } = await sessionClient.auth.updateUser({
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
    if (metaErr) {
      console.error('[api/account/delete] updateUser metadata wipe failed:', metaErr.message);
      errors.push(`Metadata cleanup failed: ${metaErr.message}`);
    }

    // 2. Primary path: SECURITY DEFINER RPC deletes owned rows and attempts auth.users deletion
    const { data: rpcData, error: rpcError } = await sessionClient.rpc('delete_my_account');
    if (!rpcError && rpcData?.deleted) {
      deletedViaRpc = true;
      deletedProfileRows = 1;
      deletedAuthUser = Boolean(rpcData?.deleted_auth);
    } else {
      if (rpcError) {
        console.error('[api/account/delete] delete_my_account RPC failed:', rpcError.message);
        errors.push(`RPC delete_my_account failed: ${rpcError.message}`);
      }

      // Fallback: delete user-owned rows under RLS
      const deleteSteps: Array<{ name: string; run: () => PromiseLike<{ error: { message: string } | null }> }> = [
        { name: 'user_solved_problems', run: () => sessionClient.from('user_solved_problems').delete().eq('user_id', effectiveUserId) },
        { name: 'user_preferences', run: () => sessionClient.from('user_preferences').delete().eq('user_id', effectiveUserId) },
        { name: 'user_assessment_results', run: () => sessionClient.from('user_assessment_results').delete().eq('user_id', effectiveUserId) },
        { name: 'proctor_incidents', run: () => sessionClient.from('proctor_incidents').delete().eq('user_id', effectiveUserId) },
        { name: 'group_members', run: () => sessionClient.from('group_members').delete().eq('user_id', effectiveUserId) },
        { name: 'contests', run: () => sessionClient.from('contests').delete().eq('created_by', effectiveUserId) },
        { name: 'groups', run: () => sessionClient.from('groups').delete().eq('leader_id', effectiveUserId) },
        { name: 'course_governance_roles', run: () => sessionClient.from('course_governance_roles').delete().eq('user_id', effectiveUserId) },
      ];
      for (const step of deleteSteps) {
        const { error: delErr } = await step.run();
        if (delErr) {
          console.error(`[api/account/delete] Failed deleting ${step.name}:`, delErr.message);
          errors.push(`Failed deleting ${step.name}: ${delErr.message}`);
        }
      }

      const { data: deletedProfs, error: profDelErr } = await sessionClient
        .from('profiles')
        .delete()
        .eq('id', effectiveUserId)
        .select('id');
      if (profDelErr) {
        console.error('[api/account/delete] Failed deleting profile:', profDelErr.message);
        errors.push(`Failed deleting profile: ${profDelErr.message}`);
      } else if (Array.isArray(deletedProfs)) {
        deletedProfileRows = deletedProfs.length;
      }
    }

    // 3. Service Role Admin cleanup (never swallow errors!)
    if (serviceRoleKey) {
      try {
        const adminClient = createAdminClient(supabaseUrl, serviceRoleKey);
        const { error: adminErr } = await adminClient.auth.admin.deleteUser(effectiveUserId);
        if (adminErr) {
          console.error('[api/account/delete] auth.admin.deleteUser failed:', adminErr.message);
          errors.push(`Auth account removal failed: ${adminErr.message}`);
        } else {
          deletedAuthUser = true;
        }
      } catch (adminCatch: unknown) {
        const msg = adminCatch instanceof Error ? adminCatch.message : String(adminCatch);
        console.error('[api/account/delete] auth.admin.deleteUser threw:', adminCatch);
        errors.push(`Auth admin deletion error: ${msg}`);
      }
    } else if (!deletedAuthUser) {
      errors.push('SUPABASE_SERVICE_ROLE_KEY is not configured; auth.users entry was not removed.');
    }

    // Sign out session globally
    const { error: signOutErr } = await sessionClient.auth.signOut({ scope: 'global' });
    if (signOutErr && !deletedAuthUser) {
      console.error('[api/account/delete] signOut failed:', signOutErr.message);
      errors.push(`Sign out failed: ${signOutErr.message}`);
    }

    await releaseGovernanceRoleOnAccountDelete(effectiveUserId);

    const fullyDeleted = deletedAuthUser && errors.length === 0;
    const status = fullyDeleted ? 200 : deletedViaRpc || deletedProfileRows > 0 ? 207 : 500;

    const response = NextResponse.json(
      {
        success: fullyDeleted,
        partial: !fullyDeleted && (deletedViaRpc || deletedProfileRows > 0),
        deletedViaRpc,
        deletedAuthUser,
        deletedProfileRows,
        errors,
        message: fullyDeleted
          ? 'Account, authentication credentials, and all database records permanently deleted.'
          : deletedViaRpc || deletedProfileRows > 0
          ? 'Profile data was removed, but permanent auth deletion did not fully complete. See errors for details.'
          : 'Account deletion failed. No permanent deletion confirmation could be verified.',
      },
      { status }
    );

    // Clear cookies only when data was removed or auth user was deleted
    if (fullyDeleted || deletedViaRpc || deletedProfileRows > 0) {
      response.cookies.delete('mergegrid_demo_session');
      response.cookies.delete('mergegrid_demo_onboarded');
      response.cookies.delete('mergegrid_onboarded_uid');
      request.cookies.getAll().forEach((c) => {
        if (c.name.startsWith('sb-') || c.name.startsWith('mergegrid_')) {
          response.cookies.delete(c.name);
        }
      });
    }

    return response;
  } catch (error: unknown) {
    console.error('[api/account/delete] Unexpected route error:', error);
    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred while deleting account.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
