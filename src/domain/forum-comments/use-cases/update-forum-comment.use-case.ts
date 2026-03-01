import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCommentRepository } from "@/infrastructure";
import { UpdateForumCommentDto } from "@/presentation/forum/dtos";
import { ForumCommentResponse } from "../interfaces";
import {
  createUnauthenticatedError,
  createInternalError,
  createInvalidError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for updating a forum comment. Allows users to edit their own comments.
 * Only the comment author can update their comment, and the content cannot be empty.
 */
@Injectable()
export class UpdateForumCommentUseCase {
  private readonly logger = new StructuredLogger(
    UpdateForumCommentUseCase.name
  );

  constructor(private readonly commentRepository: ForumCommentRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: UpdateForumCommentDto): Promise<ForumCommentResponse> {
    try {
      this.logger.info("Updating forum comment", {
        commentId: payload.comment_id,
        userId: payload.user_id,
      });

      if (!payload.comment_id) {
        this.logger.warn("Comment ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumCommentResponse>(
          createNotFoundError("ForumComment", "comment_id")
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
          createUnauthenticatedError("ForumComment")
        );
      }

      const content = payload.content?.trim();
      if (!content) {
        this.logger.warn("Comment content is required", { payload });
        return ResponseBuilder.error<ForumCommentResponse>(
          createInvalidError("ForumComment", "content")
        );
      }

      const updatedEntity = commentEntity.updateContent(content);
      const updated = await this.commentRepository.updateById(
        payload.comment_id,
        {
          content: updatedEntity.content,
          is_edited: updatedEntity.isEdited,
        }
      );

      this.logger.info("Forum comment updated successfully", {
        commentId: payload.comment_id,
      });

      return ResponseBuilder.success<ForumCommentResponse>(
        (updated || commentEntity).toJSON() as ForumCommentResponse,
        "Comment updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update forum comment",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumCommentResponse>(
        createInternalError("An error occurred while updating the comment")
      );
    }
  }
}
