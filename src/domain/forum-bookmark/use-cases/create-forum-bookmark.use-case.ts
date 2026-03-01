import { Injectable } from "@nestjs/common";
import { ForumBookmarkEntityType, StructuredLogger } from "@/common";
import {
  ForumBookmarkRepository,
  ForumPostRepository,
  ForumThreadRepository,
} from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { CreateForumBookmarkDto } from "@/presentation/forum/dtos";
import { ForumBookmarkRes, ForumBookmarkResponse } from "../interfaces";
import { ForumBookmark } from "../entities";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for creating a forum bookmark. This allows users to bookmark either a thread or a post.
 * It validates the existence of the thread or post being bookmarked and upserts the bookmark for the user.
 */

@Injectable()
export class CreateForumBookmarkUseCase {
  private readonly logger = new StructuredLogger(
    CreateForumBookmarkUseCase.name
  );

  constructor(
    private readonly bookmarkRepository: ForumBookmarkRepository,
    private readonly threadRepository: ForumThreadRepository,
    private readonly postRepository: ForumPostRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(
    payload: CreateForumBookmarkDto
  ): Promise<ForumBookmarkResponse> {
    try {
      this.logger.info("Creating forum bookmark", {
        userId: payload.user_id,
        entityType: payload.entity_type,
        entityId: payload.entity_id,
      });

      const validationError = await this.validaataPayload(payload);
      if (validationError) {
        return validationError;
      }
      // Validate the existence of the thread or post being bookmarked
      const targetValidation = await this.validateBookmarkTarget(
        payload.entity_type,
        payload.entity_id
      );
      if (targetValidation) {
        return targetValidation;
      }

      const bookmarkEntity = ForumBookmark.create({
        user_id: payload.user_id,
        entity_type: payload.entity_type as ForumBookmarkEntityType,
        entity_id: payload.entity_id,
      });

      const bookmark = await this.bookmarkRepository.upsertBookmark({
        userId: bookmarkEntity.userId,
        entityType: bookmarkEntity.entityType,
        entityId: bookmarkEntity.entityId,
      });
      this.logger.info("Bookmark upserted successfully", {
        bookmarkId: bookmark.id,
        userId: bookmark.userId,
        entityType: bookmark.entityType,
        entityId: bookmark.entityId,
        createdAt: bookmark.createdAt,
      });

      const response: ForumBookmarkResponse = {
        id: bookmark.id as string,
        userId: bookmark.userId,
        entityType: bookmark.entityType,
        entityId: bookmark.entityId,
        createdAt: bookmark.createdAt as Date,
      };

      this.realtimeGateway.emitBookmarkCreated(response);

      return ResponseBuilder.success<ForumBookmarkResponse>(
        response,
        "Bookmark created successfully",
        201
      ) as ForumBookmarkRes;
    } catch (error) {
      this.logger.error(
        "Failed to create forum bookmark",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumBookmarkResponse>(
        createInternalError("Failed to create forum bookmark")
      );
    }
  }

  async validaataPayload(
    payload: CreateForumBookmarkDto
  ): Promise<ForumBookmarkResponse | null> {
    if (!payload.user_id) {
      this.logger.warn("User ID is missing in the request payload", {
        user_id: payload.user_id,
      });
      return ResponseBuilder.error<ForumBookmarkResponse>(
        createNotFoundError("ForumBookmark", "user_id")
      );
    }
    if (!payload.entity_type) {
      this.logger.warn("Entity type is missing in the request payload", {
        entity_type: payload.entity_type,
      });
      return ResponseBuilder.error<ForumBookmarkResponse>(
        createNotFoundError("ForumBookmark", "entity_type")
      );
    }
    if (!payload.entity_id) {
      this.logger.warn("Entity ID is missing in the request payload", {
        entity_id: payload.entity_id,
      });
      return ResponseBuilder.error<ForumBookmarkResponse>(
        createNotFoundError("ForumBookmark", "entity_id")
      );
    }

    return null;
  }

  async validateBookmarkTarget(
    entityType: ForumBookmarkEntityType,
    entityId: string
  ): Promise<ForumBookmarkResponse | null> {
    if (entityType === ForumBookmarkEntityType.THREAD) {
      const thread = await this.threadRepository.findById(entityId);
      if (!thread) {
        this.logger.warn("Thread not found for the given thread ID", {
          thread_id: entityId,
        });
        return ResponseBuilder.error<ForumBookmarkResponse>(
          createNotFoundError("ForumThread", "id")
        );
      }
    } else if (entityType === ForumBookmarkEntityType.POST) {
      const post = await this.postRepository.findById(entityId);
      if (!post) {
        this.logger.warn("Post not found for the given post ID", {
          post_id: entityId,
        });
        return ResponseBuilder.error<ForumBookmarkResponse>(
          createNotFoundError("ForumPost", "id")
        );
      }
    } else {
      this.logger.warn("Invalid entity type in the request payload", {
        entity_type: entityType,
      });
      return ResponseBuilder.error<ForumBookmarkResponse>(
        createBadRequestError("ForumBookmark", "entity_type")
      );
    }

    return null;
  }
}
