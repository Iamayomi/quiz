import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { GetExamDto } from "@/presentation/exams";
import { ExamRepository } from "@/infrastructure";
import { ExamResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for fetching a Exam.
 */
@Injectable()
export class GetExamUseCase {
  private readonly logger = new StructuredLogger(GetExamUseCase.name);

  constructor(private readonly examRepository: ExamRepository) { }

  async execute(payload: GetExamDto): Promise<ExamResponse> {
    try {
      this.logger.info("Fetching exam", payload);

      if (!payload.exam_id) {
        this.logger.warn("Exam ID is required", { payload });
        return ResponseBuilder.error<ExamResponse>(
          createRequiredError("exam_id")
        );
      }

      const exam = await this.examRepository.findById(payload.exam_id);

      if (!exam) {
        this.logger.info("Exam not found", { id: payload.exam_id });
        return ResponseBuilder.error<ExamResponse>(
          createNotFoundError("Exam", "exam_id")
        );
      }

      this.logger.info("Exam fetched successfully", {
        exam_id: exam.id,
        title: exam.title,
        subject_id: exam.subjectId,
        exam_type: exam.examType,
        status: exam.status,
      });
      return ResponseBuilder.success<ExamResponse>(
        exam.toJSON(),
        "Exam fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch exam",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamResponse>(
        createInternalError("Failed to fetch exam")
      );
    }
  }
}
