import { Injectable } from "@nestjs/common";
import { DataUsageFeature, StructuredLogger } from "@/common";
import { DataUsageRepository } from "@/infrastructure";
import { GetDataUsageDto } from "@/presentation/data-usage/dtos";
import { DataUsageSummaryResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for fetching a summary of data usage for a user, optionally filtered by device and month.
 * Provides total usage, daily history for the last N days, and breakdown by feature.
 */
@Injectable()
export class GetDataUsageSummaryUseCase {
  private readonly logger = new StructuredLogger(
    GetDataUsageSummaryUseCase.name
  );

  constructor(private readonly dataUsageRepository: DataUsageRepository) {}

  async execute(
    payload: GetDataUsageDto & { user_id?: string }
  ): Promise<DataUsageSummaryResponse> {
    try {
      this.logger.info("Fetching data usage summary", {
        userId: payload.user_id,
        deviceId: payload.device_id,
        month: payload.month,
        days: payload.days,
      });

      if (!payload.user_id) {
        this.logger.warn("Missing user_id in request payload", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<DataUsageSummaryResponse>(
          createRequiredError("user_id", "GetDataUsageSummary")
        );
      }

      let monthInfo;
      try {
        monthInfo = this.resolveMonth(payload.month);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Invalid month value";
        this.logger.warn("Invalid month parameter", {
          month: payload.month,
          error: message,
        });
        return ResponseBuilder.error<DataUsageSummaryResponse>(
          createBadRequestError(message, "month")
        );
      }

      const { year, month, monthLabel } = monthInfo;

      const periodStart = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
      const periodEnd = new Date(Date.UTC(year, month, 1, 0, 0, 0));

      const totals = await this.dataUsageRepository.aggregateTotals({
        userId: payload.user_id,
        deviceId: payload.device_id,
        start: periodStart,
        end: periodEnd,
      });

      const days = payload.days ?? 7;
      const historyWindow = this.resolveHistoryRange(days);

      const dailyUsage = await this.dataUsageRepository.aggregateByDay({
        userId: payload.user_id,
        deviceId: payload.device_id,
        start: historyWindow.start,
        end: historyWindow.end,
      });

      const history = this.buildHistorySeries(
        dailyUsage,
        historyWindow.start,
        days
      );

      const byFeature = await this.dataUsageRepository.aggregateByFeature({
        userId: payload.user_id,
        deviceId: payload.device_id,
        start: periodStart,
        end: periodEnd,
      });

      const byFeatureMap = new Map(
        byFeature.map(entry => [entry.feature, entry.total])
      );

      const features = Object.values(DataUsageFeature);

      const usageByFeature = features.map(feature => {
        const total = byFeatureMap.get(feature) ?? 0;
        const percent =
          totals.total > 0
            ? Number(((total / totals.total) * 100).toFixed(2))
            : 0;
        return { feature, bytes: total, percent };
      });

      return ResponseBuilder.success<DataUsageSummaryResponse>(
        {
          user_id: payload.user_id,
          device_id: payload.device_id ?? null,
          month: {
            year,
            month,
            label: monthLabel,
          },
          totals: {
            total_bytes: totals.total,
            download_bytes: totals.download,
            upload_bytes: totals.upload,
          },
          history_last_days: history,
          usage_by_feature: usageByFeature,
          request: payload,
        },
        "Data usage summary retrieved successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch data usage summary",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DataUsageSummaryResponse>(
        createInternalError("Failed to fetch data usage summary")
      );
    }
  }

  private resolveMonth(month?: string): {
    year: number;
    month: number;
    monthLabel: string;
  } {
    const now = new Date();

    if (!month) {
      const label = new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(now);
      return {
        year: now.getUTCFullYear(),
        month: now.getUTCMonth() + 1,
        monthLabel: label,
      };
    }

    const match = month.match(/^(\d{4})-(\d{2})$/);
    if (!match) {
      throw new Error("Month must be in YYYY-MM format");
    }

    const year = Number(match[1]);
    const monthNum = Number(match[2]);
    if (monthNum < 1 || monthNum > 12) {
      throw new Error("Month must be between 01 and 12");
    }

    const label = new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(year, monthNum - 1, 1)));

    return { year, month: monthNum, monthLabel: label };
  }

  private resolveHistoryRange(days: number): { start: Date; end: Date } {
    const now = new Date();
    const end = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
    );
    const start = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    start.setUTCDate(start.getUTCDate() - (days - 1));

    return { start, end };
  }

  private buildHistorySeries(
    rows: Array<{ day: Date; total: number }>,
    start: Date,
    days: number
  ) {
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const map = new Map(
      rows.map(row => [this.formatDateKey(row.day), row.total])
    );

    const series = [] as Array<{
      date: string;
      label: string;
      bytes: number;
    }>;

    for (let i = 0; i < days; i += 1) {
      const current = new Date(start);
      current.setUTCDate(start.getUTCDate() + i);
      const dateKey = this.formatDateKey(current);
      series.push({
        date: dateKey,
        label: dayLabels[current.getUTCDay()],
        bytes: map.get(dateKey) ?? 0,
      });
    }

    return series;
  }

  private formatDateKey(date: Date): string {
    return date.toISOString().slice(0, 10);
  }
}
