export const DEMO_COOKIE_NAME = 'mergegrid_demo_session';
export const DEMO_COOKIE_VALUE = 'readonly-demo';

export const DEMO_USER = {
  id: 'demo-readonly-user',
  display_name: 'Demo Visitor (Read-Only)',
  username: 'demo_visitor',
  avatar_url: null,
  email: 'demo@mergegrid.local',
  college: 'Demo Sandbox',
  isDemo: true as const,
};

/**
 * Checks whether the current browser context is operating inside the limited
 * read-only demo account.
 */
export function isDemoCookieValue(value: string | undefined | null): boolean {
  return Boolean(value && value.trim().length > 0);
}

export function isClientDemoSession(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie
    .split(';')
    .some((c) => c.trim().startsWith(`${DEMO_COOKIE_NAME}=`));
}

/**
 * Sets the limited read-only demo cookie without forcing onboarding or granting
 * write privileges against Supabase or API mutation routes.
 */
export function activateClientDemoSession(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${DEMO_COOKIE_NAME}=${DEMO_COOKIE_VALUE}; path=/; max-age=86400; SameSite=Lax`;
  document.cookie = 'mergegrid_demo_onboarded=1; path=/; max-age=86400; SameSite=Lax';
}

export function clearClientDemoSession(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${DEMO_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  document.cookie = 'mergegrid_demo_onboarded=; path=/; max-age=0; SameSite=Lax';
}
