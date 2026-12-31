import { revalidatePath } from 'next/cache';
import { apiRequest } from '@/lib/api/server';
import type { Appointment, Single } from '@/lib/api/types';
import { requireViewer } from '@/lib/auth/viewer';
import { routeHandler } from '@/lib/route-handler';

export const POST = routeHandler<{ id: string }>(async ({ params, log, correlationId }) => {
  const { accessToken: token } = await requireViewer('student');
  const cancelled = await apiRequest<Single<Appointment>>(
    `/bookings/${encodeURIComponent(params.id)}/cancel`,
    { method: 'POST', token, correlationId },
  );
  revalidatePath(`/resources/${cancelled.data.resource.id}`);
  log.info({ appointmentId: params.id }, 'appointment cancelled by student');
  return Response.json(cancelled);
});
