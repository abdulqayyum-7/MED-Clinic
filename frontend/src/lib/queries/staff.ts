import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { request } from '@/lib/api/client';
import type {
  Appointment,
  AppointmentPage,
  AppointmentStatus,
  ClinicSlot,
  Single,
  SlotInput,
} from '@/lib/api/types';
import { queryKeys } from './keys';

const REFRESH_MS = 15_000;

export const useStaffAppointments = (
  status: AppointmentStatus | 'all',
  page: number,
  initialData?: AppointmentPage,
) =>
  useQuery({
    queryKey: queryKeys.staffAppointmentPage(status, page),
    queryFn: () => {
      const search = new URLSearchParams({ page: String(page) });
      if (status !== 'all') search.set('status', status);
      return request<AppointmentPage>(`/api/staff/bookings?${search}`);
    },
    initialData,
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_MS,
  });

function useRefreshClinic() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.staffAppointments });
    void queryClient.invalidateQueries({ queryKey: queryKeys.slots });
  };
}

export function useChangeStatus() {
  const refresh = useRefreshClinic();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      request<Single<Appointment>>(`/api/staff/bookings/${id}`, { method: 'PATCH', body: { status } }),
    onSettled: refresh,
  });
}

/** Creates a slot, or updates the one with the given ID. */
export function useSaveSlot() {
  const refresh = useRefreshClinic();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: Partial<SlotInput> }) =>
      request<Single<ClinicSlot>>(id ? `/api/staff/resources/${id}` : '/api/staff/resources', {
        method: id ? 'PATCH' : 'POST',
        body: input,
      }),
    onSuccess: refresh,
  });
}

export function useRemoveSlot() {
  const refresh = useRefreshClinic();
  return useMutation({
    mutationFn: (id: string) => request<void>(`/api/staff/resources/${id}`, { method: 'DELETE' }),
    onSettled: refresh,
  });
}
