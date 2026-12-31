/** An expected failure that is safe to describe to the caller. */
export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const unauthorized = (message = 'Sign in to continue.') =>
  new HttpError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'Your account does not have access to this action.') =>
  new HttpError(403, 'FORBIDDEN', message);
export const notFound = (message) => new HttpError(404, 'NOT_FOUND', message);
export const conflict = (code, message) => new HttpError(409, code, message);
export const invalid = (message, details) =>
  new HttpError(422, 'VALIDATION_ERROR', message, details);
