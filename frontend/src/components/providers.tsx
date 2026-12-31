'use client';

import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider, signOut } from 'next-auth/react';
import { type ReactNode, useState } from 'react';
import { ApiError } from '@/lib/api/error';

const isExpiredSession = (error: unknown) => error instanceof ApiError && error.status === 401;

const createQueryClient = () =>
  new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (!isExpiredSession(error)) return;
        const callbackUrl = encodeURIComponent(window.location.pathname);
        void signOut({ callbackUrl: `/login?callbackUrl=${callbackUrl}` });
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        // Retrying helps with an outage, not with a request the API has refused.
        retry: (failures, error) =>
          failures < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      },
    },
  });

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </SessionProvider>
  );
}
