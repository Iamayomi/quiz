import { Injectable } from "@nestjs/common";
import { QuestionRepository, QuestionOptionRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { GetQuestionDto } from "@/presentation/questions/dtos";
import {
  QuestionOptionResponse,
  QuestionResponse,
  QuestionWithOptionsResponse,
} from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * GetQuestionUseCase
 * @description Use case for retrieving a single question by its ID.
 */
@Injectable()
export class GetQuestionUseCase {
  private readonly logger = new StructuredLogger(GetQuestionUseCase.name);

  constructor(
    private readonly questionRepository: QuestionRepository,
    private readonly questionOptionRepository: QuestionOptionRepository
  ) {}

  /**
   * Execute the use case
   * @param payload - The payload containing the question ID
   * @returns The question object
   * @throws NotFoundException if the question is not found
   */
  async execute(payload: GetQuestionDto): Promise<QuestionWithOptionsResponse> {
    try {
      this.logger.info("Fetching question", {
        questionId: payload.question_id,
      });

      if (!payload.question_id) {
        this.logger.warn("Missing question_id for fetching question", {
          question_id: payload.question_id,
        });
        return ResponseBuilder.error<QuestionWithOptionsResponse>(
          createRequiredError("question_id")
        );
      }

      const question = await this.questionRepository.findById(
        payload.question_id
      );

      if (!question) {
        this.logger.warn("Question not found", { id: payload.question_id });
        return ResponseBuilder.error<QuestionWithOptionsResponse>(
          createNotFoundError("Question", "question_id")
        );
      }

      const options = await this.questionOptionRepository.findByQuestionId(
        payload.question_id
      );

      const response: QuestionWithOptionsResponse = {
        ...(question.toJSON() as QuestionResponse),
        options: options.map(
          option => option.toJSON() as QuestionOptionResponse
        ),
      };

      return ResponseBuilder.success<QuestionWithOptionsResponse>(
        response,
        "Question fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch question",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<QuestionWithOptionsResponse>(
        createInternalError("Failed to fetch question")
      );
    }
  }
}
