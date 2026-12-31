'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useState } from 'react';
import { Button, buttonStyles } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import type { Role } from '@/lib/api/types';
import { Logo } from './logo';

const linksFor = (role?: Role) => [
  { href: '/resources', label: 'Clinic slots' },
  ...(role === 'staff'
    ? [{ href: '/staff', label: 'Staff desk' }]
    : [{ href: '/dashboard', label: 'My appointments' }]),
];

/**
 * Reads the session in the browser. Reading it in the root layout instead would
 * make every page dynamic, including the static ones.
 */
export function Header() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  // Remembers the page the menu was opened on, so moving to another page closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const isOpen = openedOn === pathname;

  const links = linksFor(session?.user.role).map(({ href, label }) => {
    const isCurrent = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        aria-current={isCurrent ? 'page' : undefined}
        className={cn(
          'flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-pine-50 hover:text-pine-700',
          isCurrent && 'text-pine-700 underline decoration-2 underline-offset-8',
        )}
      >
        {label}
      </Link>
    );
  });

  const account =
    status === 'authenticated' ? (
      <div className="flex items-center gap-3">
        <span className="text-sm">
          <span className="block font-semibold">{session.user.name}</span>
          <span className="block text-muted capitalize">{session.user.role}</span>
        </span>
        <Button variant="secondary" size="sm" onClick={() => signOut({ callbackUrl: '/' })}>
          Sign out
        </Button>
      </div>
    ) : (
      <div className={cn('flex items-center gap-2', status === 'loading' && 'invisible')}>
        <Link href="/register" className={buttonStyles({ variant: 'quiet', size: 'sm' })}>
          Create account
        </Link>
        <Link href="/login" className={buttonStyles({ size: 'sm' })}>
          Sign in
        </Link>
      </div>
    );

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="shell flex h-18 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden flex-1 gap-1 md:flex">
          {links}
        </nav>
        <div className="hidden md:block">{account}</div>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setOpenedOn(isOpen ? null : pathname)}
          className="-mr-2 grid size-11 place-items-center rounded-lg hover:bg-pine-50 md:hidden"
        >
          {isOpen ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
        </button>
      </div>
      {isOpen && (
        <div id="mobile-menu" className="shell grid gap-4 border-t border-line py-4 md:hidden">
          <nav aria-label="Main" className="-mx-3 grid">
            {links}
          </nav>
          {account}
        </div>
      )}
    </header>
  );
}
