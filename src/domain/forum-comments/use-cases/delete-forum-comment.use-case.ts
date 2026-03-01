import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCommentRepository } from "@/infrastructure";
import { DeleteForumCommentDto } from "@/presentation/forum/dtos";
import { ForumCommentResponse } from "../interfaces";
import {
  createForbiddenError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for deleting a forum comment. Allows users to delete their own comments.
 * Only the comment author can delete their comment.
 */
@Injectable()
export class DeleteForumCommentUseCase {
  private readonly logger = new StructuredLogger(
    DeleteForumCommentUseCase.name
  );

  constructor(private readonly commentRepository: ForumCommentRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: DeleteForumCommentDto): Promise<ForumCommentResponse> {
    try {
      this.logger.info("Deleting forum comment", {
        commentId: payload.comment_id,
        userId: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumCommentResponse>(
          createNotFoundError("ForumComment", "user_id")
        );
      }

      const commentEntity = await this.commentRepository.findById(
        payload.comment_id
      );
      if (!commentEntity) {
        this.logger.warn("Forum comment not found", {
          commentId: payload.comment_id,
        });
        return ResponseBuilder.error<ForumCommentResponse>(
          createNotFoundError("ForumComment", "comment_id")
        );
      }

      if (commentEntity.authorId !== payload.user_id) {
        this.logger.warn("User is not the author of the comment", {
          commentId: payload.comment_id,
          userId: payload.user_id,
        });
        return ResponseBuilder.error<ForumCommentResponse>(
          createForbiddenError("ForumComment")
        );
      }

      await this.commentRepository.softDelete(payload.comment_id);

      this.logger.info("Forum comment deleted successfully", {
        commentId: payload.comment_id,
      });

      return ResponseBuilder.success<ForumCommentResponse>(
        commentEntity.toJSON() as ForumCommentResponse,
        "Comment deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete forum comment",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumCommentResponse>(
        createInternalError("An error occurred while deleting the comment")
      );
    }
  }
}
