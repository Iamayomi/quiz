import { Injectable } from "@nestjs/common";
import { DailyMetricRepository } from "@/infrastructure";
import { GetDailyMetricsDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { DailyMetricResponse } from "../interfaces";

/**
 * Use case for administrators to retrieve daily metrics within a specified date range.
 * This use case allows admins to analyze user engagement, activity trends, and other key performance indicators (KPIs) on a daily basis.
 */
@Injectable()
export class AdminGetDailyMetricsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetDailyMetricsUseCase.name
  );

  constructor(private readonly dailyMetricRepository: DailyMetricRepository) { }

  async execute(query: GetDailyMetricsDto): Promise<DailyMetricResponse[]> {
    try {
      this.logger.info("Executing Admin Get Daily Metrics", {
        from_date: query.from_date,
        to_date: query.to_date,
      });
      const result = await (async () => {
        return this.dailyMetricRepository.findRange(
          query.from_date,
          query.to_date
        );
      })();
      this.logger.info("Admin Get Daily Metrics executed successfully", {
        from_date: query.from_date,
        to_date: query.to_date,
      });
      const metrics = result.map(metric =>
        metric.toJSON()
      ) as DailyMetricResponse[];
      return ResponseBuilder.success<DailyMetricResponse[]>(
        metrics,
        "Daily metrics fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Get Daily Metrics",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DailyMetricResponse[]>(
        createInternalError("Failed to fetch daily metrics")
      );
    }
  }
}
