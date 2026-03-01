import { Injectable } from "@nestjs/common";
import { StructuredLogger, SubscriptionStatus } from "@/common";
import { SubscriptionRepository, UserRepository } from "@/infrastructure";
import { CancelSubscriptionDto } from "@/presentation/subscription/dtos";
import { SubscriptionActionResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * CancelSubscriptionUseCase
 * @description Use case for canceling an active subscription.
 * The subscription will be marked as canceled but will remain active until the end of the billing cycle.
 */
@Injectable()
export class CancelSubscriptionUseCase {
  private readonly logger = new StructuredLogger(
    CancelSubscriptionUseCase.name
  );

  constructor(
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(
    payload: CancelSubscriptionDto
  ): Promise<SubscriptionActionResponse> {
    try {
      const { user_id } = payload;

      this.logger.info("Canceling subscription", { userId: user_id });

      if (!user_id) {
        this.logger.warn(
          "Cancel subscription failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createRequiredError("user_id")
        );
      }

      const user = await this.userRepository.findById(user_id);
      if (!user) {
        this.logger.warn("Cancel subscription failed: User not found", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      const active =
        await this.subscriptionRepository.findActiveByUserId(user_id);
      if (!active) {
        this.logger.warn(
          "Cancel subscription failed: No active subscription found for user",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createBadRequestError("No active subscription to cancel", "user_id")
        );
      }

      const canceledAt = new Date();
      const updated = await this.subscriptionRepository.updateById(active.id!, {
        status: SubscriptionStatus.CANCELED,
        canceled_at: canceledAt,
      });

      if (!updated) {
        this.logger.warn(
          "Failed to cancel subscription: Database update failed",
          {
            subscriptionId: active.id,
          }
        );
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createInternalError("Failed to cancel subscription")
        );
      }

      await this.userRepository.updateById(user_id, { is_subscribed: false });

      return ResponseBuilder.success<SubscriptionActionResponse>(
        {
          subscription: updated.toJSON(),
          is_subscribed: false,
        },
        "Subscription canceled successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to cancel subscription",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<SubscriptionActionResponse>(
        createInternalError("Failed to cancel subscription")
      );
    }
  }
}
