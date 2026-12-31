import type { ReactNode } from 'react';
import { cn } from './cn';

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-2xl border border-dashed border-field px-6 py-10 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      <p className="max-w-md text-muted">{children}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/** Placeholder rows shown while a list loads. */
export function ListSkeleton({ rows = 3, label, className }: { rows?: number; label: string; className?: string }) {
  return (
    <div role="status" className={cn('grid gap-3', className)}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-28 animate-pulse rounded-2xl border border-line bg-white" />
      ))}
    </div>
  );
}
