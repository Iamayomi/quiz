import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { SubscriptionPlanRepository } from "@/infrastructure";
import { AdminUpdateSubscriptionPlanDto } from "@/presentation/subscription/dtos";
import { SubscriptionPlanResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * AdminUpdateSubscriptionPlanUseCase
 * @description Use case for admin to update an existing subscription plan.
 */
@Injectable()
export class AdminUpdateSubscriptionPlanUseCase {
  private readonly logger = new StructuredLogger(
    AdminUpdateSubscriptionPlanUseCase.name
  );

  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository
  ) {}

  async execute(
    payload: AdminUpdateSubscriptionPlanDto
  ): Promise<SubscriptionPlanResponse> {
    try {
      this.logger.info("Updating subscription plan", payload);

      const existing =
        await this.subscriptionPlanRepository.findByIdIncludingInactive(
          payload.plan_id
        );
      if (!existing) {
        this.logger.info("Subscription plan update failed: Plan not found", {
          plan_id: payload.plan_id,
        });
        return ResponseBuilder.error<SubscriptionPlanResponse>(
          createNotFoundError("SubscriptionPlan", "plan_id")
        );
      }

      if (payload.price !== undefined && payload.price < 0) {
        this.logger.warn(
          "Subscription plan update failed: Price must be zero or greater",
          {
            price: payload.price,
          }
        );
        return ResponseBuilder.error<SubscriptionPlanResponse>(
          createBadRequestError("Price must be zero or greater", "price")
        );
      }

      if (
        payload.billing_cycle_months !== undefined &&
        payload.billing_cycle_months <= 0
      ) {
        this.logger.warn(
          "Subscription plan update failed: Billing cycle months must be greater than zero",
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
          "Subscription plan update failed: Savings percent must be between 0 and 100",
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

      const updates: Record<string, any> = {};

      if (payload.name !== undefined) updates.name = payload.name.trim();
      if (payload.price !== undefined) updates.price = payload.price;
      if (payload.currency !== undefined) updates.currency = payload.currency;
      if (payload.billing_cycle_months !== undefined) {
        updates.billing_cycle_months = payload.billing_cycle_months;
      }
      if (payload.is_popular !== undefined) {
        updates.is_popular = payload.is_popular;
      }
      if (payload.savings_percent !== undefined) {
        updates.savings_percent = payload.savings_percent;
      }
      if (payload.perks !== undefined) updates.perks = payload.perks;
      if (payload.is_active !== undefined)
        updates.is_active = payload.is_active;

      if (Object.keys(updates).length === 0) {
        return ResponseBuilder.error<SubscriptionPlanResponse>(
          createBadRequestError("No fields provided for update")
        );
      }

      const updated =
        await this.subscriptionPlanRepository.updateByIdIncludingInactive(
          existing.id!,
          updates
        );

      if (!updated) {
        this.logger.info("Subscription plan update failed: Plan not found", {
          plan_id: payload.plan_id,
        });
        return ResponseBuilder.error<SubscriptionPlanResponse>(
          createNotFoundError("SubscriptionPlan", "plan_id")
        );
      }

      this.logger.info("Subscription plan updated", {
        plan: updated.plan,
        id: updated.id,
      });

      return ResponseBuilder.success<SubscriptionPlanResponse>(
        updated.toJSON(),
        "Subscription plan updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update subscription plan",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<SubscriptionPlanResponse>(
        createInternalError("Failed to update subscription plan")
      );
    }
  }
}
