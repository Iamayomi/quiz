import { Injectable } from "@nestjs/common";
import { DailyMetricRepository } from "@/infrastructure";
import { AdminUpsertDailyMetricDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";
import { DailyMetricResponse } from "../interfaces";

@Injectable()
export class AdminUpsertDailyMetricUseCase {
  private readonly logger = new StructuredLogger(
    AdminUpsertDailyMetricUseCase.name
  );

  constructor(private readonly dailyMetricRepository: DailyMetricRepository) {}

  async execute(
    payload: AdminUpsertDailyMetricDto
  ): Promise<DailyMetricResponse> {
    try {
      this.logger.info("Executing Upsert DailyMetric", { payload });

      if (!payload.date) {
        this.logger.warn("Date is required for upserting daily metric", {
          payload,
        });
        return ResponseBuilder.error<DailyMetricResponse>(
          createRequiredError("date")
        );
      }

      const result = await (async () => {
        return this.dailyMetricRepository.upsertByDate({
          date: payload.date,
          active_users: payload.active_users ?? 0,
          xp_distributed: payload.xp_distributed ?? 0,
          badges_awarded: payload.badges_awarded ?? 0,
          engagement_rate: payload.engagement_rate ?? 0,
        });
      })();
      this.logger.info("AdminUpsertDailyMetricUseCase executed successfully");
      return ResponseBuilder.success<DailyMetricResponse>(
        result.toJSON() as DailyMetricResponse,
        "Daily metric upserted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute AdminUpsertDailyMetricUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DailyMetricResponse>(
        createInternalError("Failed to upsert daily metric")
      );
    }
  }
}
