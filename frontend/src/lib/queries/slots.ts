import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { request } from '@/lib/api/client';
import type { ClinicSlot, Paginated, Single } from '@/lib/api/types';
import { queryKeys } from './keys';

export function useSlots(
  filters: { q?: string; available?: boolean; page?: number; limit: number },
  options: { initialData?: Paginated<ClinicSlot>; enabled?: boolean } = {},
) {
  const search = new URLSearchParams({ page: String(filters.page ?? 1), limit: String(filters.limit) });
  if (filters.q) search.set('q', filters.q);
  if (filters.available) search.set('available', 'true');
  const query = search.toString();

  return useQuery({
    queryKey: queryKeys.slotList(query),
    queryFn: () => request<Paginated<ClinicSlot>>(`/api/resources?${query}`),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export const useSlot = (id: string | null) =>
  useQuery({
    queryKey: queryKeys.slot(id ?? ''),
    queryFn: async () => (await request<Single<ClinicSlot>>(`/api/resources/${id}`)).data,
    enabled: id !== null,
    retry: false,
  });
