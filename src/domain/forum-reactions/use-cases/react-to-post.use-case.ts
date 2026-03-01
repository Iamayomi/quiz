import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  ForumPostReactionRepository,
  ForumPostRepository,
} from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { ReactToPostDto } from "@/presentation/forum/dtos";
import { ForumPostReactionResponse } from "../interfaces";
import { ForumPostReaction } from "../entities";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for react to post.
 */
@Injectable()
export class ReactToPostUseCase {
  private readonly logger = new StructuredLogger(ReactToPostUseCase.name);

  constructor(
    private readonly postRepository: ForumPostRepository,
    private readonly postReactionRepository: ForumPostReactionRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(
    payload: ReactToPostDto & { user_id: string }
  ): Promise<ForumPostReactionResponse> {
    this.logger.info("Reacting to forum post", {
      postId: payload.post_id,
      userId: payload.user_id,
      reactionType: payload.reaction_type,
    });
    try {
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

      const reactionEntity = ForumPostReaction.create({
        post_id: payload.post_id,
        user_id: payload.user_id,
        reaction_type: payload.reaction_type,
      });

      const reaction = await this.postReactionRepository.upsertReaction({
        postId: reactionEntity.postId,
        userId: reactionEntity.userId,
        reaction_type: reactionEntity.reactionType,
      });

      this.realtimeGateway.emitPostReactionUpdated(
        reaction.toJSON(),
        post.threadId
      );

      return ResponseBuilder.success<ForumPostReactionResponse>(
        reaction.toJSON() as ForumPostReactionResponse,
        "Reaction updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to react to post",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPostReactionResponse>(
        createInternalError("Failed to react to post")
      );
    }
  }
}
