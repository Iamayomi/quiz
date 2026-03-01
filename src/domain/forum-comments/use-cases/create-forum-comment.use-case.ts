import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCommentRepository, ForumPostRepository } from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { CreateForumCommentDto } from "@/presentation/forum/dtos";
import { ForumCommentResponse } from "../interfaces";
import { ForumComment } from "../entities";
import {
  createInternalError,
  createInvalidError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for creating a forum comment. This allows users to comment on forum posts and reply to other comments.
 * It validates the existence of the post being commented on and the parent comment if it's a reply.
 * The comment content is also validated to ensure it's not empty.
 */
@Injectable()
export class CreateForumCommentUseCase {
  private readonly logger = new StructuredLogger(
    CreateForumCommentUseCase.name
  );

  constructor(
    private readonly postRepository: ForumPostRepository,
    private readonly commentRepository: ForumCommentRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(payload: CreateForumCommentDto): Promise<ForumCommentResponse> {
    try {
      this.logger.info("Creating forum comment", {
        postId: payload.post_id,
        authorId: payload.user_id,
        parentCommentId: payload.parent_comment_id,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumCommentResponse>(
          createNotFoundError("ForumComment", "user_id")
        );
      }

      const content = payload.content?.trim();

      if (!content) {
        this.logger.warn("Comment content is required", { payload });
        return ResponseBuilder.error<ForumCommentResponse>(
          createNotFoundError("ForumComment", "content")
        );
      }

      if (!payload.post_id) {
        this.logger.warn("Post ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumCommentResponse>(
          createNotFoundError("ForumComment", "post_id")
        );
      }

      const post = await this.postRepository.findById(payload.post_id);
      if (!post) {
        this.logger.warn("Forum post not found", { postId: payload.post_id });
        return ResponseBuilder.error<ForumCommentResponse>(
          createNotFoundError("ForumComment", "post_id")
        );
      }

      if (payload.parent_comment_id) {
        const parent = await this.commentRepository.findById(
          payload.parent_comment_id
        );
        if (!parent || parent.postId !== payload.post_id) {
          this.logger.warn("Invalid parent comment", {
            parentCommentId: payload.parent_comment_id,
            postId: payload.post_id,
          });
          return ResponseBuilder.error<ForumCommentResponse>(
            createInvalidError("ForumComment", "parent_comment_id")
          );
        }
      }

      const commentEntity = ForumComment.create({
        post_id: payload.post_id,
        author_id: payload.user_id,
        parent_comment_id: payload.parent_comment_id,
        content,
        is_edited: false,
      });

      const comment = await this.commentRepository.createEntity(commentEntity);

      this.logger.info("Forum comment created", {
        commentId: comment.id,
        postId: payload.post_id,
        authorId: payload.user_id,
      });

      this.realtimeGateway.emitCommentCreated(comment.toJSON(), post.threadId);

      return ResponseBuilder.success<ForumCommentResponse>(
        comment.toJSON() as ForumCommentResponse,
        "Comment created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create forum comment",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumCommentResponse>(
        createInternalError("An error occurred while creating the comment")
      );
    }
  }
}
