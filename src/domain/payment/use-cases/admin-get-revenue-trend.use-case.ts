import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { PaymentTransactionRepository } from "@/infrastructure";
import {
  AdminGetRevenueTrendDto,
  RevenueTrendInterval,
} from "@/presentation/payment/dtos";
import { AdminRevenueTrendResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class AdminGetRevenueTrendUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetRevenueTrendUseCase.name
  );

  constructor(
    private readonly paymentTransactionRepository: PaymentTransactionRepository
  ) {}

  async execute(
    payload: AdminGetRevenueTrendDto
  ): Promise<AdminRevenueTrendResponse> {
    try {
      this.logger.info("Fetching revenue trend", payload);

      const interval = payload.interval ?? RevenueTrendInterval.ALL;

      if (interval === RevenueTrendInterval.ALL) {
        const [daily, weekly, monthly] = await Promise.all([
          this.fetchTrend(RevenueTrendInterval.DAILY, payload),
          this.fetchTrend(RevenueTrendInterval.WEEKLY, payload),
          this.fetchTrend(RevenueTrendInterval.MONTHLY, payload),
        ]);

        return ResponseBuilder.success<AdminRevenueTrendResponse>(
          {
            daily,
            weekly,
            monthly,
            request: payload,
          },
          "Revenue trend fetched successfully",
          200
        ) as any;
      }

      const trend = await this.fetchTrend(interval, payload);
      return ResponseBuilder.success<AdminRevenueTrendResponse>(
        trend,
        "Revenue trend fetched successfully",
        200
      ) as any;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      const message = err.message || "Failed to fetch revenue trend";

      if (message === "Invalid interval" || message.includes("YYYY-MM-DD")) {
        this.logger.warn("Invalid request for revenue trend", {
          payload,
          error: err,
        });
        return ResponseBuilder.error<AdminRevenueTrendResponse>(
          createBadRequestError(message, "interval")
        );
      }

      this.logger.error("Failed to fetch revenue trend", err);
      return ResponseBuilder.error<AdminRevenueTrendResponse>(
        createInternalError("Failed to fetch revenue trend")
      );
    }
  }

  private async fetchTrend(
    interval: RevenueTrendInterval,
    payload: AdminGetRevenueTrendDto
  ) {
    if (interval === RevenueTrendInterval.ALL) {
      throw new Error("Invalid interval");
    }

    const range = this.resolveRange(interval, payload.from, payload.to);
    const series = await this.paymentTransactionRepository.getRevenueTrend({
      interval,
      from: range.from,
      to: range.to,
    });

    const total_revenue = Number(
      series.reduce((sum, item) => sum + item.total_revenue, 0).toFixed(2)
    );

    return {
      interval,
      range: {
        from: range.from.toISOString().slice(0, 10),
        to: range.to.toISOString().slice(0, 10),
      },
      total_revenue,
      series,
    };
  }

  private resolveRange(
    interval: RevenueTrendInterval,
    from?: string,
    to?: string
  ): { from: Date; to: Date } {
    const endExclusive = to
      ? this.addDays(this.parseDate(to), 1)
      : this.utcStartOfTomorrow();

    if (from) {
      return { from: this.parseDate(from), to: endExclusive };
    }

    if (to) {
      return {
        from: this.defaultStart(interval, endExclusive),
        to: endExclusive,
      };
    }

    return {
      from: this.defaultStart(interval, endExclusive),
      to: endExclusive,
    };
  }

  private defaultStart(interval: RevenueTrendInterval, end: Date): Date {
    if (interval === RevenueTrendInterval.DAILY) {
      return this.addDays(end, -30);
    }
    if (interval === RevenueTrendInterval.WEEKLY) {
      return this.addDays(end, -7 * 12);
    }
    return this.addMonths(this.startOfMonth(end), -12);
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

  private utcStartOfTomorrow(): Date {
    const now = new Date();
    return new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
    );
  }

  private startOfMonth(date: Date): Date {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  }

  private addDays(date: Date, days: number): Date {
    const copy = new Date(date);
    copy.setUTCDate(copy.getUTCDate() + days);
    return copy;
  }

  private addMonths(date: Date, months: number): Date {
    const copy = new Date(date);
    copy.setUTCMonth(copy.getUTCMonth() + months);
    return copy;
  }
}
