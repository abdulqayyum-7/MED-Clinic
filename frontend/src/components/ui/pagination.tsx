import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { buttonStyles } from './button';
import { cn } from './cn';

/** Up to five page numbers around the current one. */
function visiblePages(page: number, totalPages: number) {
  const first = Math.max(1, Math.min(page - 2, totalPages - 4));
  return Array.from({ length: Math.min(5, totalPages) }, (_, index) => first + index);
}

const step = buttonStyles({ variant: 'secondary', size: 'sm' });
const disabledStep = cn(step, 'pointer-events-none border-line text-muted');

/** Page navigation as links, so every page has its own address. */
export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={step}>
          <ChevronLeft aria-hidden className="size-4" /> Previous
        </Link>
      ) : (
        <span aria-hidden className={disabledStep}>
          <ChevronLeft className="size-4" /> Previous
        </span>
      )}
      <ol className="hidden gap-1 sm:flex">
        {visiblePages(page, totalPages).map((number) => (
          <li key={number}>
            <Link
              href={hrefFor(number)}
              aria-label={`Page ${number}`}
              aria-current={number === page ? 'page' : undefined}
              className={cn(
                'grid size-10 place-items-center rounded-lg text-sm font-semibold',
                number === page ? 'bg-pine-700 text-white' : 'text-ink hover:bg-pine-100',
              )}
            >
              {number}
            </Link>
          </li>
        ))}
      </ol>
      <span className="px-2 text-sm text-muted sm:hidden">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={step}>
          Next <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span aria-hidden className={disabledStep}>
          Next <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}

/** The same control for lists that live inside one page. */
export function PageStepper({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3">
      <button type="button" className={step} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft aria-hidden className="size-4" /> Previous
      </button>
      <span className="text-sm text-muted">
        Page {page} of {totalPages}
      </span>
      <button type="button" className={step} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Next <ChevronRight aria-hidden className="size-4" />
      </button>
    </nav>
  );
}
