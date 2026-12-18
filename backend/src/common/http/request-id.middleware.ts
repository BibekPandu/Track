import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const REQUEST_ID = /^[\w.-]{8,64}$/;

/**
 * Gives every request an id (from `x-request-id` if it looks safe, otherwise a new one), echoes it
 * in the response header and, in development, logs one line per request. No bodies, headers,
 * cookies or query strings are ever logged.
 */
export function requestIdMiddleware(logAccess: boolean) {
  const logger = new Logger('HTTP');
  return (req: Request, res: Response, next: NextFunction): void => {
    const sent = req.get('x-request-id');
    const id = sent && REQUEST_ID.test(sent) ? sent : randomUUID();
    res.locals.requestId = id;
    res.setHeader('x-request-id', id);
    if (logAccess) {
      const started = process.hrtime.bigint();
      res.on('finish', () => {
        const ms = Number(process.hrtime.bigint() - started) / 1e6;
        logger.log(`${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode} ${ms.toFixed(1)}ms rid=${id}`);
      });
    }
    next();
  };
}
