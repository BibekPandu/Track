import { randomUUID } from 'node:crypto';
import { STATUS_CODES } from 'node:http';
import { type ArgumentsHost, Catch, type ExceptionFilter, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import type { Env } from '../../config/env.schema.js';
import type { ErrorDetails } from './api-exception.js';
import { mapError } from './error-mapper.js';

export interface ErrorBody {
  success: false;
  statusCode: number;
  statusName: string;
  code: string;
  message: string;
  details: ErrorDetails | null;
  requestId: string;
  timestamp: string;
  path: string;
}

const REQUEST_ID = /^[\w.-]{8,64}$/;

/** Every error leaves the API in the ErrorBody shape. See docs/API_CONVENTIONS.md. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');
  private readonly isDevelopment: boolean;

  constructor(config: ConfigService<Env, true>) {
    this.isDevelopment = config.get('NODE_ENV', { infer: true }) === 'development';
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    if (res.headersSent) return;

    const { exception: mapped, reason, devHint } = mapError(exception);
    const statusCode = mapped.getStatus();
    const requestId = this.requestIdOf(req, res);
    const path = req.originalUrl.split('?')[0] ?? req.path;

    let details: ErrorDetails | null = mapped.details ?? null;
    if (devHint && this.isDevelopment) details = { ...details, hint: devHint };

    const line = `[${requestId}] ${req.method} ${path} ${statusCode} ${mapped.code}${reason ? `: ${reason}` : ''}`;
    if (mapped.code === 'INTERNAL_ERROR') {
      this.logger.error(line, exception instanceof Error ? exception.stack : undefined);
    } else if (statusCode >= 500) {
      this.logger.error(line);
    } else {
      this.logger.warn(line);
    }

    const body: ErrorBody = {
      success: false,
      statusCode,
      statusName: STATUS_CODES[statusCode] ?? 'Error',
      code: mapped.code,
      message: mapped.message,
      details,
      requestId,
      timestamp: new Date().toISOString(),
      path,
    };
    res.status(statusCode).json(body);
  }

  private requestIdOf(req: Request, res: Response): string {
    const existing = res.locals.requestId as string | undefined;
    if (existing) return existing;
    // Rejected before the request-id middleware ran (for example by the CSRF check).
    const sent = req.get('x-request-id');
    const id = sent && REQUEST_ID.test(sent) ? sent : randomUUID();
    res.locals.requestId = id;
    res.setHeader('x-request-id', id);
    return id;
  }
}
