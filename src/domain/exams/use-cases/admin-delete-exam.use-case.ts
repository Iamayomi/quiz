import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamRepository } from "@/infrastructure";
import { DeleteExamDto } from "@/presentation/exams/dtos";
import { ExamDeleteResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for permanently deleting an examination.
 */
@Injectable()
export class DeleteExamUseCase {
  private readonly logger = new StructuredLogger(DeleteExamUseCase.name);

  constructor(private readonly examRepository: ExamRepository) { }

  async execute(payload: DeleteExamDto): Promise<ExamDeleteResponse> {
    try {
      this.logger.info("Permanently deleting exam", {
        exam_id: payload.exam_id,
      });

      if (!payload.exam_id) {
        this.logger.warn("Delete exam failed: Missing exam_id in payload", {
          exam_id: payload.exam_id,
        });
        return ResponseBuilder.error<ExamDeleteResponse>(
          createRequiredError("exam_id")
        );
      }

      const exam = await this.examRepository.findById(payload.exam_id);
      if (!exam) {
        this.logger.warn("Delete exam failed: Exam not found", {
          exam_id: payload.exam_id,
        });
        return ResponseBuilder.error<ExamDeleteResponse>(
          createNotFoundError("Exam", "exam_id")
        );
      }

      await this.examRepository.hardDelete(payload.exam_id);

      this.logger.info("Exam permanently deleted successfully", {
        exam_id: payload.exam_id,
      });
      return ResponseBuilder.success<ExamDeleteResponse>(
        { success: true },
        "Exam deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to permanently delete exam",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamDeleteResponse>(
        createInternalError("Failed to delete exam")
      );
    }
  }
}
