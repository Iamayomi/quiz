import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumReportRepository } from "@/infrastructure";
import { RealtimeGateway } from "@/infrastructure/realtime";
import { ResolveForumReportDto } from "@/presentation/forum/dtos";
import { ForumReportResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for resolve forum report.
 */
@Injectable()
export class ResolveForumReportUseCase {
  private readonly logger = new StructuredLogger(
    ResolveForumReportUseCase.name
  );

  constructor(
    private readonly reportRepository: ForumReportRepository,
    private readonly realtimeGateway: RealtimeGateway
  ) {}

  /**
   * Execute the use case.
   */
  async execute(payload: ResolveForumReportDto): Promise<ForumReportResponse> {
    try {
      this.logger.info("Attempting to resolve forum report", {
        reportId: payload.report_id,
        userId: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("User ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumReportResponse>(
          createBadRequestError("ForumReport", "user_id")
        );
      }

      if (!payload.report_id) {
        this.logger.warn("Report ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumReportResponse>(
          createBadRequestError("ForumReport", "report_id")
        );
      }

      const report = await this.reportRepository.findById(payload.report_id);

      if (!report) {
        this.logger.warn("Forum report not found", {
          reportId: payload.report_id,
        });
        return ResponseBuilder.error<ForumReportResponse>(
          createNotFoundError("ForumReport", "report_id")
        );
      }

      this.logger.info("Resolving forum report", {
        reportId: payload.report_id,
        userId: payload.user_id,
      });

      const reportEntity = report;
      const resolvedEntity = reportEntity.resolve(payload.user_id);

      const updated = await this.reportRepository.updateById(
        payload.report_id,
        {
          status: resolvedEntity.status,
          resolved_by: resolvedEntity.resolvedBy,
          resolved_at: resolvedEntity.resolvedAt,
        }
      );

      const resolvedReport = (updated || reportEntity).toJSON();

      this.realtimeGateway.emitReportResolved(
        resolvedReport as ForumReportResponse
      );

      return ResponseBuilder.success<ForumReportResponse>(
        resolvedReport as ForumReportResponse,
        "Forum report resolved successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to resolve forum report",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumReportResponse>(
        createInternalError("Failed to resolve forum report")
      );
    }
  }
}
