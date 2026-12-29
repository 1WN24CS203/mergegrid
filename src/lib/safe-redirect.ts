/**
 * Strictly validates post-login / OAuth / onboarding redirect targets so
 * attackers cannot abuse ?redirect= to send users to external origins.
 */
export function getSafeRedirect(
  rawRedirect: string | null | undefined,
  fallback: string = '/dashboard',
  disallowPrefixes: string[] = []
): string {
  if (!rawRedirect || typeof rawRedirect !== 'string') return fallback;

  const candidate = rawRedirect.trim();
  if (!candidate) return fallback;

  // Reject control characters or backslashes (which some browsers treat as slashes)
  if (/[\u0000-\u001F\u007F\\]/.test(candidate)) return fallback;

  // Decode repeatedly up to 2 times to defeat double-encoding like %2f%2fevil.com
  try {
    const decoded = decodeURIComponent(candidate);
    if (decoded !== candidate) {
      if (/[\u0000-\u001F\u007F\\]/.test(decoded)) return fallback;
      if (decoded.startsWith('//') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(decoded)) {
        return fallback;
      }
    }
  } catch {
    return fallback;
  }

  // Must be a single-leading-slash relative path
  if (!candidate.startsWith('/') || candidate.startsWith('//')) {
    return fallback;
  }

  // Reject scheme-like prefixes or userinfo tricks (`/@evil.com`, `/https://...`)
  if (/^\/[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate) || candidate.startsWith('/@')) {
    return fallback;
  }

  // Verify parsed URL stays strictly on the same dummy origin
  try {
    const base = new URL('http://mergegrid.local');
    const resolved = new URL(candidate, base);
    if (resolved.origin !== base.origin) return fallback;

    const normalized = `${resolved.pathname}${resolved.search}${resolved.hash}`;
    for (const prefix of disallowPrefixes) {
      if (resolved.pathname === prefix || resolved.pathname.startsWith(`${prefix}/`)) {
        return fallback;
      }
    }
    return normalized;
  } catch {
    return fallback;
  }
}
