import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { Appointment, ClinicSlot } from '@/lib/api/types';

export const slot: ClinicSlot = {
  id: '64b7f0000000000000000001',
  title: 'Dental check-up',
  description: 'A routine examination of your teeth and gums.',
  clinician: 'Dr. Omar Malik',
  specialty: 'Dentistry',
  location: 'Health Centre, Room 104',
  startsAt: '2099-01-05T05:30:00.000Z', // 10:30 am on campus
  endsAt: '2099-01-05T06:00:00.000Z',
  capacity: 1,
  available: 1,
};

export const appointment: Appointment = {
  id: '64b7f00000000000000000aa',
  status: 'confirmed',
  reason: 'Knee pain after football',
  createdAt: '2098-12-30T05:00:00.000Z',
  updatedAt: '2098-12-30T05:00:00.000Z',
  resource: { ...slot, id: '64b7f0000000000000000002', title: 'Sports injury assessment' },
  student: { id: '64b7f00000000000000000bb', name: 'Ayesha Khan' },
};

export function renderWithQueries(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

/** Answers fetch by method and path. A reply may be a promise, to hold a request open. */
export function mockApi(routes: Record<string, () => { status: number; body: unknown } | Promise<{ status: number; body: unknown }>>) {
  const fetchMock = jest.fn(async (path: string, init?: { method?: string }) => {
    const key = `${init?.method ?? 'GET'} ${path.split('?')[0]}`;
    const route = routes[key];
    if (!route) throw new Error(`Unexpected request: ${key}`);
    const { status, body } = await route();
    return { ok: status < 400, status, json: async () => body };
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}
