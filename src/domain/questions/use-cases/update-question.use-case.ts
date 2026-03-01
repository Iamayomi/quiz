import { Injectable } from "@nestjs/common";
import { QuestionType, StructuredLogger } from "@/common";
import { QuestionOptionRepository, QuestionRepository } from "@/infrastructure";
import { UpdateQuestionDto } from "@/presentation/questions/dtos";
import { QuestionCreationStrategyFactory } from "../strategies/question-creation.strategy";
import { QuestionResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class UpdateQuestionUseCase {
  private readonly logger = new StructuredLogger(UpdateQuestionUseCase.name);

  constructor(
    private readonly questionRepository: QuestionRepository,
    private readonly questionOptionRepository: QuestionOptionRepository
  ) {}

  async execute(payload: UpdateQuestionDto): Promise<QuestionResponse> {
    try {
      this.logger.info("Updating question", {
        questionId: payload.question_id,
      });

      if (!payload.question_id) {
        this.logger.warn("Missing question_id for updating question", {
          question_id: payload.question_id,
        });
        return ResponseBuilder.error<QuestionResponse>(
          createRequiredError("question_id")
        );
      }

      const existingQuestion = await this.questionRepository.findById(
        payload.question_id
      );
      if (!existingQuestion) {
        this.logger.warn("Question not found for updating", {
          questionId: payload.question_id,
        });
        return ResponseBuilder.error<QuestionResponse>(
          createNotFoundError("Question", "question_id")
        );
      }

      // Validate content if it's being updated
      if (payload.content || payload.question_type) {
        const type =
          payload.question_type ||
          (existingQuestion.questionType as QuestionType);
        const content = payload.content || (existingQuestion.content as any);
        try {
          this.validateContent(content, type);
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Invalid content";
          return ResponseBuilder.error<QuestionResponse>(
            createBadRequestError(message, "content")
          );
        }
      }

      if (payload.options) {
        const effectiveType =
          payload.question_type ||
          (existingQuestion.questionType as QuestionType);
        const strategy =
          QuestionCreationStrategyFactory.createStrategy(effectiveType);
        try {
          strategy.validate(payload as any);
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Invalid options";
          return ResponseBuilder.error<QuestionResponse>(
            createBadRequestError(message, "options")
          );
        }
      }

      const updated = await this.questionRepository.updateById(
        payload.question_id,
        {
          exam_id: payload.exam_id,
          subject_id: payload.subject_id,
          content: payload.content,
          question_type: payload.question_type,
          meta: payload.meta,
        }
      );

      if (!updated) {
        this.logger.warn("Question not found after update attempt", {
          questionId: payload.question_id,
        });
        return ResponseBuilder.error<QuestionResponse>(
          createNotFoundError("Question", "question_id")
        );
      }

      if (payload.options) {
        const effectiveType =
          payload.question_type ||
          (existingQuestion.questionType as QuestionType);
        const strategy =
          QuestionCreationStrategyFactory.createStrategy(effectiveType);
        await this.questionOptionRepository.deleteByQuestionId(
          payload.question_id
        );
        await strategy.createOptions(
          payload.question_id,
          payload as any,
          this.questionOptionRepository
        );
      }

      this.logger.info("Question updated successfully", {
        questionId: payload.question_id,
      });
      return ResponseBuilder.success<QuestionResponse>(
        updated.toJSON(),
        "Question updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update question",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<QuestionResponse>(
        createInternalError("Failed to update question")
      );
    }
  }

  private validateContent(content: Record<string, any>, type: QuestionType) {
    if (!content.text) {
      throw new Error("Question content must have 'text'");
    }

    switch (type) {
      case QuestionType.MCQ:
      case QuestionType.MCQ_MULTI:
        break;
      case QuestionType.BOOLEAN:
        if (
          content.answer !== true &&
          content.answer !== false &&
          content.answer !== "true" &&
          content.answer !== "false"
        ) {
          throw new Error("Boolean questions must have a boolean answer");
        }
        break;
    }
  }
}
