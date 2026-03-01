import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumReportRepository } from "@/infrastructure";
import { GetForumReportsDto } from "@/presentation/forum/dtos";
import { ForumPaginatedResponse, ForumReportResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Use case for get forum reports.
 */
@Injectable()
export class GetForumReportsUseCase {
  private readonly logger = new StructuredLogger(GetForumReportsUseCase.name);

  constructor(private readonly reportRepository: ForumReportRepository) {}

  /**
   * Execute the use case.
   */
  async execute(
    query: GetForumReportsDto
  ): Promise<ForumPaginatedResponse<ForumReportResponse>> {
    try {
      this.logger.info("Fetching forum reports", {
        page: query.page,
        limit: query.limit,
        status: query.status,
      });
      const page = query.page > 0 ? query.page : 1;
      const limit = query.limit > 0 ? query.limit : 10;

      const result = await this.reportRepository.paginateByStatus(
        query.status,
        page,
        limit
      );
      this.logger.info("Forum reports fetched successfully", {
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
      const items = result.items.map(item =>
        item.toJSON()
      ) as ForumReportResponse[];
      return ResponseBuilder.success<
        ForumPaginatedResponse<ForumReportResponse>
      >(
        {
          items,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasNext: result.hasNext,
          hasPrev: result.hasPrev,
        },
        "Forum reports fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum reports",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPaginatedResponse<ForumReportResponse>>(
        createInternalError("Failed to fetch forum reports")
      );
    }
  }
}
