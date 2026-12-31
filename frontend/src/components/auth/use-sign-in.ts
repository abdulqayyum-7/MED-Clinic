'use client';

import { useSearchParams } from 'next/navigation';
import { getSession, signIn } from 'next-auth/react';

/** Only paths on this site are accepted, so a crafted link cannot send people elsewhere after sign-in. */
const safePath = (value: string | null) => (value && /^\/(?![/\\])/.test(value) ? value : null);

/** Signs in and opens the page the user was heading for. Returns a message if it fails. */
export function useSignIn() {
  const callbackUrl = safePath(useSearchParams().get('callbackUrl'));

  return async (username: string, password: string): Promise<string | null> => {
    const result = await signIn('credentials', { username, password, redirect: false }).catch(() => undefined);
    if (!result?.ok) return result?.error ?? 'We could not reach the clinic. Check your connection and try again.';

    const session = await getSession();
    // A full page load, because the router may hold redirects it cached while signed out.
    window.location.assign(callbackUrl ?? (session?.user.role === 'staff' ? '/staff' : '/dashboard'));
    return null;
  };
}

/** Carries the destination between the sign-in and registration pages. */
export function useAuthLink(path: '/login' | '/register') {
  const callbackUrl = safePath(useSearchParams().get('callbackUrl'));
  return callbackUrl ? `${path}?callbackUrl=${encodeURIComponent(callbackUrl)}` : path;
}
