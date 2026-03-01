import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Response } from "express";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { MESSAGE_KEY } from "../decorators";

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const path = req.url;

    return next.handle().pipe(
      map(data => {
        const message = this.reflector.getAllAndOverride<string>(MESSAGE_KEY, [
          context.getHandler(),
          context.getClass(),
        ]);

        if (typeof data === "string" && data.trim().length)
          return {
            statusCode: res.statusCode || 200,
            response: data,
            timestamp: new Date().toISOString(),
            path,
            requestId: req.headers["x-request-id"] || undefined,
          };

        if (data && typeof data === "object" && "statusCode" in data) {
          const payload = { ...(data as Record<string, unknown>) };
          const payloadStatus =
            typeof payload.statusCode === "number"
              ? payload.statusCode
              : res.statusCode || 200;
          const requestId = req.headers["x-request-id"] || undefined;

          if (payloadStatus >= 400) {
            res.status(payloadStatus);
          }

          if (!("message" in payload) && message) {
            payload.message = message;
          }

          payload.statusCode = payloadStatus;
          payload.timestamp = new Date().toISOString();
          payload.path = path;
          payload.requestId = requestId;

          return payload;
        }

        if (
          data &&
          typeof data === "object" &&
          ("code" in data || "validationErrors" in data)
        ) {
          const payloadStatus =
            typeof (data as Record<string, unknown>).statusCode === "number"
              ? ((data as Record<string, unknown>).statusCode as number)
              : res.statusCode || 400;
          res.status(payloadStatus);
          return {
            ...(data as Record<string, unknown>),
            statusCode: payloadStatus,
            timestamp: new Date().toISOString(),
            path,
            requestId: req.headers["x-request-id"] || undefined,
          };
        }

        return {
          statusCode: res.statusCode || 200,
          message: message,
          data,
          timestamp: new Date().toISOString(),
          path,
          requestId: req.headers["x-request-id"] || undefined,
        };
      })
    );
  }
}
