import { Request } from "express";
import { SUBSCRIPTION_KEY, SubscriptionStatus } from "@/common";
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { SubscriptionRepository, UserRepository } from "@/infrastructure";

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly userRepository: UserRepository
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const requiresSubscription = this.reflector.getAllAndOverride<boolean>(
      SUBSCRIPTION_KEY,
      [ctx.getHandler(), ctx.getClass()]
    );

    if (!requiresSubscription) {
      return true;
    }

    const { user } = ctx.switchToHttp().getRequest<Request>();

    if (!user?.sub) {
      throw new UnauthorizedException();
    }

    const active = await this.subscriptionRepository.findActiveByUserId(
      user.sub
    );

    if (!active) {
      throw new ForbiddenException("Active subscription required");
    }

    const now = new Date();
    if (active.endsAt && active.endsAt <= now) {
      await this.subscriptionRepository.updateById(active.id, {
        status: SubscriptionStatus.EXPIRED,
      });
      await this.userRepository.updateById(user.sub, { is_subscribed: false });
      throw new ForbiddenException("Subscription expired");
    }

    return true;
  }
}
