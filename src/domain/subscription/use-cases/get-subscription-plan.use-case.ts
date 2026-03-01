import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  SubscriptionBenefitRepository,
  SubscriptionPlanRepository,
} from "@/infrastructure";
import { GetSubscriptionPlanResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

interface GetSubscriptionPlanPayload {
  plan_id: string;
  include_inactive?: boolean;
}
/**
 * GetSubscriptionPlanUseCase
 * @description Use case for fetching a specific subscription plan along with its benefits. Can optionally include inactive plans based on the payload.
 */
@Injectable()
export class GetSubscriptionPlanUseCase {
  private readonly logger = new StructuredLogger(
    GetSubscriptionPlanUseCase.name
  );

  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository,
    private readonly subscriptionBenefitRepository: SubscriptionBenefitRepository
  ) {}

  async execute(
    payload: GetSubscriptionPlanPayload
  ): Promise<GetSubscriptionPlanResponse> {
    try {
      this.logger.info("Fetching subscription plan", payload);

      if (!payload.plan_id) {
        this.logger.warn(
          "Get subscription plan failed: Missing plan_id in payload",
          {
            plan_id: payload.plan_id,
          }
        );
        return ResponseBuilder.error<GetSubscriptionPlanResponse>(
          createRequiredError("plan_id")
        );
      }

      const planRecord = payload.include_inactive
        ? await this.subscriptionPlanRepository.findByIdIncludingInactive(
            payload.plan_id
          )
        : await this.subscriptionPlanRepository.findById(payload.plan_id);

      if (!planRecord) {
        this.logger.warn("Get subscription plan failed: Plan not found", {
          plan_id: payload.plan_id,
        });
        return ResponseBuilder.error<GetSubscriptionPlanResponse>(
          createNotFoundError("SubscriptionPlan", "plan_id")
        );
      }

      const benefits = await this.subscriptionBenefitRepository.listActive();

      return ResponseBuilder.success<GetSubscriptionPlanResponse>(
        {
          plan: planRecord.toJSON(),
          benefits: benefits.map(item => item.toJSON()),
        },
        "Subscription plan fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch subscription plan",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetSubscriptionPlanResponse>(
        createInternalError("Failed to fetch subscription plan")
      );
    }
  }
}
