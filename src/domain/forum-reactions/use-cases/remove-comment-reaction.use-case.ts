import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  ForumCommentReactionRepository,
  ForumCommentRepository,
} from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { RemoveCommentReactionDto } from "@/presentation/forum/dtos";
import { ForumCommentReactionResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for remove comment reaction.
 */
@Injectable()
export class RemoveCommentReactionUseCase {
  private readonly logger = new StructuredLogger(
    RemoveCommentReactionUseCase.name
  );

  constructor(
    private readonly commentRepository: ForumCommentRepository,
    private readonly commentReactionRepository: ForumCommentReactionRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(
    payload: RemoveCommentReactionDto & { user_id: string }
  ): Promise<ForumCommentReactionResponse | null> {
    try {
      this.logger.info("Removing reaction from forum comment", {
        commentId: payload.comment_id,
        userId: payload.user_id,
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

      const deleted = await this.commentReactionRepository.deleteReaction(
        payload.comment_id,
        payload.user_id
      );
      if (!deleted) {
        return ResponseBuilder.error<ForumCommentReactionResponse>(
          createNotFoundError("ForumCommentReaction", "reaction")
        );
      }

      this.realtimeGateway.emitCommentReactionRemoved(
        deleted.toJSON(),
        comment.postId
      );

      return ResponseBuilder.success<ForumCommentReactionResponse>(
        deleted.toJSON() as ForumCommentReactionResponse,
        "Reaction removed successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to remove comment reaction",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumCommentReactionResponse>(
        createInternalError("Failed to remove comment reaction")
      );
    }
  }
}
