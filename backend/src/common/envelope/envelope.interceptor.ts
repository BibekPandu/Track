import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { STATUS_CODES } from 'node:http';
import type { Request, Response } from 'express';
import { map } from 'rxjs';
import { PaginatedResult, type PaginationMeta } from '../pagination/paginated-result.js';
import { RESPONSE_MESSAGE_KEY } from './response-message.decorator.js';

export interface SuccessBody<T = unknown> {
  success: true;
  statusCode: number;
  statusName: string;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

const HTTP_CODE_METADATA = '__httpCode__'; // Nest's @HttpCode() metadata key

const DEFAULT_MESSAGES: Record<string, string> = {
  GET: 'Fetched successfully.',
  PATCH: 'Updated successfully.',
  PUT: 'Updated successfully.',
  DELETE: 'Deleted successfully.',
};

/** Wraps every successful response in the SuccessBody shape. See docs/API_CONVENTIONS.md. */
@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const customMessage = this.reflector.getAllAndOverride<string | undefined>(RESPONSE_MESSAGE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    // Nest sets the status after interceptors run, so read what it is about to set.
    const statusCode =
      this.reflector.get<number | undefined>(HTTP_CODE_METADATA, context.getHandler()) ?? (req.method === 'POST' ? 201 : 200);

    return next.handle().pipe(
      map((payload: unknown): SuccessBody => {
        const message =
          customMessage ??
          (req.method === 'POST' ? (statusCode === 201 ? 'Created successfully.' : 'Success.') : DEFAULT_MESSAGES[req.method]) ??
          'Success.';
        const body: SuccessBody = {
          success: true,
          statusCode,
          statusName: STATUS_CODES[statusCode] ?? 'OK',
          message,
          data: payload instanceof PaginatedResult ? payload.items : (payload ?? {}),
        };
        if (payload instanceof PaginatedResult) body.meta = payload.meta;
        res.status(statusCode);
        return body;
      }),
    );
  }
}
