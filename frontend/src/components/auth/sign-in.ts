'use client';

import { getSession, signIn } from 'next-auth/react';

const PLACEHOLDER_ORIGIN = 'http://site.invalid';

/** Only paths on this site are accepted, so a crafted link cannot send people elsewhere after sign-in. */
export function safePath(value: string | null): string | null {
  if (!value?.startsWith('/') || !URL.canParse(value, PLACEHOLDER_ORIGIN)) return null;
  // Parsed the way a browser would, which exposes tricks such as "//host" and tabs between slashes.
  const { origin, pathname, search } = new URL(value, PLACEHOLDER_ORIGIN);
  return origin === PLACEHOLDER_ORIGIN ? `${pathname}${search}` : null;
}

/** Signs in and opens the page the user was heading for. Returns a message if it fails. */
export async function signInAndContinue(username: string, password: string): Promise<string | null> {
  const result = await signIn('credentials', { username, password, redirect: false }).catch(() => undefined);
  if (!result?.ok) return result?.error ?? 'We could not reach the clinic. Check your connection and try again.';

  const session = await getSession();
  const callbackUrl = safePath(new URLSearchParams(window.location.search).get('callbackUrl'));
  // A full page load, because the router may hold redirects it cached while signed out.
  window.location.assign(callbackUrl ?? (session?.user.role === 'staff' ? '/staff' : '/dashboard'));
  return null;
}
