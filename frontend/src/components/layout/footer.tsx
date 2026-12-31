import Link from 'next/link';
import { site } from '@/lib/site';

export function Footer() {
  return (
    <footer className="bg-pine-900 text-pine-100">
      <div className="shell grid gap-8 py-10 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="grid gap-1.5">
          <p className="font-display text-lg font-bold text-white">{site.name}</p>
          <p>Open Monday to Friday, 9 am to 5 pm.</p>
          <p>
            In a medical emergency, call Rescue on{' '}
            <a href="tel:1122" className="font-semibold text-white underline underline-offset-4">
              1122
            </a>
            .
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          {[
            ['/resources', 'Clinic slots'],
            ['/dashboard', 'My appointments'],
          ].map(([href, label]) => (
            <Link key={href} href={href!} className="py-2 underline-offset-4 hover:text-white hover:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/15">
        <p className="shell flex flex-wrap justify-between gap-x-6 gap-y-1 py-4 text-sm">
          <span>
            Built by <strong className="text-white">{site.author.name}</strong>, registration{' '}
            <strong className="text-white">{site.author.registration}</strong>
          </span>
          <span>{site.course}</span>
        </p>
      </div>
    </footer>
  );
}
