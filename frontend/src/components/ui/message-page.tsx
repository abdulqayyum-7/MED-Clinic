import type { ReactNode } from 'react';

/** Layout for pages that say one thing and offer a way on. */
export function MessagePage({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <div className="shell grid flex-1 content-center justify-items-start gap-4 py-20">
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
      <p className="max-w-xl text-lg text-muted">{children}</p>
      <div className="mt-4 flex flex-wrap gap-3">{actions}</div>
    </div>
  );
}
