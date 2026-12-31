import { apiRequest } from '@/lib/api/server';
import type { AppointmentPage } from '@/lib/api/types';
import { requireViewer } from '@/lib/auth/viewer';
import { routeHandler } from '@/lib/route-handler';

export const GET = routeHandler(async ({ request, correlationId }) => {
  const { accessToken: token } = await requireViewer('staff');
  const { search } = new URL(request.url);
  return Response.json(await apiRequest<AppointmentPage>(`/bookings${search}`, { token, correlationId }));
});
