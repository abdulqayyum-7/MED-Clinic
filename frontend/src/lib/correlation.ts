export const CORRELATION_HEADER = 'x-correlation-id';

/** Keeps a caller's ID if it is safe to put in a header and a log line, otherwise creates one. */
export const resolveCorrelationId = (value: string | null) =>
  value && /^[\w.:-]{1,128}$/.test(value) ? value : crypto.randomUUID();
