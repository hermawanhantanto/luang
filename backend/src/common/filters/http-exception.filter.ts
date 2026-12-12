import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { ApiResponse } from '../types/api-response.js';

/**
 * Turns every error into `{ status: 'error', data: null, message }`.
 * Known HTTP errors keep their status code and message; anything else is
 * logged and returned as a 500 without details.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    // Known errors: NotFoundException, 401 from a guard, 400 from the pipe...
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      const raw =
        typeof response === 'string'
          ? response
          : (response as { message?: string | string[] }).message;

      // The validation pipe sends a list of problems: keep only the first one
      const message = Array.isArray(raw) ? raw[0] : raw;

      const body: ApiResponse<null> = {
        status: 'error',
        data: null,
        message: message ?? exception.message,
      };
      httpAdapter.reply(ctx.getResponse(), body, exception.getStatus());
      return;
    }

    // Unknown errors (bugs, database down): log details, hide them from clients
    const path = httpAdapter.getRequestUrl(ctx.getRequest());
    this.logger.error(
      `Unhandled error on ${path}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    const body: ApiResponse<null> = {
      status: 'error',
      data: null,
      message: 'Internal server error',
    };
    httpAdapter.reply(
      ctx.getResponse(),
      body,
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
