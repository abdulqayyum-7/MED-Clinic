import { apiRequest } from '@/lib/api/server';
import { routeHandler } from '@/lib/route-handler';

export const dynamic = 'force-dynamic';

export const GET = routeHandler(async ({ log, correlationId }) => {
  const api = await apiRequest('/health', { correlationId, timeoutMs: 8_000 }).then(
    () => 'up' as const,
    () => 'down' as const,
  );
  log[api === 'up' ? 'info' : 'error']({ dependencies: { api } }, 'health check');

  return Response.json(
    {
      status: api === 'up' ? 'healthy' : 'unhealthy',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { api },
    },
    { status: api === 'up' ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
});
