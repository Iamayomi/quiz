import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumPostRepository } from "@/infrastructure";
import { GetForumPostsDto } from "@/presentation/forum/dtos";
import { ForumPaginatedResponse, ForumPostResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for get forum posts.
 */
@Injectable()
export class GetForumPostsUseCase {
  private readonly logger = new StructuredLogger(GetForumPostsUseCase.name);

  constructor(private readonly postRepository: ForumPostRepository) {}

  /**
   * Execute the use case.
   */
  async execute(
    query: GetForumPostsDto
  ): Promise<ForumPaginatedResponse<ForumPostResponse>> {
    try {
      this.logger.info("Fetching forum posts", { query });

      if (!query.thread_id) {
        this.logger.warn("Get forum posts failed: Missing thread_id in query", {
          thread_id: query.thread_id,
        });
        return ResponseBuilder.error<ForumPaginatedResponse<ForumPostResponse>>(
          createBadRequestError("ForumPost", "thread_id")
        );
      }

      const page = query.page > 0 ? query.page : 1;
      const limit = query.limit > 0 ? query.limit : 10;

      const result = await this.postRepository.paginateByThreadId(
        query.thread_id,
        page,
        limit
      );

      const posts = result.items.map(item =>
        item.toJSON()
      ) as ForumPostResponse[];

      this.logger.info("Forum posts fetched successfully", {
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
      return ResponseBuilder.success<ForumPaginatedResponse<ForumPostResponse>>(
        {
          items: posts,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasNext: result.hasNext,
          hasPrev: result.hasPrev,
        },
        "Forum posts fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum posts",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPaginatedResponse<ForumPostResponse>>(
        createInternalError("Failed to fetch forum posts")
      );
    }
  }
}
