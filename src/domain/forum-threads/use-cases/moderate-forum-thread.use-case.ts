import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumThreadRepository } from "@/infrastructure";
import { ModerateForumThreadDto } from "@/presentation/forum/dtos";
import { ForumThreadResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for moderate forum thread.
 */
@Injectable()
export class ModerateForumThreadUseCase {
  private readonly logger = new StructuredLogger(
    ModerateForumThreadUseCase.name
  );

  constructor(private readonly threadRepository: ForumThreadRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: ModerateForumThreadDto): Promise<ForumThreadResponse> {
    try {
      const thread = await this.threadRepository.findById(payload.thread_id);
      if (!thread) {
        this.logger.warn("Forum thread not found", {
          threadId: payload.thread_id,
        });
        return ResponseBuilder.error<ForumThreadResponse>(
          createNotFoundError("ForumThread", "thread_id")
        );
      }

      let threadEntity = thread;

      const updates: Record<string, any> = {};
      if (payload.is_locked !== undefined) {
        threadEntity = payload.is_locked
          ? threadEntity.lock()
          : threadEntity.unlock();
        updates.is_locked = threadEntity.isLocked;
      }
      if (payload.is_pinned !== undefined) {
        threadEntity = payload.is_pinned
          ? threadEntity.pin()
          : threadEntity.unpin();
        updates.is_pinned = threadEntity.isPinned;
      }

      if (Object.keys(updates).length === 0) {
        this.logger.warn(
          "No valid updates provided for forum thread moderation",
          {
            threadId: payload.thread_id,
            payload,
          }
        );
        return ResponseBuilder.error<ForumThreadResponse>(
          createBadRequestError("ForumThread", "updates")
        );
      }

      const updated = await this.threadRepository.updateById(
        payload.thread_id,
        updates
      );

      return ResponseBuilder.success<ForumThreadResponse>(
        (updated || threadEntity).toJSON() as ForumThreadResponse,
        "Forum thread updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to moderate forum thread",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumThreadResponse>(
        createInternalError("Failed to moderate forum thread")
      );
    }
  }
}
