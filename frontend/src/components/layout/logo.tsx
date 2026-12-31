import Link from 'next/link';
import { site } from '@/lib/site';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight">
      <svg aria-hidden viewBox="0 0 32 32" className="size-8">
        <rect width="32" height="32" rx="9" className="fill-pine-700" />
        <path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#fff" />
        <circle cx="25.5" cy="25.5" r="3.5" className="fill-amber-300" />
      </svg>
      {site.name}
    </Link>
  );
}
