import { revalidatePath } from 'next/cache';
import { apiRequest } from '@/lib/api/server';
import type { Appointment, Single } from '@/lib/api/types';
import { requireViewer } from '@/lib/auth/viewer';
import { readJson, routeHandler } from '@/lib/route-handler';

export const PATCH = routeHandler<{ id: string }>(async ({ request, params, log, correlationId }) => {
  const { accessToken: token, id: staffId } = await requireViewer('staff');
  const updated = await apiRequest<Single<Appointment>>(
    `/bookings/${encodeURIComponent(params.id)}/status`,
    { method: 'PATCH', body: await readJson(request), token, correlationId },
  );
  revalidatePath(`/resources/${updated.data.resource.id}`);
  log.info({ appointmentId: params.id, status: updated.data.status, staffId }, 'appointment status changed');
  return Response.json(updated);
});
