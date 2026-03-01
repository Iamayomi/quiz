import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  PaymentTransactionRepository,
  SubscriptionPlanRepository,
  SubscriptionRepository,
} from "@/infrastructure";
import { PaymentStatsResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Admin Payment Stats Use Case
 * Aggregates payment-related counts for the payment stats dashboard.
 */
@Injectable()
export class AdminGetPaymentStatsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetPaymentStatsUseCase.name
  );

  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository,
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly paymentTransactionRepository: PaymentTransactionRepository
  ) {}

  async execute(): Promise<PaymentStatsResponse> {
    try {
      this.logger.info("Processing payment dashboard stats request");

      const [activePlans, renewalsDue, failedPayments, revenueRate] =
        await Promise.all([
          this.subscriptionPlanRepository.countActive(),
          this.subscriptionRepository.countRenewalsDue(7),
          this.paymentTransactionRepository.countFailed(),
          this.subscriptionRepository.getRevenueRate(),
        ]);

      this.logger.info("Payment dashboard stats fetched successfully", {
        activePlans,
        renewalsDue,
        failedPayments,
        revenueRate,
      });

      return ResponseBuilder.success<PaymentStatsResponse>(
        {
          active_plans: activePlans,
          renewals_due: renewalsDue,
          failed_payments: failedPayments,
          revenue_rate: revenueRate,
        },
        "Payment stats fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing payment dashboard stats request",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<PaymentStatsResponse>(
        createInternalError("Failed to fetch payment stats")
      );
    }
  }
}
