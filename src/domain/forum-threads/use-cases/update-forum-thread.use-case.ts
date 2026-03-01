import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumThreadRepository } from "@/infrastructure";
import { UpdateForumThreadDto } from "@/presentation/forum/dtos";
import { ForumThreadResponse } from "../interfaces";
import {
  createBadRequestError,
  createForbiddenError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for update forum thread.
 */
@Injectable()
export class UpdateForumThreadUseCase {
  private readonly logger = new StructuredLogger(UpdateForumThreadUseCase.name);

  constructor(private readonly threadRepository: ForumThreadRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: UpdateForumThreadDto): Promise<ForumThreadResponse> {
    try {
      this.logger.info("Attempting to update forum thread", {
        threadId: payload.thread_id,
        userId: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request");
        return ResponseBuilder.error<ForumThreadResponse>(
          createNotFoundError("ForumThread", "user_id")
        );
      }

      if (!payload.thread_id) {
        this.logger.warn("Thread ID is missing in the request");
        return ResponseBuilder.error<ForumThreadResponse>(
          createNotFoundError("ForumThread", "thread_id")
        );
      }

      const thread = await this.threadRepository.findById(payload.thread_id);

      if (!thread) {
        this.logger.warn("Forum thread not found", {
          threadId: payload.thread_id,
        });
        return ResponseBuilder.error<ForumThreadResponse>(
          createNotFoundError("ForumThread", "thread_id")
        );
      }

      const threadEntity = thread;

      if (threadEntity.authorId !== payload.user_id) {
        this.logger.warn("User is not the author of the thread", {
          threadId: payload.thread_id,
          userId: payload.user_id,
        });
        return ResponseBuilder.error<ForumThreadResponse>(
          createForbiddenError("ForumThread")
        );
      }

      if (threadEntity.isLocked) {
        this.logger.warn("Cannot update a locked forum thread", {
          threadId: payload.thread_id,
        });
        return ResponseBuilder.error<ForumThreadResponse>(
          createBadRequestError("ForumThread", "locked")
        );
      }

      const title = payload.title?.trim();
      if (!title) {
        this.logger.warn("Thread title is required for update", {
          threadId: payload.thread_id,
        });
        return ResponseBuilder.error<ForumThreadResponse>(
          createBadRequestError("ForumThread", "title")
        );
      }

      this.logger.info("Updating forum thread", {
        threadId: payload.thread_id,
        userId: payload.user_id,
      });

      const updatedEntity = threadEntity.update({ title });

      const updated = await this.threadRepository.updateById(
        payload.thread_id,
        { title: updatedEntity.title }
      );

      return ResponseBuilder.success<ForumThreadResponse>(
        (updated || threadEntity).toJSON() as ForumThreadResponse,
        "Forum thread updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update forum thread",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumThreadResponse>(
        createInternalError("Failed to update forum thread")
      );
    }
  }
}
