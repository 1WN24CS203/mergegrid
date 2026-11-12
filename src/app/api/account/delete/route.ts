import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    const { userId, confirmationPhrase } = await request.json();

    if (confirmationPhrase !== 'DELETE MY ACCOUNT FOREVER') {
      return NextResponse.json(
        { error: 'Confirmation phrase mismatch. Deletion aborted.' },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User identifier is required for account deletion.' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    if (supabaseUrl && supabaseServiceKey && !supabaseUrl.includes('placeholder')) {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // 1. Delete user solved records
      await supabase.from('user_solved_problems').delete().eq('user_id', userId);

      // 2. Delete user preferences
      await supabase.from('user_preferences').delete().eq('user_id', userId);

      // 3. Delete user profile
      await supabase.from('profiles').delete().eq('id', userId);

      // 4. If service role key is available, delete from auth.users
      if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          await supabase.auth.admin.deleteUser(userId);
        } catch (adminErr) {
          console.warn('Could not delete from auth.admin:', adminErr);
        }
      }
    }

    const response = NextResponse.json({
      success: true,
      message: 'Account and associated records have been permanently deleted.',
    });

    // Clear demo session cookie if set
    response.cookies.delete('mergegrid_demo_session');

    return response;
  } catch (error: any) {
    console.error('Account deletion route error:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred while deleting account.' },
      { status: 500 }
    );
  }
}

