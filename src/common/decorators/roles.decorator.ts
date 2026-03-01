import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from "@nestjs/common";
// import { Request } from "express";

/**
 * HTTP User ID Decorator
 * Extract user ID from authenticated HTTP context
 */
export const HttpUserId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string | undefined => {
    const request = ctx.switchToHttp().getRequest<any>();
    return request.user?.sub;
  }
);

/**
 * HTTP Bearer Token Decorator
 * Extract bearer token from authenticated HTTP context
 */
export const HttpBearerToken = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string | undefined => {
    const request = ctx.switchToHttp().getRequest<any>();
    // const request = ctx.switchToHttp().getRequest<Request>();
    return request.bearerToken;
  }
);

export const ROLES_KEY = "roles";

export const RequireRoles = (...roles: string[]) =>
  SetMetadata(ROLES_KEY, roles);

export const MESSAGE_KEY = "message";

export const Message = (message: string = "Success") =>
  SetMetadata(MESSAGE_KEY, message);

export const IS_PUBLIC_KEY = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
