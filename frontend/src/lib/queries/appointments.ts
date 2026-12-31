import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { request } from '@/lib/api/client';
import type { Appointment, ClinicSlot, NewAppointment, Single } from '@/lib/api/types';
import { queryKeys } from './keys';

const REFRESH_MS = 20_000;

export const useMyAppointments = () =>
  useQuery({
    queryKey: queryKeys.myAppointments,
    queryFn: async () => (await request<Single<Appointment[]>>('/api/bookings')).data,
    refetchInterval: REFRESH_MS, // picks up a confirmation from the clinic without a reload
  });

const pendingAppointment = (slot: ClinicSlot, reason: string): Appointment => {
  const now = new Date().toISOString();
  return {
    id: `sending-${slot.id}`,
    status: 'pending',
    reason,
    createdAt: now,
    updatedAt: now,
    resource: slot,
    student: { id: '', name: '' },
    isSending: true,
  };
};

/** Books a slot. The appointment is listed at once, and taken out again if the API refuses it. */
export function useCreateAppointment() {
  const queryClient = useQueryClient();
  const key = queryKeys.myAppointments;

  return useMutation({
    mutationFn: async ({ slot, reason }: { slot: ClinicSlot; reason: string }) => {
      const body: NewAppointment = { resourceId: slot.id, reason };
      return (await request<Single<Appointment>>('/api/bookings', { method: 'POST', body })).data;
    },
    onMutate: async ({ slot, reason }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Appointment[]>(key);
      const optimistic = pendingAppointment(slot, reason);
      queryClient.setQueryData<Appointment[]>(key, [optimistic, ...(previous ?? [])]);
      return { previous, optimisticId: optimistic.id };
    },
    onSuccess: (created, _input, context) => {
      queryClient.setQueryData<Appointment[]>(key, (current = []) =>
        current.map((item) => (item.id === context.optimisticId ? created : item)),
      );
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData<Appointment[]>(key, context?.previous ?? []);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: queryKeys.slots });
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      request<Single<Appointment>>(`/api/bookings/${id}/cancel`, { method: 'POST' }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.myAppointments });
      void queryClient.invalidateQueries({ queryKey: queryKeys.slots });
    },
  });
}
