import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { PaymentTransactionRepository } from "@/infrastructure";
import { AdminGetPaymentIssuesDto } from "@/presentation/payment/dtos";
import { AdminPaymentIssuesResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class AdminGetPaymentIssuesUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetPaymentIssuesUseCase.name
  );

  constructor(
    private readonly paymentTransactionRepository: PaymentTransactionRepository
  ) {}

  async execute(
    payload: AdminGetPaymentIssuesDto
  ): Promise<AdminPaymentIssuesResponse> {
    try {
      this.logger.info("Fetching payment issues summary", payload);

      let range: { from?: Date; to?: Date };
      try {
        range = this.resolveRange(payload.from, payload.to);
      } catch (error) {
        this.logger.warn(
          "Invalid date range provided for payment issues summary",
          range
        );
        return ResponseBuilder.error<AdminPaymentIssuesResponse>(
          createBadRequestError(
            error instanceof Error ? error.message : "Invalid date range",
            "date_range"
          )
        );
      }

      const issues =
        await this.paymentTransactionRepository.getPaymentIssuesSummary({
          from: range.from,
          to: range.to,
        });

      const total_failed = issues.reduce((sum, item) => sum + item.count, 0);

      return ResponseBuilder.success<AdminPaymentIssuesResponse>(
        {
          total_failed,
          issues,
          range: {
            from: range.from?.toISOString().slice(0, 10) ?? null,
            to: range.to?.toISOString().slice(0, 10) ?? null,
          },
          request: payload,
        },
        "Payment issues fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch payment issues summary",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminPaymentIssuesResponse>(
        createInternalError("Failed to fetch payment issues summary")
      );
    }
  }

  private resolveRange(
    from?: string,
    to?: string
  ): {
    from?: Date;
    to?: Date;
  } {
    const parsedFrom = from ? this.parseDate(from) : undefined;
    const parsedTo = to ? this.addDays(this.parseDate(to), 1) : undefined;

    if (parsedFrom && parsedTo && parsedFrom >= parsedTo) {
      throw new Error("Invalid date range");
    }

    return { from: parsedFrom, to: parsedTo };
  }

  private parseDate(value: string): Date {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
      throw new Error("Date must be in YYYY-MM-DD format");
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    return new Date(Date.UTC(year, month - 1, day));
  }

  private addDays(date: Date, days: number): Date {
    const copy = new Date(date);
    copy.setUTCDate(copy.getUTCDate() + days);
    return copy;
  }
}
