import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  ForumThreadRepository,
  ForumThreadViewRepository,
} from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { GetForumThreadDto } from "@/presentation/forum/dtos";
import { ForumThreadResponse } from "../interfaces";
import { ForumThreadView } from "../entities";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for get forum thread.
 */
@Injectable()
export class GetForumThreadUseCase {
  private readonly logger = new StructuredLogger(GetForumThreadUseCase.name);

  constructor(
    private readonly threadRepository: ForumThreadRepository,
    private readonly threadViewRepository: ForumThreadViewRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(payload: GetForumThreadDto): Promise<ForumThreadResponse> {
    try {
      this.logger.info("Fetching forum thread", {
        threadId: payload.thread_id,
      });

      if (!payload.viewer_id) {
        this.logger.warn("Viewer ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumThreadResponse>(
          createBadRequestError("ForumThreadView", "viewer_id")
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

      const viewEntity = ForumThreadView.create({
        thread_id: payload.thread_id,
        user_id: payload.viewer_id,
        ip_address: payload.ip_address,
      });

      const view = await this.threadViewRepository.createEntity(viewEntity);
      this.logger.info("Forum thread fetched successfully", {
        threadId: payload.thread_id,
        viewId: view.id,
      });

      this.realtimeGateway.emitThreadViewed({
        thread_id: payload.thread_id,
        viewer_id: payload.viewer_id,
        viewed_at: view.viewedAt ?? new Date(),
      });

      return ResponseBuilder.success<ForumThreadResponse>(
        thread.toJSON() as ForumThreadResponse,
        "Forum thread fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum thread",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumThreadResponse>(
        createInternalError("Failed to fetch forum thread")
      );
    }
  }
}
