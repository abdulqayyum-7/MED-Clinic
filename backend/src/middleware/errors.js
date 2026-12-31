import { HttpError, notFound } from '../lib/errors.js';

export const routeNotFound = (req) => {
  throw notFound(`No route matches ${req.method} ${req.path}.`);
};

function normalise(error) {
  if (error instanceof HttpError) return error;
  if (error?.type === 'entity.parse.failed') {
    return new HttpError(400, 'INVALID_JSON', 'The request body is not valid JSON.');
  }
  if (error?.type === 'entity.too.large') {
    return new HttpError(413, 'BODY_TOO_LARGE', 'The request body is too large.');
  }
  return null;
}

// Express recognises error handlers by their four parameters.
export function errorHandler(error, req, res, _next) {
  const known = normalise(error);
  if (!known) req.log.error({ err: error }, 'unhandled error');
  const { status, code, message, details } = known ?? {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong on our side. Please try again.',
  };
  res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });
}
