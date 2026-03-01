import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumPostRepository, ForumReportRepository } from "@/infrastructure";
import { ForumModerationStatsResponse } from "../interface";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Use case for admin get forum moderation stats.
 */
@Injectable()
export class AdminGetForumModerationStatsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetForumModerationStatsUseCase.name
  );

  constructor(
    private readonly postRepository: ForumPostRepository,
    private readonly reportRepository: ForumReportRepository
  ) {}

  /**
   * Execute the use case.
   */
  async execute(): Promise<ForumModerationStatsResponse> {
    try {
      const [
        postsToday,
        postsThisWeek,
        avgResponseTimeSeconds,
        activeModerators,
        resolvedReports,
      ] = await Promise.all([
        this.postRepository.countPostsToday(),
        this.postRepository.countPostsThisWeek(),
        this.reportRepository.getAvgResolutionTimeSeconds(),
        this.reportRepository.countActiveModerators(7),
        this.reportRepository.countResolved(),
      ]);

      this.logger.info("Fetched forum moderation stats", {
        postsToday,
        postsThisWeek,
        avgResponseTimeSeconds,
        activeModerators,
        resolvedReports,
      });

      return ResponseBuilder.success<ForumModerationStatsResponse>(
        {
          posts_today: postsToday,
          posts_this_week: postsThisWeek,
          avg_response_time_seconds: avgResponseTimeSeconds,
          active_moderators: activeModerators,
          resolved_reports: resolvedReports,
        },
        "Forum moderation stats fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum moderation stats",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumModerationStatsResponse>(
        createInternalError("Failed to fetch forum moderation stats")
      );
    }
  }
}
