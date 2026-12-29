import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { curatedProblemsCatalog } from '@/lib/problems-data';
import type { Database } from '@/lib/supabase/database.types';

export async function GET() {
  let customCount = 0;
  try {
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
    const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
    if (supabaseUrl && anonKey && !supabaseUrl.includes('placeholder')) {
      const supabase = createClient<Database>(supabaseUrl, anonKey);
      const { count, error } = await supabase
        .from('custom_problems')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'approved');
      if (error) {
        console.error('[api/stats/problems] Supabase count error:', error.message);
      } else if (typeof count === 'number') {
        customCount = count;
      }
    }
  } catch (err) {
    console.error('[api/stats/problems] Failed querying problem count:', err);
  }

  return NextResponse.json({
    curated: curatedProblemsCatalog.length,
    custom: customCount,
    total: curatedProblemsCatalog.length + customCount,
  });
}
