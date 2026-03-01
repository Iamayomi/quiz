import { Injectable } from "@nestjs/common";
import { StructuredLogger, SubscriptionStatus } from "@/common";
import {
  SubscriptionPlanRepository,
  SubscriptionRepository,
  UserRepository,
} from "@/infrastructure";
import { StartSubscriptionDto } from "@/presentation/subscription/dtos";
import { SubscriptionActionResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";
import { SubscriptionEntity } from "../entities";

/**
 * StartSubscriptionUseCase
 * @description Use case for starting a new subscription for a user.
 */
@Injectable()
export class StartSubscriptionUseCase {
  private readonly logger = new StructuredLogger(StartSubscriptionUseCase.name);

  constructor(
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository,
    private readonly userRepository: UserRepository
  ) {}

  private addMonths(date: Date, months: number): Date {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  }

  async execute(
    payload: StartSubscriptionDto
  ): Promise<SubscriptionActionResponse> {
    try {
      const { user_id, plan_id, provider, provider_ref, metadata, channel } =
        payload;

      this.logger.info("Starting subscription", { userId: user_id, plan_id });

      if (!user_id) {
        this.logger.warn(
          "Start subscription failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createRequiredError("user_id")
        );
      }

      if (!plan_id) {
        this.logger.warn(
          "Start subscription failed: Missing plan_id in payload",
          {
            plan_id: payload.plan_id,
          }
        );
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createRequiredError("plan_id")
        );
      }

      const user = await this.userRepository.findById(user_id);
      if (!user) {
        this.logger.warn("Start subscription failed: User not found", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      const existing =
        await this.subscriptionRepository.findActiveByUserId(user_id);
      if (existing) {
        this.logger.warn(
          "Start subscription failed: Active subscription already exists for user",
          {
            user_id: payload.user_id,
            existing_subscription_id: existing.id,
          }
        );
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createBadRequestError("Active subscription already exists", "plan_id")
        );
      }

      const planDetails =
        await this.subscriptionPlanRepository.findByIdIncludingInactive(
          plan_id
        );
      if (!planDetails) {
        this.logger.warn(
          "Start subscription failed: Subscription plan not found",
          {
            plan_id: payload.plan_id,
          }
        );
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createBadRequestError("Invalid subscription plan", "plan_id")
        );
      }
      if (!planDetails.isActive) {
        this.logger.warn(
          "Start subscription failed: Subscription plan is inactive",
          {
            plan_id: payload.plan_id,
          }
        );
        return ResponseBuilder.error<SubscriptionActionResponse>(
          createBadRequestError("Subscription plan is inactive", "plan_id")
        );
      }

      const startedAt = new Date();
      const endsAt = this.addMonths(startedAt, planDetails.billingCycleMonths);

      const subscriptionEntity = SubscriptionEntity.create({
        user_id,
        plan: planDetails.plan,
        status: SubscriptionStatus.ACTIVE,
        amount: planDetails.price,
        currency: planDetails.currency,
        started_at: startedAt,
        ends_at: endsAt,
        provider: provider ?? null,
        provider_ref: provider_ref ?? null,
        metadata: channel ? { ...(metadata ?? {}), channel } : (metadata ?? {}),
      });

      const subscription =
        await this.subscriptionRepository.createEntity(subscriptionEntity);

      await this.userRepository.updateById(user_id, { is_subscribed: true });

      return ResponseBuilder.success<SubscriptionActionResponse>(
        {
          subscription: subscription.toJSON(),
          is_subscribed: true,
        },
        "Subscription started successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to start subscription",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<SubscriptionActionResponse>(
        createInternalError("Failed to start subscription")
      );
    }
  }
}
