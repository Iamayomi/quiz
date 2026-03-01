import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamSessionRepository } from "@/infrastructure";
import { GetExamSessionDto } from "@/presentation/exam-sessions/dtos";
import { ExamSessionResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class GetExamSessionUseCase {
  private readonly logger = new StructuredLogger(GetExamSessionUseCase.name);

  constructor(private readonly examSessionRepository: ExamSessionRepository) {}

  async execute(payload: GetExamSessionDto): Promise<ExamSessionResponse> {
    try {
      this.logger.info("Fetching exam session", {
        sessionId: payload.session_id,
        userId: payload.user_id,
      });

      if (!payload.session_id) {
        this.logger.warn(
          "Get exam session failed: Missing session_id in payload",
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
        this.logger.warn("Get exam session failed: Exam session not found", {
          session_id: payload.session_id,
        });
        return ResponseBuilder.error<ExamSessionResponse>(
          createNotFoundError("ExamSession", "session_id")
        );
      }

      return ResponseBuilder.success<ExamSessionResponse>(
        session.toJSON(),
        "Exam session fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch exam session",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamSessionResponse>(
        createInternalError("Failed to fetch exam session")
      );
    }
  }
}
