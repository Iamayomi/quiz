import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { PaymentTransactionRepository } from "@/infrastructure";
import { AdminGetPaymentTransactionsDto } from "@/presentation/payment/dtos";
import { and, eq, gte, lte } from "drizzle-orm";
import { paymentTransactionsTable } from "@/infrastructure/database/schema";
import { AdminGetPaymentTransactionsResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * AdminGetPaymentTransactionsUseCase
 * @description Use case for fetching payment transactions with various filters and pagination. This is intended for admin use to monitor and manage payment activities.
 */
@Injectable()
export class AdminGetPaymentTransactionsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetPaymentTransactionsUseCase.name
  );

  constructor(
    private readonly paymentTransactionRepository: PaymentTransactionRepository
  ) {}

  async execute(
    payload: AdminGetPaymentTransactionsDto
  ): Promise<AdminGetPaymentTransactionsResponse> {
    try {
      this.logger.info("Fetching payment transactions", payload);

      const conditions = [];

      if (payload.user_id) {
        conditions.push(eq(paymentTransactionsTable.userId, payload.user_id));
      }
      if (payload.subscription_id) {
        conditions.push(
          eq(paymentTransactionsTable.subscriptionId, payload.subscription_id)
        );
      }
      if (payload.status) {
        conditions.push(eq(paymentTransactionsTable.status, payload.status));
      }
      if (payload.provider) {
        conditions.push(
          eq(paymentTransactionsTable.provider, payload.provider)
        );
      }
      if (payload.plan) {
        conditions.push(eq(paymentTransactionsTable.plan, payload.plan));
      }
      if (payload.merchant_reference) {
        conditions.push(
          eq(
            paymentTransactionsTable.merchantReference,
            payload.merchant_reference
          )
        );
      }
      if (payload.provider_reference) {
        conditions.push(
          eq(
            paymentTransactionsTable.providerReference,
            payload.provider_reference
          )
        );
      }
      if (payload.from) {
        conditions.push(
          gte(paymentTransactionsTable.createdAt, new Date(payload.from))
        );
      }
      if (payload.to) {
        conditions.push(
          lte(paymentTransactionsTable.createdAt, new Date(payload.to))
        );
      }

      const whereClause =
        conditions.length > 0 ? and(...conditions) : undefined;

      const page = payload.page || 1;
      const limit = payload.limit || 20;

      const result = await this.paymentTransactionRepository.paginateEntities({
        page,
        limit,
        where: whereClause,
        orderBy: [{ column: "createdAt", direction: "desc" }],
      });

      return ResponseBuilder.success<AdminGetPaymentTransactionsResponse>(
        {
          transactions: result.items.map(item => item.toJSON()),
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev,
          request: payload,
        },
        "Payment transactions fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch payment transactions",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminGetPaymentTransactionsResponse>(
        createInternalError("Failed to fetch payment transactions")
      );
    }
  }
}
