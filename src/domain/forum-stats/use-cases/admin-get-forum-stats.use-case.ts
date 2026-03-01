import { Injectable } from "@nestjs/common";
import { ForumReportStatus, StructuredLogger } from "@/common";
import {
  ForumCategoryRepository,
  ForumPostRepository,
  ForumReportRepository,
} from "@/infrastructure";
import { ForumStatsResponse } from "../interface";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Use case for admin get forum dashboard stats.
 */
@Injectable()
export class AdminGetForumStatsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetForumStatsUseCase.name
  );

  constructor(
    private readonly postRepository: ForumPostRepository,
    private readonly reportRepository: ForumReportRepository,
    private readonly categoryRepository: ForumCategoryRepository
  ) {}

  /**
   * Execute the use case.
   */
  async execute(): Promise<ForumStatsResponse> {
    try {
      this.logger.info("Fetching forum dashboard stats");

      const [
        totalPosts,
        activeToday,
        openReports,
        totalContributions,
        totalCategories,
      ] = await Promise.all([
        this.postRepository.count(),
        this.postRepository.countActiveAuthorsToday(),
        this.reportRepository.countByStatus(ForumReportStatus.OPEN),
        this.postRepository.countTotalContributions(),
        this.categoryRepository.count(),
      ]);

      this.logger.info("Forum dashboard stats fetched successfully", {
        totalPosts,
        activeToday,
        openReports,
        totalContributions,
        totalCategories,
      });

      return ResponseBuilder.success<ForumStatsResponse>(
        {
          total_posts: totalPosts,
          active_today: activeToday,
          reports: openReports,
          total_contributions: totalContributions,
          total_categories: totalCategories,
        },
        "Forum stats fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum dashboard stats",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumStatsResponse>(
        createInternalError("Failed to fetch forum dashboard stats")
      );
    }
  }
}
