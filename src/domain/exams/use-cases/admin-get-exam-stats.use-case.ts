import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamRepository, ExamSessionRepository } from "@/infrastructure";
import { ExamStatsResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Admin Exam Dashboard Stats Use Case
 * Aggregates exam-related counts for the exam dashboard.
 */
@Injectable()
export class AdminGetExamDashboardUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetExamDashboardUseCase.name
  );

  constructor(
    private readonly examRepository: ExamRepository,
    private readonly examSessionRepository: ExamSessionRepository
  ) {}

  async execute(): Promise<ExamStatsResponse> {
    try {
      this.logger.info("Processing exam dashboard stats request");

      const [examsCreated, activeExams, examsTaken, avgCompletionRatePercent] =
        await Promise.all([
          this.examRepository.count(),
          this.examRepository.countActive(),
          this.examSessionRepository.countCompleted(),
          this.examSessionRepository.getCompletionRatePercent(),
        ]);

      this.logger.info("Exam dashboard stats fetched successfully", {
        examsCreated,
        activeExams,
        examsTaken,
        avgCompletionRatePercent,
      });

      return ResponseBuilder.success<ExamStatsResponse>(
        {
          exams_created: examsCreated,
          total_exams_created: examsCreated,
          active_exams: activeExams,
          exams_taken: examsTaken,
          student_taken_exams: examsTaken,
          avg_completion_rate_percent: avgCompletionRatePercent,
        },
        "Exam stats retrieved successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing exam dashboard stats request",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamStatsResponse>(
        createInternalError("INTERNAL_ERROR")
      );
    }
  }
}
