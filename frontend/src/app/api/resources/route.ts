import { apiRequest } from '@/lib/api/server';
import type { ClinicSlot, Paginated } from '@/lib/api/types';
import { routeHandler } from '@/lib/route-handler';

export const GET = routeHandler(async ({ request, correlationId }) => {
  const { search } = new URL(request.url);
  return Response.json(
    await apiRequest<Paginated<ClinicSlot>>(`/resources${search}`, { correlationId }),
  );
});
