import { type NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { CORRELATION_HEADER, resolveCorrelationId } from '@/lib/correlation';
import { logger } from '@/lib/logger';

const isWithin = (path: string, section: string) => path === section || path.startsWith(`${section}/`);

/** Returns where to send the visitor instead, or null if they may continue. */
async function redirectTarget(request: NextRequest): Promise<URL | null> {
  const { pathname, search } = request.nextUrl;
  const isDashboard = isWithin(pathname, '/dashboard');
  const isStaffArea = isWithin(pathname, '/staff');
  if (!isDashboard && !isStaffArea) return null;

  const token = await getToken({ req: request });
  if (!token || token.accessTokenExpiresAt <= Date.now()) {
    const login = new URL('/login', request.url);
    login.searchParams.set('callbackUrl', `${pathname}${search}`);
    return login;
  }
  if (isStaffArea && token.role !== 'staff') return new URL('/access-denied', request.url);
  if (isDashboard && token.role !== 'student') return new URL('/staff', request.url);
  return null;
}

/**
 * Runs before every page and Route Handler (Next.js 16 renamed `middleware.ts` to `proxy.ts`).
 * It gives the request a correlation ID and guards /dashboard and /staff.
 */
export async function proxy(request: NextRequest) {
  const correlationId = resolveCorrelationId(request.headers.get(CORRELATION_HEADER));
  const log = logger.child({ correlationId, method: request.method, path: request.nextUrl.pathname });
  log.info('request received');

  const target = await redirectTarget(request);
  let response: NextResponse;
  if (target) {
    log.info({ to: target.pathname }, 'request redirected');
    response = NextResponse.redirect(target);
  } else {
    const headers = new Headers(request.headers);
    headers.set(CORRELATION_HEADER, correlationId);
    response = NextResponse.next({ request: { headers } });
  }
  response.headers.set(CORRELATION_HEADER, correlationId);
  return response;
}

export const config = {
  // Everything except build output and files with an extension.
  matcher: ['/((?!_next/static|_next/image|.*\\.[\\w]+$).*)'],
};
