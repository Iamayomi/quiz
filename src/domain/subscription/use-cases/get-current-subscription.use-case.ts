import { Injectable } from "@nestjs/common";
import { StructuredLogger, SubscriptionStatus } from "@/common";
import { SubscriptionRepository, UserRepository } from "@/infrastructure";
import { GetCurrentSubscriptionResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * GetCurrentSubscriptionUseCase
 * @description Use case for fetching the current active subscription of a user.
 */
@Injectable()
export class GetCurrentSubscriptionUseCase {
  private readonly logger = new StructuredLogger(
    GetCurrentSubscriptionUseCase.name
  );

  constructor(
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(userId: string): Promise<GetCurrentSubscriptionResponse> {
    try {
      this.logger.info("Fetching current subscription", { userId });

      if (!userId) {
        this.logger.warn(
          "Get current subscription failed: Missing user_id in payload",
          {
            user_id: userId,
          }
        );
        return ResponseBuilder.error<GetCurrentSubscriptionResponse>(
          createRequiredError("user_id")
        );
      }

      const user = await this.userRepository.findById(userId);
      if (!user) {
        this.logger.warn("Get current subscription failed: User not found", {
          user_id: userId,
        });
        return ResponseBuilder.error<GetCurrentSubscriptionResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      const now = new Date();
      let active = await this.subscriptionRepository.findActiveByUserId(userId);

      if (active?.endsAt && active.endsAt <= now) {
        await this.subscriptionRepository.updateById(active.id!, {
          status: SubscriptionStatus.EXPIRED,
        });
        await this.userRepository.updateById(userId, { is_subscribed: false });
        active = null;
      } else if (active && !user.isSubscribed) {
        await this.userRepository.updateById(userId, { is_subscribed: true });
      }

      const latest =
        active ??
        (await this.subscriptionRepository.findLatestByUserId(userId));

      return ResponseBuilder.success<GetCurrentSubscriptionResponse>(
        {
          subscription: latest ? latest.toJSON() : null,
          is_subscribed: Boolean(active),
        },
        "Subscription fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch current subscription",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetCurrentSubscriptionResponse>(
        createInternalError("Failed to fetch current subscription")
      );
    }
  }
}
