import { createBrowserClient } from '@supabase/ssr';

function sanitizeSupabaseUrl(url?: string): string {
  if (!url) return '';
  return url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
}

let browserClient: ReturnType<typeof createBrowserClient<any>> | null = null;

export function createClient() {
  if (browserClient) return browserClient;

  const url = sanitizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

  browserClient = createBrowserClient<any>(url, key, {
    cookieOptions: {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    },
  });
  return browserClient;
}
