import { apiRequest } from '@/lib/api/server';
import type { ClinicSlot, Single } from '@/lib/api/types';
import { routeHandler } from '@/lib/route-handler';

export const GET = routeHandler<{ id: string }>(async ({ params, correlationId }) =>
  Response.json(
    await apiRequest<Single<ClinicSlot>>(`/resources/${encodeURIComponent(params.id)}`, { correlationId }),
  ),
);
