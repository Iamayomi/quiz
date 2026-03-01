import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  ForumCommentReactionRepository,
  ForumCommentRepository,
} from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { ReactToCommentDto } from "@/presentation/forum/dtos";
import { ForumCommentReactionResponse } from "../interfaces";
import { ForumCommentReaction } from "../entities";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for reacting to a forum comment. This allows users to like or dislike comments.
 * The reaction is upserted, meaning if the user has already reacted to the comment, their reaction will be updated.
 */
@Injectable()
export class ReactToCommentUseCase {
  private readonly logger = new StructuredLogger(ReactToCommentUseCase.name);

  constructor(
    private readonly commentRepository: ForumCommentRepository,
    private readonly commentReactionRepository: ForumCommentReactionRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) { }

  /**
   * Execute the use case.
   */
  async execute(
    payload: ReactToCommentDto
  ): Promise<ForumCommentReactionResponse> {
    try {
      this.logger.info("Reacting to forum comment", {
        commentId: payload.comment_id,
        userId: payload.user_id,
        reactionType: payload.reaction_type,
      });
      if (!payload.comment_id) {
        this.logger.warn("Comment ID is missing in the request payload", {
          comment_id: payload.comment_id,
        });
        return ResponseBuilder.error<ForumCommentReactionResponse>(
          createBadRequestError("ForumCommentReaction", "comment_id")
        );
      }

      const comment = await this.commentRepository.findById(payload.comment_id);
      if (!comment) {
        this.logger.warn("Comment not found for the given comment ID", {
          comment_id: payload.comment_id,
        });
        return ResponseBuilder.error<ForumCommentReactionResponse>(
          createNotFoundError("ForumComment", "comment_id")
        );
      }

      const reactionEntity = ForumCommentReaction.create({
        comment_id: payload.comment_id,
        user_id: payload.user_id,
        reaction_type: payload.reaction_type,
      });

      const reaction = await this.commentReactionRepository.upsertReaction({
        commentId: reactionEntity.commentId,
        userId: reactionEntity.userId,
        reaction_type: reactionEntity.reactionType,
      });

      this.realtimeGateway.emitCommentReactionUpdated(
        reaction.toJSON(),
        comment.postId
      );

      return ResponseBuilder.success<ForumCommentReactionResponse>(
        reaction.toJSON() as ForumCommentReactionResponse,
        "Reaction updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to react to comment",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumCommentReactionResponse>(
        createInternalError("Failed to react to comment")
      );
    }
  }
}
