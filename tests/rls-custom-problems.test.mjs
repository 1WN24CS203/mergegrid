/**
 * Verifies that an anonymous client with NO session cannot insert into
 * public.custom_problems using the public anon key.
 *
 * Usage:
 *   node tests/rls-custom-problems.test.mjs
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in env.
 */
import { createClient } from '@supabase/supabase-js';

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

if (!url || !anonKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(url, anonKey);
const testId = `rls-probe-${Date.now()}`;

const { data, error } = await supabase
  .from('custom_problems')
  .insert({
    id: testId,
    slug: testId,
    title: 'RLS Probe Should Fail',
    description: 'Verifying anonymous insert is blocked by RLS.',
  })
  .select('id');

if (!error && data && data.length > 0) {
  console.error('FAIL: Anonymous insert into custom_problems SUCCEEDED! Apply supabase/schema.sql in Supabase SQL Editor immediately.');
  process.exit(1);
}

console.log('PASS: Anonymous insert rejected by Supabase RLS ->', error?.message || error?.code || 'blocked');
