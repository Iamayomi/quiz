import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  ForumCategoryRepository,
  ForumPostRepository,
  ForumThreadRepository,
} from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { CreateForumThreadDto } from "@/presentation/forum/dtos";
import { ForumThreadResponse } from "../interfaces";
import { ForumThread } from "../entities";
import { ForumPost } from "../../forum-post/entities/forum-post.entity";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for creating a new forum thread. Validates input, checks category existence, and creates the thread along with the initial post.
 */
@Injectable()
export class CreateForumThreadUseCase {
  private readonly logger = new StructuredLogger(CreateForumThreadUseCase.name);

  constructor(
    private readonly categoryRepository: ForumCategoryRepository,
    private readonly threadRepository: ForumThreadRepository,
    private readonly postRepository: ForumPostRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(payload: CreateForumThreadDto): Promise<ForumThreadResponse> {
    try {
      this.logger.info("Creating forum thread", {
        categoryId: payload.category_id,
        userId: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumThreadResponse>(
          createBadRequestError("ForumThread", "user_id")
        );
      }

      const title = payload.title?.trim();
      if (!title) {
        this.logger.warn("Thread title is required", { payload });
        return ResponseBuilder.error<ForumThreadResponse>(
          createBadRequestError("ForumThread", "title")
        );
      }

      const content = payload.content?.trim();
      if (!content) {
        this.logger.warn("Thread content is required", { payload });
        return ResponseBuilder.error<ForumThreadResponse>(
          createBadRequestError("ForumThread", "content")
        );
      }

      const category = await this.categoryRepository.findById(
        payload.category_id
      );
      if (!category) {
        this.logger.warn("Forum category not found", {
          categoryId: payload.category_id,
        });
        return ResponseBuilder.error<ForumThreadResponse>(
          createNotFoundError("ForumCategory", "category_id")
        );
      }

      const threadEntity = ForumThread.create({
        category_id: payload.category_id,
        author_id: payload.user_id,
        title,
        is_locked: false,
        is_pinned: false,
      });

      const thread = await this.threadRepository.createEntity(threadEntity);

      const postEntity = ForumPost.create({
        thread_id: thread.id,
        author_id: payload.user_id,
        content,
        tags: payload.tags ?? [],
      });

      const post = await this.postRepository.createEntity(postEntity);

      this.logger.info("Forum thread created successfully", {
        threadId: thread.id,
      });

      this.realtimeGateway.emitThreadCreated(thread.toJSON());
      this.realtimeGateway.emitPostCreated(post.toJSON());

      return ResponseBuilder.success<ForumThreadResponse>(
        thread.toJSON() as ForumThreadResponse,
        "Forum thread created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create forum thread",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumThreadResponse>(
        createInternalError("Failed to create forum thread")
      );
    }
  }
}
