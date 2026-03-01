import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamSessionRepository, UserAnswerRepository } from "@/infrastructure";
import { DeleteUserAnswerDto } from "@/presentation/user-answers/dtos";
import { DeleteUserAnswerResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createPermissionDeniedError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * DeleteUserAnswerUseCase
 * @description Use case for deleting a user answer by ID.
 */

@Injectable()
export class DeleteUserAnswerUseCase {
  private readonly logger = new StructuredLogger(DeleteUserAnswerUseCase.name);

  constructor(
    private readonly userAnswerRepository: UserAnswerRepository,
    private readonly examSessionRepository: ExamSessionRepository
  ) {}

  async execute(
    payload: DeleteUserAnswerDto & { user_id?: string }
  ): Promise<DeleteUserAnswerResponse> {
    try {
      this.logger.info("Deleting user answer", {
        answerId: payload.answer_id,
        userId: payload.user_id,
      });

      if (!payload.answer_id) {
        this.logger.warn(
          "Delete user answer failed: Missing answer_id in payload",
          {
            answer_id: payload.answer_id,
          }
        );
        return ResponseBuilder.error<DeleteUserAnswerResponse>(
          createRequiredError("answer_id")
        );
      }

      const answer = await this.userAnswerRepository.findById(
        payload.answer_id
      );
      if (!answer) {
        this.logger.warn("Delete user answer failed: User answer not found", {
          answer_id: payload.answer_id,
        });
        return ResponseBuilder.error<DeleteUserAnswerResponse>(
          createNotFoundError("UserAnswer", "answer_id")
        );
      }

      if (payload.user_id) {
        const session = await this.examSessionRepository.findById(
          answer.sessionId
        );
        if (!session || session.userId !== payload.user_id) {
          return ResponseBuilder.error<DeleteUserAnswerResponse>(
            createPermissionDeniedError(
              "You do not have access to this answer",
              "answer_id"
            )
          );
        }
      }

      await this.userAnswerRepository.hardDelete(payload.answer_id);

      return ResponseBuilder.success<DeleteUserAnswerResponse>(
        { success: true, deleted_at: new Date() },
        "User answer deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete user answer",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DeleteUserAnswerResponse>(
        createInternalError("Failed to delete user answer")
      );
    }
  }
}
