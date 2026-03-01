import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamSessionRepository, UserAnswerRepository } from "@/infrastructure";
import { GetUserAnswerDto } from "@/presentation/user-answers/dtos";
import { UserAnswerResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createPermissionDeniedError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * GetUserAnswerUseCase
 * @description Use case for fetching a single user answer by ID.
 */

@Injectable()
export class GetUserAnswerUseCase {
  private readonly logger = new StructuredLogger(GetUserAnswerUseCase.name);

  constructor(
    private readonly userAnswerRepository: UserAnswerRepository,
    private readonly examSessionRepository: ExamSessionRepository
  ) {}

  async execute(
    payload: GetUserAnswerDto & { user_id?: string }
  ): Promise<UserAnswerResponse> {
    try {
      this.logger.info("Fetching user answer", {
        answerId: payload.answer_id,
        userId: payload.user_id,
      });

      if (!payload.answer_id) {
        return ResponseBuilder.error<UserAnswerResponse>(
          createRequiredError("answer_id")
        );
      }

      const answer = await this.userAnswerRepository.findById(
        payload.answer_id
      );
      if (!answer) {
        return ResponseBuilder.error<UserAnswerResponse>(
          createNotFoundError("UserAnswer", "answer_id")
        );
      }

      if (payload.user_id) {
        const session = await this.examSessionRepository.findById(
          answer.sessionId
        );
        if (!session || session.userId !== payload.user_id) {
          return ResponseBuilder.error<UserAnswerResponse>(
            createPermissionDeniedError(
              "You do not have access to this answer",
              "answer_id"
            )
          );
        }
      }

      return ResponseBuilder.success<UserAnswerResponse>(
        answer.toJSON(),
        "User answer fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch user answer",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UserAnswerResponse>(
        createInternalError("Failed to fetch user answer")
      );
    }
  }
}
