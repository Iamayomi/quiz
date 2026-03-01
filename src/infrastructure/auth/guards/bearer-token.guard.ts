import { Request } from "express";
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtValidationService } from "../jwt/jwt-validation.service";

@Injectable()
export class BearerTokenGuard implements CanActivate {
  constructor(private readonly jwtValidation: JwtValidationService) { }

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const request = ctx.switchToHttp().getRequest<Request>();

    const auth = request.headers["authorization"];
    if (!auth || !auth.startsWith("Bearer ")) {
      throw new UnauthorizedException("Bearer token required");
    }

    const token = auth.slice(7);
    const payload = await this.jwtValidation.validateToken(token);

    request.user = {
      userId: payload.sub,
      email: payload.email,
      scope: payload.scope,
      roles: payload.roles,
      sub: payload.sub,
      iss: payload.iss,
      aud: payload.aud as string,
      exp: payload.exp,
      iat: payload.iat,
    };
    return true;
  }
}

/**
 * User Context Interface for metadata
 */
export interface UserContext {
  userId: string;
  email?: string;
  scope?: string[];
  roles: string[];
  // JWT claims
  sub: string;
  iss?: string;
  aud?: string;
  exp?: number;
  iat?: number;
  [key: string]: any;
}

/**
 * Extend metadata to include user context
 */
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserContext;
      bearerToken?: string;
    }
  }
}
