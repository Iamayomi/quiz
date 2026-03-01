import { Injectable } from "@nestjs/common";
import { StructuredLogger, ExamSessionStatus } from "@/common";
import { ExamSessionRepository } from "@/infrastructure";
import { UpdateExamSessionDto } from "@/presentation/exam-sessions/dtos";
import { ExamSessionResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createPermissionDeniedError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class UpdateExamSessionUseCase {
  private readonly logger = new StructuredLogger(UpdateExamSessionUseCase.name);

  constructor(private readonly examSessionRepository: ExamSessionRepository) {}

  async execute(payload: UpdateExamSessionDto): Promise<ExamSessionResponse> {
    try {
      this.logger.info("Updating exam session", {
        sessionId: payload.session_id,
        userId: payload.user_id,
      });

      if (!payload.session_id) {
        this.logger.warn(
          "Update exam session failed: Missing session_id in payload",
          {
            session_id: payload.session_id,
          }
        );
        return ResponseBuilder.error<ExamSessionResponse>(
          createRequiredError("session_id")
        );
      }

      const session = await this.examSessionRepository.findById(
        payload.session_id
      );

      if (!session) {
        this.logger.warn("Update exam session failed: Exam session not found", {
          session_id: payload.session_id,
        });
        return ResponseBuilder.error<ExamSessionResponse>(
          createNotFoundError("ExamSession", "session_id")
        );
      }

      if (payload.user_id && session.userId !== payload.user_id) {
        this.logger.warn(
          "Update exam session failed: User does not own session",
          {
            session_id: payload.session_id,
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<ExamSessionResponse>(
          createPermissionDeniedError(
            "You do not have access to this session",
            "session_id"
          )
        );
      }

      if (session.status !== ExamSessionStatus.IN_PROGRESS) {
        this.logger.warn(
          "Update exam session failed: Session is not in progress",
          {
            session_id: payload.session_id,
            status: session.status,
          }
        );
        return ResponseBuilder.error<ExamSessionResponse>(
          createBadRequestError(
            "Only in-progress sessions can be updated",
            "session_id"
          )
        );
      }

      const updateData: Record<string, any> = {};

      if (payload.progress) updateData.progress = payload.progress;
      if (payload.duration_seconds !== undefined) {
        updateData.duration_seconds = payload.duration_seconds;
        if (payload.status) updateData.status = payload.status;
        if (payload.score !== undefined) updateData.score = payload.score;
        if (payload.finished_at) {
          updateData.finished_at = new Date(payload.finished_at);
        }
      }

      if (Object.keys(updateData).length === 0) {
        this.logger.warn(
          "Update exam session failed: No valid fields to update",
          {
            session_id: payload.session_id,
          }
        );
        return ResponseBuilder.error<ExamSessionResponse>(
          createBadRequestError("No valid fields to update", "payload")
        );
      }

      const updated = await this.examSessionRepository.updateById(
        payload.session_id,
        updateData
      );

      this.logger.info("Exam session updated successfully", {
        sessionId: payload.session_id,
      });

      return ResponseBuilder.success<ExamSessionResponse>(
        updated?.toJSON() as any,
        "Exam session updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update exam session",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamSessionResponse>(
        createInternalError("Failed to update exam session")
      );
    }
  }
}
