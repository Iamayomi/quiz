import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  SubscriptionBenefitRepository,
  SubscriptionPlanRepository,
} from "@/infrastructure";
import { GetSubscriptionPlansResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * GetSubscriptionPlansUseCase
 * @description Use case for fetching subscription plans with their benefits.
 */
@Injectable()
export class GetSubscriptionPlansUseCase {
  private readonly logger = new StructuredLogger(
    GetSubscriptionPlansUseCase.name
  );

  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository,
    private readonly subscriptionBenefitRepository: SubscriptionBenefitRepository
  ) {}

  async execute(): Promise<GetSubscriptionPlansResponse> {
    try {
      this.logger.info("Fetching subscription plans");

      const [plans, benefits] = await Promise.all([
        this.subscriptionPlanRepository.listActive(),
        this.subscriptionBenefitRepository.listActive(),
      ]);

      const benefitsPayload = benefits.map(item => item.toJSON());

      return ResponseBuilder.success<GetSubscriptionPlansResponse>(
        {
          plans: plans.map(plan => ({
            ...plan.toJSON(),
            benefits: benefitsPayload,
          })),
        },
        "Subscription plans fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch subscription plans",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetSubscriptionPlansResponse>(
        createInternalError("Failed to fetch subscription plans")
      );
    }
  }
}
