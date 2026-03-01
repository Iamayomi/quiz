import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumPostRepository } from "@/infrastructure";
import { UpdateForumPostDto } from "@/presentation/forum/dtos";
import { ForumPostResponse } from "../interfaces";
import {
  createBadRequestError,
  createForbiddenError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for update forum post.
 */
@Injectable()
export class UpdateForumPostUseCase {
  private readonly logger = new StructuredLogger(UpdateForumPostUseCase.name);

  constructor(private readonly postRepository: ForumPostRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: UpdateForumPostDto): Promise<ForumPostResponse> {
    try {
      this.logger.info("Attempting to update forum post", {
        postId: payload.post_id,
        userId: payload.user_id,
      });

      if (!payload.post_id) {
        this.logger.warn("Post ID is missing in the request");
        return ResponseBuilder.error<ForumPostResponse>(
          createNotFoundError("ForumPost", "post_id")
        );
      }

      const post = await this.postRepository.findById(payload.post_id);

      if (!post) {
        this.logger.warn("Forum post not found", {
          postId: payload.post_id,
        });
        return ResponseBuilder.error<ForumPostResponse>(
          createNotFoundError("ForumPost", "post_id")
        );
      }

      const postEntity = post;

      if (postEntity.authorId !== payload.user_id) {
        this.logger.warn("User is not the author of the post", {
          postId: payload.post_id,
          userId: payload.user_id,
        });
        return ResponseBuilder.error<ForumPostResponse>(
          createForbiddenError("ForumPost")
        );
      }

      let updatedEntity = postEntity;
      const updates: Record<string, any> = {};
      if (payload.content !== undefined) {
        const content = payload.content.trim();
        if (!content) {
          return ResponseBuilder.error<ForumPostResponse>(
            createBadRequestError("ForumPost", "content")
          );
        }
        updatedEntity = updatedEntity.updateContent(content);
        updates.content = updatedEntity.content;
      }

      if (payload.tags !== undefined) {
        updatedEntity = updatedEntity.update({ tags: payload.tags });
        updates.tags = updatedEntity.tags;
      }

      if (Object.keys(updates).length === 0) {
        return ResponseBuilder.success<ForumPostResponse>(
          postEntity.toJSON() as ForumPostResponse,
          "Forum post updated successfully",
          200
        ) as any;
      }

      const updated = await this.postRepository.updateById(payload.post_id, {
        content: updates.content,
        tags: updates.tags,
      });

      return ResponseBuilder.success<ForumPostResponse>(
        (updated || postEntity).toJSON() as ForumPostResponse,
        "Forum post updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update forum post",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPostResponse>(
        createInternalError("Failed to update forum post")
      );
    }
  }
}
