import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { QuestionRepository } from "@/infrastructure";
import { DeleteQuestionDto } from "@/presentation/questions/dtos";
import { DeleteQuestionResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * DeleteQuestionUseCase
 * @description Use case for permanently deleting a question.
 */
@Injectable()
export class DeleteQuestionUseCase {
  private readonly logger = new StructuredLogger(DeleteQuestionUseCase.name);

  constructor(private readonly questionRepository: QuestionRepository) {}

  /**
   * Execute the use case
   * @param id - The ID of the question to delete
   * @throws NotFoundException if the question is not found
   */
  async execute(payload: DeleteQuestionDto): Promise<DeleteQuestionResponse> {
    try {
      this.logger.info("Deleting question", {
        questionId: payload.question_id,
      });

      if (!payload.question_id) {
        this.logger.warn("Missing question_id for deletion", {
          question_id: payload.question_id,
        });
        return ResponseBuilder.error<DeleteQuestionResponse>(
          createRequiredError("question_id")
        );
      }

      // Optional: Check if exists first to return 404 explicitly if preferred
      // The repository's hardDelete might return false/null if not found,
      // but let's stick to the previous logic which checked the result.
      const deleted = await this.questionRepository.hardDelete(
        payload.question_id
      );

      // If hardDelete returns boolean/object indicating success
      if (!deleted) {
        this.logger.warn("Question not found for deletion", {
          questionId: payload.question_id,
        });
        return ResponseBuilder.error<DeleteQuestionResponse>(
          createNotFoundError("Question", "question_id")
        );
      }

      this.logger.info("Question deleted successfully", {
        questionId: payload.question_id,
      });
      return ResponseBuilder.success<DeleteQuestionResponse>(
        { success: true },
        "Question deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error("Failed to delete question", error as Error);
      return ResponseBuilder.error<DeleteQuestionResponse>(
        createInternalError("Failed to delete question")
      );
    }
  }
}
