'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAuthLink } from './use-sign-in';

export function AuthLink({ to, children }: { to: '/login' | '/register'; children: ReactNode }) {
  return (
    <Link href={useAuthLink(to)} className="inline-block py-1 font-semibold text-pine-700 underline underline-offset-4">
      {children}
    </Link>
  );
}
