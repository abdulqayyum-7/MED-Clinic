import type { ReactNode } from 'react';

export function AuthCard({ title, intro, children, footer }: { title: string; intro: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="shell grid flex-1 content-center justify-items-center py-12">
      <div className="panel w-full max-w-md p-6 sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted">{intro}</p>
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-5">{footer}</p>
    </div>
  );
}
