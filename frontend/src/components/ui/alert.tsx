import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from './cn';

/** A message beside the thing it is about. Errors interrupt a screen reader, successes wait. */
export function Alert({
  tone,
  title,
  children,
  className,
}: {
  tone: 'error' | 'success';
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const isError = tone === 'error';
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'flex gap-3 rounded-lg border px-4 py-3',
        isError
          ? 'border-danger-600/40 bg-danger-50 text-danger-700'
          : 'border-pine-600/40 bg-pine-50 text-pine-900',
        className,
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
