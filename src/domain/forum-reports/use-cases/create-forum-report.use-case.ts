import { Injectable } from "@nestjs/common";
import { StructuredLogger, ForumReportStatus } from "@/common";
import { ForumPostRepository, ForumReportRepository } from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { CreateForumReportDto } from "@/presentation/forum/dtos";
import { ForumReportResponse } from "../interfaces";
import { ForumReport } from "../entities";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for creating a forum report.
 * Validates the input, checks if the post exists, and creates a new report.
 */
@Injectable()
export class CreateForumReportUseCase {
  private readonly logger = new StructuredLogger(CreateForumReportUseCase.name);

  constructor(
    private readonly postRepository: ForumPostRepository,
    private readonly reportRepository: ForumReportRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(payload: CreateForumReportDto): Promise<ForumReportResponse> {
    try {
      this.logger.info("Received request to create forum report", {
        postId: payload.post_id,
        userId: payload.user_id,
        reason: payload.reason,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request payload", {
          payload,
        });
        return ResponseBuilder.error<ForumReportResponse>(
          createBadRequestError("ForumReport", "user_id")
        );
      }

      if (!payload.post_id) {
        this.logger.warn("Post ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumReportResponse>(
          createBadRequestError("ForumReport", "post_id")
        );
      }

      const post = await this.postRepository.findById(payload.post_id);

      if (!post) {
        this.logger.warn("Forum post not found for reporting", {
          postId: payload.post_id,
        });
        return ResponseBuilder.error<ForumReportResponse>(
          createNotFoundError("ForumPost", "post_id")
        );
      }

      this.logger.info("Creating forum report", {
        postId: payload.post_id,
        userId: payload.user_id,
        reason: payload.reason,
      });

      const reportEntity = ForumReport.create({
        reported_by: payload.user_id,
        post_id: payload.post_id,
        reason: payload.reason,
        status: ForumReportStatus.OPEN,
      });

      const report = await this.reportRepository.createEntity(reportEntity);
      this.logger.info("Forum report created successfully", {
        reportId: report.id,
      });

      this.realtimeGateway.emitReportCreated(
        report.toJSON() as ForumReportResponse
      );

      return ResponseBuilder.success<ForumReportResponse>(
        report.toJSON() as ForumReportResponse,
        "Forum report created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create forum report",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumReportResponse>(
        createInternalError("Failed to create forum report")
      );
    }
  }
}
