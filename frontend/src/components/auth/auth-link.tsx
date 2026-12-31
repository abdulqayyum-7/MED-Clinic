'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { type ReactNode, Suspense } from 'react';
import { safePath } from './sign-in';

interface Props {
  to: '/login' | '/register';
  children: ReactNode;
}

const StyledLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="inline-block py-1 font-semibold text-pine-700 underline underline-offset-4">
    {children}
  </Link>
);

function LinkWithDestination({ to, children }: Props) {
  const callbackUrl = safePath(useSearchParams().get('callbackUrl'));
  const href = callbackUrl ? `${to}?callbackUrl=${encodeURIComponent(callbackUrl)}` : to;
  return <StyledLink href={href}>{children}</StyledLink>;
}

/** Links sign-in and registration, keeping the page the visitor was heading for. */
export const AuthLink = ({ to, children }: Props) => (
  <Suspense fallback={<StyledLink href={to}>{children}</StyledLink>}>
    <LinkWithDestination to={to}>{children}</LinkWithDestination>
  </Suspense>
);
