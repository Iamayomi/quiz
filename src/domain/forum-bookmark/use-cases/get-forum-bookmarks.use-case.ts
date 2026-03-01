import { Injectable } from "@nestjs/common";
import {
  createBadRequestError,
  createInternalError,
  ResponseBuilder,
  StructuredLogger,
} from "@/common";
import { ForumBookmarkRepository } from "@/infrastructure";
import { GetForumBookmarksDto } from "@/presentation/forum/dtos";
import { ForumPaginatedResponse, ForumBookmarkResponse } from "../interfaces";

/**
 * Use case for get forum bookmarks.
 * Retrieves paginated bookmarks for a specific user, ordered by creation time in descending order.
 */
@Injectable()
export class GetForumBookmarksUseCase {
  private readonly logger = new StructuredLogger(GetForumBookmarksUseCase.name);

  constructor(private readonly bookmarkRepository: ForumBookmarkRepository) {}

  /**
   * Execute the use case.
   */
  async execute(
    payload: GetForumBookmarksDto
  ): Promise<ForumPaginatedResponse<ForumBookmarkResponse>> {
    try {
      this.logger.info("Fetching forum bookmarks", {
        userId: payload.user_id,
        page: payload.page,
        limit: payload.limit,
      });

      if (!payload.user_id) {
        return ResponseBuilder.error<
          ForumPaginatedResponse<ForumBookmarkResponse>
        >(createBadRequestError("ForumBookmark", "user_id"));
      }
      const page = payload.page > 0 ? payload.page : 1;
      const limit = payload.limit > 0 ? payload.limit : 10;

      const result = await this.bookmarkRepository.paginateByUserId(
        payload.user_id,
        page,
        limit
      );

      this.logger.info("Forum bookmarks fetched successfully", {
        userId: payload.user_id,
        total: result.total,
        page: result.page,
        limit: result.limit,
      });

      const items = result.items.map(
        item =>
          ({
            id: item.id as string,
            userId: item.userId,
            entityType: item.entityType,
            entityId: item.entityId,
            createdAt: item.createdAt as Date,
          }) as any
      );

      return ResponseBuilder.success<
        ForumPaginatedResponse<ForumBookmarkResponse>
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
        "Forum bookmarks fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum bookmarks",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<
        ForumPaginatedResponse<ForumBookmarkResponse>
      >(createInternalError("Failed to fetch forum bookmarks"));
    }
  }
}
