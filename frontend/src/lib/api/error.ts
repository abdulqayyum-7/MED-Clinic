export type FieldErrors = Record<string, string>;

interface ErrorBody {
  error?: { code?: string; message?: string; details?: FieldErrors };
}

/** A failed API call. `message` comes from the API and is written for the person using the app. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: FieldErrors = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static unreachable() {
    return new ApiError(
      503,
      'SERVICE_UNAVAILABLE',
      'The booking service is not responding. Please try again in a moment.',
    );
  }

  static async fromResponse(response: Response) {
    const body = (await response.json().catch(() => null)) as ErrorBody | null;
    return new ApiError(
      response.status,
      body?.error?.code ?? 'UNKNOWN',
      body?.error?.message ?? 'Something went wrong. Please try again.',
      body?.error?.details,
    );
  }

  toResponse() {
    const { status, code, message, details } = this;
    return Response.json({ error: { code, message, details } }, { status });
  }
}

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
