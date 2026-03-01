import { Injectable } from "@nestjs/common";
import {
  LeaderboardEntryRepository,
  LeaderboardRepository,
} from "@/infrastructure";
import { LeaderboardPeriod } from "@/common";
import { GetLeaderboardDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import {
  LeaderboardDetailResponse,
  LeaderboardEntryResponse,
  LeaderboardResponse,
} from "../interfaces";

@Injectable()
export class GetLeaderboardUseCase {
  private readonly logger = new StructuredLogger(GetLeaderboardUseCase.name);

  constructor(
    private readonly leaderboardRepository: LeaderboardRepository,
    private readonly leaderboardEntryRepository: LeaderboardEntryRepository
  ) {}

  async execute(query: GetLeaderboardDto): Promise<LeaderboardDetailResponse> {
    try {
      this.logger.info("Executing GetLeaderboardUseCase");
      const result = await (async () => {
        const period = query.period ?? LeaderboardPeriod.ALL_TIME;

        const leaderboard =
          await this.leaderboardRepository.findLatestByPeriod(period);

        if (!leaderboard) {
          return { leaderboard: null, entries: [] };
        }

        const entries =
          await this.leaderboardEntryRepository.findByLeaderboardId(
            leaderboard.id!
          );

        return { leaderboard, entries };
      })();
      this.logger.info("GetLeaderboardUseCase executed successfully");
      return ResponseBuilder.success<LeaderboardDetailResponse>(
        {
          leaderboard: result.leaderboard
            ? (result.leaderboard.toJSON() as LeaderboardResponse)
            : null,
          entries: result.entries.map(entry =>
            entry.toJSON()
          ) as LeaderboardEntryResponse[],
        },
        "Leaderboard fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute GetLeaderboardUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<LeaderboardDetailResponse>(
        createInternalError("Failed to fetch leaderboard")
      );
    }
  }
}
