import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerSupabase } from '@/lib/supabase/server';
import {
  claimMainHeadRole,
  getSessionActor,
  listGovernanceRoles,
  setDelegatedHeadRole,
} from '@/lib/course-governance-store';

export async function GET() {
  const actor = await getSessionActor();
  const { roles } = await listGovernanceRoles();

  const mainHead = roles.find((r) => r.role === 'main_head') ?? null;
  const heads = roles.filter((r) => r.role === 'head');
  const myEntry = actor ? roles.find((r) => r.userId === actor.userId) : null;

  let directoryUsers: Array<{ id: string; displayName: string; username: string }> = [];
  if (myEntry?.role === 'main_head') {
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    if (supabaseUrl && !supabaseUrl.includes('placeholder')) {
      try {
        const supabase = await createServerSupabase();
        const { data } = await supabase
          .from('profiles')
          .select('id, display_name, username')
          .order('created_at', { ascending: false })
          .limit(50);
        if (Array.isArray(data)) {
          directoryUsers = data
            .filter((p) => p.id !== actor?.userId)
            .map((p) => ({
              id: p.id,
              displayName: p.display_name || p.username || 'Member',
              username: p.username || 'member',
            }));
        }
      } catch {
        // Ignore directory lookup error
      }
    }
  }

  return NextResponse.json({
    actor: actor ? { userId: actor.userId, displayName: actor.displayName, username: actor.username } : null,
    myRole: myEntry?.role ?? 'member',
    hasMainHead: Boolean(mainHead),
    mainHead,
    heads,
    directoryUsers,
  });
}

export async function POST(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) {
    return NextResponse.json(
      { error: 'Please sign in first to claim or manage course governance roles.' },
      { status: 401 }
    );
  }

  let body: {
    action?: string;
    targetUserId?: string;
    targetDisplayName?: string;
    targetUsername?: string;
    usernameOrId?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (body.action === 'claim_main_head') {
    const result = await claimMainHeadRole(actor);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }
    return NextResponse.json({ success: true, role: 'main_head', entry: result.entry });
  }

  if (body.action === 'appoint_head' || body.action === 'revoke_head') {
    let targetUserId = (body.targetUserId || '').trim();
    let targetDisplayName = (body.targetDisplayName || '').trim();
    let targetUsername = (body.targetUsername || '').trim();

    if (!targetUserId && body.usernameOrId) {
      const lookup = body.usernameOrId.trim().replace(/^@/, '');
      const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
      if (supabaseUrl && !supabaseUrl.includes('placeholder')) {
        try {
          const supabase = await createServerSupabase();
          const { data: prof } = await supabase
            .from('profiles')
            .select('id, display_name, username')
            .or(`username.eq.${lookup},id.eq.${lookup}`)
            .maybeSingle();
          if (prof) {
            targetUserId = prof.id;
            targetDisplayName = prof.display_name || prof.username || lookup;
            targetUsername = prof.username || lookup;
          }
        } catch {
          // Fall through
        }
      }
    }

    if (!targetUserId) {
      return NextResponse.json(
        { error: 'Could not find that user profile. Select a registered user or enter an exact username.' },
        { status: 404 }
      );
    }

    const result = await setDelegatedHeadRole({
      actor,
      targetUserId,
      targetDisplayName: targetDisplayName || targetUsername || 'Appointed Head',
      targetUsername: targetUsername || 'head',
      grant: body.action === 'appoint_head',
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Unknown governance action.' }, { status: 400 });
}
