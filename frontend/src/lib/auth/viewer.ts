import 'server-only';
import { cookies, headers } from 'next/headers';
import type { NextApiRequest } from 'next';
import { getToken } from 'next-auth/jwt';
import { ApiError } from '@/lib/api/error';
import type { Role } from '@/lib/api/types';

export interface Viewer {
  id: string;
  name: string;
  role: Role;
  accessToken: string;
}

/** The signed-in user, read from the encrypted session cookie, or null. */
export async function getViewer(): Promise<Viewer | null> {
  const [requestHeaders, requestCookies] = await Promise.all([headers(), cookies()]);
  // getToken reads only these two fields, and accepts them as plain objects.
  const request = {
    headers: Object.fromEntries(requestHeaders),
    cookies: Object.fromEntries(requestCookies.getAll().map(({ name, value }) => [name, value])),
  } as unknown as NextApiRequest;

  const token = await getToken({ req: request });
  if (!token?.sub || token.accessTokenExpiresAt <= Date.now()) return null;
  return { id: token.sub, name: token.name ?? '', role: token.role, accessToken: token.accessToken };
}

/** Role check for code that returns protected data. It does not rely on the proxy having run. */
export async function requireViewer(role: Role): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) throw new ApiError(401, 'UNAUTHORIZED', 'Your session has ended. Sign in again.');
  if (viewer.role !== role) {
    throw new ApiError(403, 'FORBIDDEN', 'Your account does not have access to this action.');
  }
  return viewer;
}
