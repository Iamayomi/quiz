import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { SubscriptionPlanRepository } from "@/infrastructure";
import { AdminDeleteSubscriptionPlanDto } from "@/presentation/subscription/dtos";
import { DeleteSubscriptionPlanResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 *  AdminDeleteSubscriptionPlanUseCase
 * @description Use case for deactivating a subscription plan. This is a soft delete, meaning the plan will be marked as inactive but not removed from the database.
 */
@Injectable()
export class AdminDeleteSubscriptionPlanUseCase {
  private readonly logger = new StructuredLogger(
    AdminDeleteSubscriptionPlanUseCase.name
  );

  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository
  ) {}

  async execute(
    payload: AdminDeleteSubscriptionPlanDto
  ): Promise<DeleteSubscriptionPlanResponse> {
    try {
      this.logger.info("Deactivating subscription plan", payload);

      const existing =
        await this.subscriptionPlanRepository.findByIdIncludingInactive(
          payload.plan_id
        );

      if (!existing) {
        this.logger.info(
          "Subscription plan deactivation failed: Plan not found",
          {
            plan_id: payload.plan_id,
          }
        );
        return ResponseBuilder.error<DeleteSubscriptionPlanResponse>(
          createNotFoundError("SubscriptionPlan", "plan_id")
        );
      }

      const updated =
        await this.subscriptionPlanRepository.updateByIdIncludingInactive(
          existing.id!,
          { is_active: false }
        );

      if (!updated) {
        this.logger.warn(
          "Failed to deactivate subscription plan: Database update failed",
          {
            plan_id: payload.plan_id,
          }
        );
        return ResponseBuilder.error<DeleteSubscriptionPlanResponse>(
          createInternalError("Failed to deactivate subscription plan")
        );
      }

      this.logger.info("Subscription plan deactivated", {
        plan: updated.plan,
        id: updated.id,
      });

      return ResponseBuilder.success<DeleteSubscriptionPlanResponse>(
        { success: true },
        "Subscription plan deactivated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to deactivate subscription plan",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DeleteSubscriptionPlanResponse>(
        createInternalError("Failed to deactivate subscription plan")
      );
    }
  }
}
