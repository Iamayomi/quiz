import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  ForumPostReactionRepository,
  ForumPostRepository,
} from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { RemovePostReactionDto } from "@/presentation/forum/dtos";
import { ForumPostReactionResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for remove post reaction.
 */
@Injectable()
export class RemovePostReactionUseCase {
  private readonly logger = new StructuredLogger(
    RemovePostReactionUseCase.name
  );

  constructor(
    private readonly postRepository: ForumPostRepository,
    private readonly postReactionRepository: ForumPostReactionRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(
    payload: RemovePostReactionDto & { user_id: string }
  ): Promise<ForumPostReactionResponse | null> {
    try {
      this.logger.info("Removing reaction from forum post", {
        postId: payload.post_id,
        userId: payload.user_id,
      });

      if (!payload.post_id) {
        this.logger.warn("Post ID is missing in the request payload", {
          post_id: payload.post_id,
        });
        return ResponseBuilder.error<ForumPostReactionResponse>(
          createBadRequestError("ForumPostReaction", "post_id")
        );
      }

      const post = await this.postRepository.findById(payload.post_id);
      if (!post) {
        this.logger.warn("Post not found for the given post ID", {
          post_id: payload.post_id,
        });
        return ResponseBuilder.error<ForumPostReactionResponse>(
          createNotFoundError("ForumPost", "post_id")
        );
      }

      const deleted = await this.postReactionRepository.deleteReaction(
        payload.post_id,
        payload.user_id
      );
      if (!deleted) {
        this.logger.warn(
          "Reaction not found for the given post ID and user ID",
          { post_id: payload.post_id, user_id: payload.user_id }
        );
        return ResponseBuilder.error<ForumPostReactionResponse>(
          createNotFoundError("ForumPostReaction", "reaction")
        );
      }

      this.realtimeGateway.emitPostReactionRemoved(
        deleted.toJSON(),
        post.threadId
      );

      return ResponseBuilder.success<ForumPostReactionResponse>(
        deleted.toJSON() as ForumPostReactionResponse,
        "Reaction removed successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to remove post reaction",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPostReactionResponse>(
        createInternalError("Failed to remove post reaction")
      );
    }
  }
}
