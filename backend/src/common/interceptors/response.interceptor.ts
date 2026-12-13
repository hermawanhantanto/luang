import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, map } from 'rxjs';
import { ResponseMessage } from '../decorators/response-message.decorator.js';
import type { ApiResponse } from '../types/api-response.js';

/**
 * Wraps every successful response as `{ status: 'success', data, message }`.
 * The message comes from `@ResponseMessage()`, or `'Success'` by default.
 */
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    const message =
      this.reflector.get(ResponseMessage, context.getHandler()) ?? 'Success';

    return next.handle().pipe(
      map((data) => ({
        status: 'success' as const,
        data: data ?? null,
        message,
      })),
    );
  }
}
