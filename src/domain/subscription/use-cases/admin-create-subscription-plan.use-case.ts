import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { SubscriptionPlanRepository } from "@/infrastructure";
import { AdminCreateSubscriptionPlanDto } from "@/presentation/subscription/dtos";
import { SubscriptionPlanEntity } from "../entities";
import { SubscriptionPlanResponse } from "../interfaces";
import {
  createAlreadyExistsError,
  createBadRequestError,
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * AdminCreateSubscriptionPlanUseCase
 * @description Use case for admin to create a new subscription plan.
 */
@Injectable()
export class AdminCreateSubscriptionPlanUseCase {
  private readonly logger = new StructuredLogger(
    AdminCreateSubscriptionPlanUseCase.name
  );

  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository
  ) {}

  async execute(
    payload: AdminCreateSubscriptionPlanDto
  ): Promise<SubscriptionPlanResponse> {
    try {
      this.logger.info("Creating subscription plan", payload);

      const existing =
        await this.subscriptionPlanRepository.findByPlanIncludingInactive(
          payload.plan
        );
      if (existing) {
        this.logger.warn(
          "Subscription plan creation failed: Plan already exists",
          {
            plan: payload.plan,
          }
        );
        return ResponseBuilder.error<SubscriptionPlanResponse>(
          createAlreadyExistsError("SubscriptionPlan", "plan")
        );
      }

      if (payload.price < 0) {
        this.logger.warn(
          "Subscription plan creation failed: Price must be zero or greater",
          {
            price: payload.price,
          }
        );
        return ResponseBuilder.error<SubscriptionPlanResponse>(
          createBadRequestError("Price must be zero or greater", "price")
        );
      }

      if (payload.billing_cycle_months <= 0) {
        this.logger.warn(
          "Subscription plan creation failed: Billing cycle months must be greater than zero",
          {
            billing_cycle_months: payload.billing_cycle_months,
          }
        );
        return ResponseBuilder.error<SubscriptionPlanResponse>(
          createBadRequestError(
            "Billing cycle months must be greater than zero",
            "billing_cycle_months"
          )
        );
      }

      if (
        payload.savings_percent !== undefined &&
        (payload.savings_percent < 0 || payload.savings_percent > 100)
      ) {
        this.logger.warn(
          "Subscription plan creation failed: Savings percent must be between 0 and 100",
          {
            savings_percent: payload.savings_percent,
          }
        );
        return ResponseBuilder.error<SubscriptionPlanResponse>(
          createBadRequestError(
            "Savings percent must be between 0 and 100",
            "savings_percent"
          )
        );
      }

      const planEntity = SubscriptionPlanEntity.create({
        plan: payload.plan,
        name: payload.name.trim(),
        price: payload.price,
        currency: payload.currency ?? "NGN",
        billing_cycle_months: payload.billing_cycle_months,
        is_popular: payload.is_popular ?? false,
        savings_percent: payload.savings_percent ?? null,
        perks: payload.perks ?? [],
        is_active: payload.is_active ?? true,
      });

      const created =
        await this.subscriptionPlanRepository.createEntity(planEntity);

      this.logger.info("Subscription plan created", {
        plan: created.plan,
        id: created.id,
      });

      return ResponseBuilder.success<SubscriptionPlanResponse>(
        created.toJSON(),
        "Subscription plan created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create subscription plan",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<SubscriptionPlanResponse>(
        createInternalError("Failed to create subscription plan")
      );
    }
  }
}
