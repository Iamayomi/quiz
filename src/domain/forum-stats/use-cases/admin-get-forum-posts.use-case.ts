import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumPostRepository } from "@/infrastructure";
import { AdminListForumPostsDto } from "@/presentation/forum/dtos";
import { ForumPaginatedResponse } from "../interface";
import { ForumPostResponse } from "../../forum-post/interfaces/forum-post.interface";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Use case for admin list forum posts.
 */
@Injectable()
export class AdminGetForumPostsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetForumPostsUseCase.name
  );

  constructor(private readonly postRepository: ForumPostRepository) {}
  /**
   * Execute the use case.
   */
  async execute(
    query: AdminListForumPostsDto
  ): Promise<ForumPaginatedResponse<ForumPostResponse>> {
    try {
      const { filter = "all", page = 1, limit = 20 } = query;

      this.logger.info("Fetching admin forum posts", { filter, page, limit });

      const result = await this.postRepository.paginateAdminList(
        filter,
        page,
        limit
      );

      const items = result.items.map(item =>
        item.toJSON()
      ) as ForumPostResponse[];

      return ResponseBuilder.success<ForumPaginatedResponse<ForumPostResponse>>(
        {
          items,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasNext: result.hasNext,
          hasPrev: result.hasPrev,
        },
        "Admin forum posts fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch admin forum posts",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPaginatedResponse<ForumPostResponse>>(
        createInternalError("Failed to fetch admin forum posts")
      );
    }
  }
}
