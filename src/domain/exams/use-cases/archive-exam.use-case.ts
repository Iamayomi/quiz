import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamRepository } from "@/infrastructure";
import { ExamStatus } from "@/common";
import { DeleteExamDto } from "@/presentation/exams/dtos";
import { ExamDeleteResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for archiving an examination.
 */
@Injectable()
export class ArchiveExamUseCase {
  private readonly logger = new StructuredLogger(ArchiveExamUseCase.name);

  constructor(private readonly examRepository: ExamRepository) {}

  async execute(payload: DeleteExamDto): Promise<ExamDeleteResponse> {
    try {
      this.logger.info("Archiving exam", { exam_id: payload.exam_id });

      if (!payload.exam_id) {
        this.logger.warn("Archive exam failed: Missing exam_id in payload", {
          exam_id: payload.exam_id,
        });
        return ResponseBuilder.error<ExamDeleteResponse>(
          createRequiredError("exam_id")
        );
      }

      const exam = await this.examRepository.findById(payload.exam_id);
      if (!exam) {
        this.logger.warn("Archive exam failed: Exam not found", {
          exam_id: payload.exam_id,
        });
        return ResponseBuilder.error<ExamDeleteResponse>(
          createNotFoundError("Exam", "exam_id")
        );
      }

      if (exam.status === ExamStatus.ONGOING) {
        this.logger.warn(
          "Archive exam failed: Ongoing exams cannot be archived",
          {
            exam_id: payload.exam_id,
            status: exam.status,
          }
        );
        return ResponseBuilder.error<ExamDeleteResponse>(
          createBadRequestError("Ongoing exams cannot be archived", "status")
        );
      }

      await this.examRepository.archiveExam(payload.exam_id);

      this.logger.info("Exam Archived successfully", {
        exam_id: payload.exam_id,
      });
      return ResponseBuilder.success<ExamDeleteResponse>(
        { success: true },
        "Exam archived successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to Archive exam",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamDeleteResponse>(
        createInternalError("Failed to archive exam")
      );
    }
  }
}
