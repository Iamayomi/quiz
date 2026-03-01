import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumThreadRepository } from "@/infrastructure";
import { DeleteForumThreadDto } from "@/presentation/forum/dtos";
import { ForumThreadResponse } from "../interfaces";
import {
  createBadRequestError,
  createForbiddenError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
/**
 * Use case for delete forum thread.
 */
@Injectable()
export class DeleteForumThreadUseCase {
  private readonly logger = new StructuredLogger(DeleteForumThreadUseCase.name);

  constructor(private readonly threadRepository: ForumThreadRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: DeleteForumThreadDto): Promise<ForumThreadResponse> {
    try {
      this.logger.info("Deleting forum thread", {
        threadId: payload.thread_id,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumThreadResponse>(
          createBadRequestError("ForumThread", "user_id")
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

      if (thread.authorId !== payload.user_id) {
        this.logger.warn("User is not the author of the thread", {
          threadId: payload.thread_id,
          userId: payload.user_id,
        });
        return ResponseBuilder.error<ForumThreadResponse>(
          createForbiddenError("ForumThread")
        );
      }

      await this.threadRepository.hardDelete(payload.thread_id);

      this.logger.info("Forum thread deleted successfully", {
        threadId: payload.thread_id,
      });
      return ResponseBuilder.success<ForumThreadResponse>(
        thread.toJSON() as ForumThreadResponse,
        "Forum thread deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete forum thread",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumThreadResponse>(
        createInternalError("Failed to delete forum thread")
      );
    }
  }
}
