import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamSessionRepository } from "@/infrastructure";
import { DeleteExamSessionDto } from "@/presentation/exam-sessions/dtos";
import { DeleteExamSessionResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class DeleteExamSessionUseCase {
  private readonly logger = new StructuredLogger(DeleteExamSessionUseCase.name);

  constructor(private readonly examSessionRepository: ExamSessionRepository) {}

  async execute(
    payload: DeleteExamSessionDto
  ): Promise<DeleteExamSessionResponse> {
    try {
      this.logger.info("Deleting exam session", {
        sessionId: payload.session_id,
        userId: payload.user_id,
      });

      if (!payload.session_id) {
        this.logger.warn(
          "Delete exam session failed: Missing session_id in payload",
          {
            session_id: payload.session_id,
          }
        );
        return ResponseBuilder.error<DeleteExamSessionResponse>(
          createRequiredError("session_id")
        );
      }

      const session = await this.examSessionRepository.findById(
        payload.session_id
      );
      if (!session) {
        this.logger.warn("Delete exam session failed: Exam session not found", {
          session_id: payload.session_id,
        });
        return ResponseBuilder.error<DeleteExamSessionResponse>(
          createNotFoundError("ExamSession", "session_id")
        );
      }

      await this.examSessionRepository.hardDelete(payload.session_id);

      return ResponseBuilder.success<DeleteExamSessionResponse>(
        { success: true, deleted_at: new Date() },
        "Exam session deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete exam session",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DeleteExamSessionResponse>(
        createInternalError("Failed to delete exam session")
      );
    }
  }
}
