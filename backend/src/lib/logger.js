import { randomUUID } from 'node:crypto';
import pino from 'pino';
import pinoHttp from 'pino-http';
import { config } from '../config.js';

export const CORRELATION_HEADER = 'x-correlation-id';

export const logger = pino({
  level: config.logLevel,
  base: { service: 'med-clinic-api' },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: ['req.headers.authorization', 'req.headers.cookie'],
});

/** Accept a caller's ID only if it is safe to echo into a header and a log line. */
export function resolveCorrelationId(value) {
  return typeof value === 'string' && /^[\w.:-]{1,128}$/.test(value) ? value : randomUUID();
}

export const httpLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const id = resolveCorrelationId(req.headers[CORRELATION_HEADER]);
    res.setHeader(CORRELATION_HEADER, id);
    return id;
  },
  customAttributeKeys: { reqId: 'correlationId' },
  quietReqLogger: true,
  customLogLevel: (_req, res, error) => {
    if (error || res.statusCode >= 500) return 'error';
    return res.statusCode >= 400 ? 'warn' : 'info';
  },
  customSuccessMessage: () => 'request completed',
  customErrorMessage: () => 'request failed',
  serializers: {
    req: ({ method, url }) => ({ method, url }),
    res: ({ statusCode }) => ({ statusCode }),
  },
});
