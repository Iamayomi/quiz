import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { SubscriptionPlanRepository } from "@/infrastructure";
import { AdminActiveSubscriptionPlansResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

@Injectable()
export class AdminGetActiveSubscriptionPlansUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetActiveSubscriptionPlansUseCase.name
  );

  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository
  ) {}

  async execute(): Promise<AdminActiveSubscriptionPlansResponse> {
    try {
      this.logger.info("Fetching active subscription plans with metrics");

      const plans =
        await this.subscriptionPlanRepository.listActiveWithMetrics();

      return ResponseBuilder.success<AdminActiveSubscriptionPlansResponse>(
        {
          plans,
          total_active_plans: plans.length,
        },
        "Active subscription plans fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch active subscription plans",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminActiveSubscriptionPlansResponse>(
        createInternalError("Failed to fetch active subscription plans")
      );
    }
  }
}
