import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumBookmarkRepository } from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { DeleteForumBookmarkDto } from "@/presentation/forum/dtos";
import { ForumBookmarkRes, ForumBookmarkResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for delete forum bookmark.
 */
@Injectable()
export class DeleteForumBookmarkUseCase {
  private readonly logger = new StructuredLogger(
    DeleteForumBookmarkUseCase.name
  );

  constructor(
    private readonly bookmarkRepository: ForumBookmarkRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(
    payload: DeleteForumBookmarkDto
  ): Promise<ForumBookmarkResponse> {
    try {
      this.logger.info("Deleting forum bookmark", {
        userId: payload.user_id,
        entityType: payload.entity_type,
        entityId: payload.entity_id,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request payload", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<ForumBookmarkResponse>(
          createBadRequestError("ForumBookmark", "user_id")
        );
      }

      const deletedBookmark = await this.bookmarkRepository.deleteBookmark(
        payload.user_id,
        payload.entity_type,
        payload.entity_id
      );
      if (!deletedBookmark) {
        this.logger.warn("Bookmark not found for the given criteria", {
          user_id: payload.user_id,
          entity_type: payload.entity_type,
          entity_id: payload.entity_id,
        });
        return ResponseBuilder.error<ForumBookmarkResponse>(
          createNotFoundError("ForumBookmark", "bookmark")
        );
      }
      this.logger.info("Forum bookmark deleted successfully", {
        bookmark: deletedBookmark,
      });
      const response: ForumBookmarkResponse = {
        id: deletedBookmark.id as string,
        userId: deletedBookmark.userId,
        entityType: deletedBookmark.entityType,
        entityId: deletedBookmark.entityId,
        createdAt: deletedBookmark.createdAt as Date,
      };

      this.realtimeGateway.emitBookmarkRemoved(response);

      return ResponseBuilder.success<ForumBookmarkResponse>(
        response,
        "Bookmark deleted successfully",
        200
      ) as ForumBookmarkRes;
    } catch (error) {
      this.logger.error(
        "Failed to delete forum bookmark",
        error instanceof Error ? error : new Error(String(error))
      );

      return ResponseBuilder.error<ForumBookmarkResponse>(
        createInternalError("Failed to delete forum bookmark")
      );
    }
  }
}
