import { apiRequest } from '@/lib/api/server';
import type { ClinicSlot, Single } from '@/lib/api/types';
import { requireViewer } from '@/lib/auth/viewer';
import { readJson, routeHandler } from '@/lib/route-handler';

export const POST = routeHandler(async ({ request, log, correlationId }) => {
  const { accessToken: token, id: staffId } = await requireViewer('staff');
  const created = await apiRequest<Single<ClinicSlot>>('/resources', {
    method: 'POST',
    body: await readJson(request),
    token,
    correlationId,
  });
  log.info({ slotId: created.data.id, staffId }, 'clinic slot published');
  return Response.json(created, { status: 201 });
});
