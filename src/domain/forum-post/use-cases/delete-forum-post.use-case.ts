import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumPostRepository } from "@/infrastructure";
import { DeleteForumPostDto } from "@/presentation/forum/dtos";
import { ForumPostResponse } from "../interfaces";
import {
  createBadRequestError,
  createForbiddenError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for delete forum post.
 */
@Injectable()
export class DeleteForumPostUseCase {
  private readonly logger = new StructuredLogger(DeleteForumPostUseCase.name);

  constructor(private readonly postRepository: ForumPostRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: DeleteForumPostDto): Promise<ForumPostResponse> {
    try {
      this.logger.info("Deleting forum post", {
        postId: payload.post_id,
        userId: payload.user_id,
      });
      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumPostResponse>(
          createBadRequestError("ForumPost", "user_id")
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

      if (post.authorId !== payload.user_id) {
        this.logger.warn("User is not the author of the post", {
          postId: payload.post_id,
          userId: payload.user_id,
        });
        return ResponseBuilder.error<ForumPostResponse>(
          createForbiddenError("ForumPost")
        );
      }
      await this.postRepository.hardDelete(payload.post_id);
      this.logger.info("Forum post deleted successfully", {
        postId: payload.post_id,
      });
      return ResponseBuilder.success<ForumPostResponse>(
        post.toJSON() as ForumPostResponse,
        "Forum post deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete forum post",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPostResponse>(
        createInternalError("Failed to delete forum post")
      );
    }
  }
}
