import { Injectable } from "@nestjs/common";
import { LeaderboardPeriod } from "@/common";
import { LeaderboardRepository } from "@/infrastructure";
import { AdminGenerateLeaderboardDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import {
  LeaderboardDetailResponse,
  LeaderboardEntryResponse,
  LeaderboardResponse,
} from "../interfaces";

@Injectable()
export class AdminGenerateLeaderboardUseCase {
  private readonly logger = new StructuredLogger(
    AdminGenerateLeaderboardUseCase.name
  );

  constructor(private readonly leaderboardRepository: LeaderboardRepository) { }

  async execute(
    payload: AdminGenerateLeaderboardDto
  ): Promise<LeaderboardDetailResponse> {
    try {
      this.logger.info("Executing Admin Generate Leaderboard", { payload });
      const result = await (async () => {
        const period = payload.period ?? LeaderboardPeriod.ALL_TIME;
        const limit = payload.limit ?? 50;

        return this.leaderboardRepository.generateLeaderboard(period, limit);
      })();
      this.logger.info("Admin Generate Leaderboard executed successfully", {
        result,
      });
      return ResponseBuilder.success<LeaderboardDetailResponse>(
        {
          leaderboard: result.leaderboard.toJSON() as LeaderboardResponse,
          entries: result.entries.map(entry =>
            entry.toJSON()
          ) as LeaderboardEntryResponse[],
        },
        "Leaderboard generated successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Generate Leaderboard",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<LeaderboardDetailResponse>(
        createInternalError("Failed to generate leaderboard")
      );
    }
  }
}
