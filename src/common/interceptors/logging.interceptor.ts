/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from "@nestjs/common";
import { Request, Response } from "express";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url, ip, headers } = request;
    const user_agent = headers["user-agent"] || "";
    const startTime = Date.now();

    const request_id =
      headers["x-request-id"] ||
      `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const correlation_id = headers["x-correlation-id"] || request_id;

    this.logger.log(
      `📥 ${method} ${url} - ${ip} - ${user_agent}`,
      `Request [${request_id}]`
    );

    return next.handle().pipe(
      tap({
        next: data => {
          const processing_time = Date.now() - startTime;
          this.logger.log(
            `${method} ${url} ${response.statusCode} - ${processing_time}ms`,
            `Response [${request_id}]`
          );
        },
        error: error => {
          const processing_time = Date.now() - startTime;
          this.logger.error(
            `${method} ${url} ${response.statusCode} - ${processing_time}ms - ${error.message}`,
            error.stack,
            `Error [${request_id}]`
          );
        },
      })
    );
  }
}
