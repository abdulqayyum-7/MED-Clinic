import 'server-only';
import { CORRELATION_HEADER } from '@/lib/correlation';
import { ApiError } from './error';

interface ApiRequest {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string;
  correlationId?: string;
  /** Seconds the response may be reused. Leave out to always fetch fresh data. */
  revalidate?: number;
  timeoutMs?: number;
}

/** Calls the booking API from the server. Its address and access tokens never reach the browser. */
export async function apiRequest<T>(path: string, options: ApiRequest = {}): Promise<T> {
  const { method = 'GET', body, token, correlationId, revalidate, timeoutMs = 15_000 } = options;
  const baseUrl = process.env.API_BASE_URL?.replace(/\/+$/, '');
  if (!baseUrl) throw ApiError.unreachable();

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (correlationId) headers[CORRELATION_HEADER] = correlationId;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      ...(revalidate === undefined ? { cache: 'no-store' } : { next: { revalidate } }),
    });
  } catch {
    throw ApiError.unreachable();
  }

  if (!response.ok) throw await ApiError.fromResponse(response);
  return (response.status === 204 ? undefined : await response.json()) as T;
}
