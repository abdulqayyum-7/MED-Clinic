import { revalidatePath } from 'next/cache';
import { apiRequest } from '@/lib/api/server';
import type { Appointment, Single } from '@/lib/api/types';
import { requireViewer } from '@/lib/auth/viewer';
import { readJson, routeHandler } from '@/lib/route-handler';

export const GET = routeHandler(async ({ correlationId }) => {
  const { accessToken: token } = await requireViewer('student');
  return Response.json(
    await apiRequest<Single<Appointment[]>>('/bookings/mine', { token, correlationId }),
  );
});

export const POST = routeHandler(async ({ request, log, correlationId }) => {
  const { accessToken: token } = await requireViewer('student');
  const created = await apiRequest<Single<Appointment>>('/bookings', {
    method: 'POST',
    body: await readJson(request),
    token,
    correlationId,
  });
  revalidatePath(`/resources/${created.data.resource.id}`);
  log.info({ appointmentId: created.data.id }, 'appointment created');
  return Response.json(created, { status: 201 });
});
