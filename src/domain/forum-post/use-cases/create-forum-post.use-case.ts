import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumPostRepository, ForumThreadRepository } from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { CreateForumPostDto } from "@/presentation/forum/dtos";
import { ForumPostResponse } from "../interfaces";
import { ForumPost } from "../entities";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for creating a forum post. This allows users to comment on forum threads and reply to other posts.
 * It validates the existence of the thread being commented on and the parent post if it's a reply.
 * The post content is also validated to ensure it's not empty.
 */
@Injectable()
export class CreateForumPostUseCase {
  private readonly logger = new StructuredLogger(CreateForumPostUseCase.name);

  constructor(
    private readonly threadRepository: ForumThreadRepository,
    private readonly postRepository: ForumPostRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(payload: CreateForumPostDto): Promise<ForumPostResponse> {
    try {
      this.logger.info("Creating forum post", {
        threadId: payload.thread_id,
        parentPostId: payload.parent_post_id,
        authorId: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request payload", {
          payload,
        });
        return ResponseBuilder.error<ForumPostResponse>(
          createBadRequestError("ForumPost", "user_id")
        );
      }

      const content = payload.content?.trim();
      if (!content) {
        this.logger.warn("Post content is required", { payload });
        return ResponseBuilder.error<ForumPostResponse>(
          createBadRequestError("ForumPost", "content")
        );
      }

      if (!payload.thread_id) {
        this.logger.warn("Thread ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumPostResponse>(
          createBadRequestError("ForumPost", "thread_id")
        );
      }

      const thread = await this.threadRepository.findById(payload.thread_id);
      if (!thread) {
        this.logger.warn("Forum thread not found", {
          threadId: payload.thread_id,
        });
        return ResponseBuilder.error<ForumPostResponse>(
          createNotFoundError("ForumThread", "thread_id")
        );
      }

      if (thread.isLocked) {
        this.logger.warn("Cannot create post in a locked thread", {
          threadId: payload.thread_id,
        });
        return ResponseBuilder.error<ForumPostResponse>(
          createBadRequestError("ForumPost", "thread_locked")
        );
      }

      if (payload.parent_post_id) {
        const parent = await this.postRepository.findById(
          payload.parent_post_id
        );
        if (!parent || parent.threadId !== payload.thread_id) {
          return ResponseBuilder.error<ForumPostResponse>(
            createBadRequestError("ForumPost", "parent_post_id")
          );
        }
      }

      const postEntity = ForumPost.create({
        thread_id: payload.thread_id,
        author_id: payload.user_id,
        parent_post_id: payload.parent_post_id,
        content,
        tags: payload.tags ?? [],
      });

      const post = await this.postRepository.createEntity(postEntity);

      this.logger.info("Forum post created successfully", { postId: post.id });

      this.realtimeGateway.emitPostCreated(post.toJSON());

      return ResponseBuilder.success<ForumPostResponse>(
        post.toJSON() as ForumPostResponse,
        "Forum post created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create forum post",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumPostResponse>(
        createInternalError("Failed to create forum post")
      );
    }
  }
}
