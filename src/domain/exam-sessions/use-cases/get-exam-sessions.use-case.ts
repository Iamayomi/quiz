import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamSessionRepository } from "@/infrastructure";
import { GetExamSessionsDto } from "@/presentation/exam-sessions/dtos";
import { ExamSessionListResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

@Injectable()
export class GetExamSessionsUseCase {
  private readonly logger = new StructuredLogger(GetExamSessionsUseCase.name);

  constructor(private readonly examSessionRepository: ExamSessionRepository) {}

  async execute(
    payload: GetExamSessionsDto & { user_id?: string }
  ): Promise<ExamSessionListResponse> {
    try {
      this.logger.info("Fetching exam sessions", {
        userId: payload.user_id,
        examId: payload.exam_id,
        status: payload.status,
        page: payload.page,
        limit: payload.limit,
      });

      const page = payload.page || 1;
      const limit = payload.limit || 10;

      const result = await this.examSessionRepository.paginateByFilters({
        user_id: payload.user_id,
        exam_id: payload.exam_id,
        status: payload.status,
        page,
        limit,
      });
      this.logger.info("Exam sessions fetched successfully", {
        userId: payload.user_id,
        examId: payload.exam_id,
        status: payload.status,
        page: result.page,
      });
      return ResponseBuilder.success<ExamSessionListResponse>(
        {
          sessions: result.items.map(item => item.toJSON()),
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev,
          request: payload,
        },
        "Exam sessions fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch exam sessions",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamSessionListResponse>(
        createInternalError("Failed to fetch exam sessions")
      );
    }
  }
}
