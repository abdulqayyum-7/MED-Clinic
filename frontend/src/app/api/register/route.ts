import { apiRequest } from '@/lib/api/server';
import type { LoginResult } from '@/lib/api/types';
import { readJson, routeHandler } from '@/lib/route-handler';

export const POST = routeHandler(async ({ request, log, correlationId }) => {
  const { user } = await apiRequest<LoginResult>('/auth/register', {
    method: 'POST',
    body: await readJson(request),
    correlationId,
  });
  log.info({ userId: user.id }, 'student registered');
  return Response.json({ data: user }, { status: 201 });
});
