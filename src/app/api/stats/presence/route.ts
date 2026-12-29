import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';

/**
 * Returns an honest aggregate count of distinct developers who solved a problem
 * in the last hour via the SECURITY DEFINER RPC `get_recent_solves_count`.
 * Never fabricates a number when unavailable.
 */
export async function GET() {
  try {
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '')
      .trim()
      .replace(/\/rest\/v1\/?$/, '')
      .replace(/\/+$/, '');
    const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

    if (!supabaseUrl || !anonKey || supabaseUrl.includes('placeholder')) {
      return NextResponse.json({ recentDevelopersLastHour: null, available: false });
    }

    const supabase = createClient<Database>(supabaseUrl, anonKey);
    const { data, error } = await supabase.rpc('get_recent_solves_count' as never);

    if (error) {
      return NextResponse.json({ recentDevelopersLastHour: null, available: false });
    }

    return NextResponse.json({
      recentDevelopersLastHour: typeof data === 'number' ? data : null,
      available: typeof data === 'number',
    });
  } catch (err) {
    console.warn('[api/stats/presence] Failed querying recent solves:', err);
    return NextResponse.json({ recentDevelopersLastHour: null, available: false });
  }
}
