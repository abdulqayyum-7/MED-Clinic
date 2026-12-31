import 'server-only';
import type { Logger } from 'pino';
import { ApiError } from '@/lib/api/error';
import { CORRELATION_HEADER, resolveCorrelationId } from '@/lib/correlation';
import { logger } from '@/lib/logger';

interface Context<P> {
  request: Request;
  params: P;
  log: Logger;
  correlationId: string;
}

/**
 * Wraps a Route Handler with a request-scoped logger and consistent error responses.
 * The proxy has already put a correlation ID on every request that gets here.
 */
export function routeHandler<P = Record<string, never>>(run: (context: Context<P>) => Promise<Response>) {
  return async (request: Request, { params }: { params: Promise<P> }) => {
    const startedAt = performance.now();
    const correlationId = resolveCorrelationId(request.headers.get(CORRELATION_HEADER));
    const log = logger.child({
      correlationId,
      method: request.method,
      path: new URL(request.url).pathname,
    });

    let response: Response;
    try {
      response = await run({ request, params: await params, log, correlationId });
    } catch (error) {
      if (error instanceof ApiError) {
        log.warn({ status: error.status, code: error.code }, error.message);
        response = error.toResponse();
      } else {
        log.error({ err: error }, 'unhandled error');
        response = new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.').toResponse();
      }
    }

    log.info(
      { status: response.status, durationMs: Math.round(performance.now() - startedAt) },
      'request completed',
    );
    return response;
  };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, 'INVALID_JSON', 'The request body is not valid JSON.');
  }
}
