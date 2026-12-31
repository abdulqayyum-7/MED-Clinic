import type { AppointmentStatus } from '@/lib/api/types';

export const queryKeys = {
  slots: ['slots'] as const,
  slotList: (query: string) => ['slots', 'list', query] as const,
  slot: (id: string) => ['slots', 'detail', id] as const,
  myAppointments: ['appointments', 'mine'] as const,
  staffAppointments: ['appointments', 'staff'] as const,
  staffAppointmentPage: (status: AppointmentStatus | 'all', page: number) =>
    ['appointments', 'staff', status, page] as const,
};
