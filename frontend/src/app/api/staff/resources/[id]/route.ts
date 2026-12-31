import { revalidatePath } from 'next/cache';
import { apiRequest } from '@/lib/api/server';
import type { ClinicSlot, Single } from '@/lib/api/types';
import { requireViewer } from '@/lib/auth/viewer';
import { readJson, routeHandler } from '@/lib/route-handler';

export const PATCH = routeHandler<{ id: string }>(async ({ request, params, log, correlationId }) => {
  const { accessToken: token, id: staffId } = await requireViewer('staff');
  const updated = await apiRequest<Single<ClinicSlot>>(`/resources/${encodeURIComponent(params.id)}`, {
    method: 'PATCH',
    body: await readJson(request),
    token,
    correlationId,
  });
  revalidatePath(`/resources/${params.id}`);
  log.info({ slotId: params.id, staffId }, 'clinic slot updated');
  return Response.json(updated);
});

export const DELETE = routeHandler<{ id: string }>(async ({ params, log, correlationId }) => {
  const { accessToken: token, id: staffId } = await requireViewer('staff');
  await apiRequest(`/resources/${encodeURIComponent(params.id)}`, { method: 'DELETE', token, correlationId });
  revalidatePath(`/resources/${params.id}`);
  log.info({ slotId: params.id, staffId }, 'clinic slot removed');
  return new Response(null, { status: 204 });
});
