import { Request } from "express";
import { ROLES_KEY, UserRole } from "@/common";
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(ctx: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<UserRole[]>(
      ROLES_KEY,
      ctx.getHandler()
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = ctx.switchToHttp().getRequest<Request>();

    if (!user) {
      throw new UnauthorizedException();
    }

    const allowed = requiredRoles.some(role => user.roles?.includes(role));

    if (!allowed) {
      throw new ForbiddenException("Insufficient role");
    }

    return true;
  }
}
