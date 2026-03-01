import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { PaymentTransactionRepository } from "@/infrastructure";
import { AdminRevenueByChannelResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

@Injectable()
export class AdminGetRevenueByChannelUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetRevenueByChannelUseCase.name
  );

  constructor(
    private readonly paymentTransactionRepository: PaymentTransactionRepository
  ) {}

  async execute(): Promise<AdminRevenueByChannelResponse> {
    try {
      this.logger.info("Fetching revenue by payment channel");

      const channels =
        await this.paymentTransactionRepository.getRevenueByChannel();

      const total_revenue = Number(
        channels.reduce((sum, item) => sum + item.total_revenue, 0).toFixed(2)
      );

      return ResponseBuilder.success<AdminRevenueByChannelResponse>(
        {
          total_revenue,
          channels,
        },
        "Revenue by channel fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch revenue by channel",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminRevenueByChannelResponse>(
        createInternalError("Failed to fetch revenue by channel")
      );
    }
  }
}
