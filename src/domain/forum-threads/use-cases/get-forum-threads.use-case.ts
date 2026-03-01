import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumThreadRepository } from "@/infrastructure";
import { GetForumThreadsDto } from "@/presentation/forum/dtos";
import { ForumPaginatedResponse, ForumThreadResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Use case for get forum threads.
 */
@Injectable()
export class GetForumThreadsUseCase {
  private readonly logger = new StructuredLogger(GetForumThreadsUseCase.name);

  constructor(private readonly threadRepository: ForumThreadRepository) {}

  /**
   * Execute the use case.
   */
  async execute(
    query: GetForumThreadsDto
  ): Promise<ForumPaginatedResponse<ForumThreadResponse>> {
    try {
      this.logger.info("Fetching forum threads with query", query);
      const result = await this.threadRepository.paginateFiltered({
        categoryId: query.category_id,
        authorId: query.author_id,
        search: query.search,
        page: query.page,
        limit: query.limit,
      });

      const threads = result.items.map(item =>
        item.toJSON()
      ) as ForumThreadResponse[];

      this.logger.info("Forum threads fetched successfully", {
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
      return ResponseBuilder.success<
        ForumPaginatedResponse<ForumThreadResponse>
      >(
        {
          items: threads,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasNext: result.hasNext,
          hasPrev: result.hasPrev,
        },
        "Forum threads fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum threads",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPaginatedResponse<ForumThreadResponse>>(
        createInternalError("Failed to fetch forum threads")
      );
    }
  }
}
