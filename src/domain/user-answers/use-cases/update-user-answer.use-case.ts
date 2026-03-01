import { Injectable } from "@nestjs/common";
import { ExamSessionStatus, QuestionType, StructuredLogger } from "@/common";
import {
  ExamSessionRepository,
  QuestionOptionRepository,
  QuestionRepository,
  UserAnswerRepository,
} from "@/infrastructure";
import { UpdateUserAnswerDto } from "@/presentation/user-answers/dtos";
import { Question } from "@/domain/questions/entities";
import { UserAnswerResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createPermissionDeniedError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class UpdateUserAnswerUseCase {
  private readonly logger = new StructuredLogger(UpdateUserAnswerUseCase.name);

  constructor(
    private readonly userAnswerRepository: UserAnswerRepository,
    private readonly examSessionRepository: ExamSessionRepository,
    private readonly questionRepository: QuestionRepository,
    private readonly questionOptionRepository: QuestionOptionRepository
  ) {}

  async execute(
    payload: UpdateUserAnswerDto & { user_id?: string; is_admin?: boolean }
  ): Promise<UserAnswerResponse> {
    try {
      this.logger.info("Updating user answer", {
        answerId: payload.answer_id,
        userId: payload.user_id,
        isAdmin: payload.is_admin,
      });

      if (!payload.answer_id) {
        this.logger.warn("Missing answer_id for updating user answer", {
          answer_id: payload.answer_id,
        });
        return ResponseBuilder.error<UserAnswerResponse>(
          createRequiredError("answer_id")
        );
      }

      const answer = await this.userAnswerRepository.findById(
        payload.answer_id
      );
      if (!answer) {
        this.logger.warn("User answer not found for updating", {
          answer_id: payload.answer_id,
        });
        return ResponseBuilder.error<UserAnswerResponse>(
          createNotFoundError("UserAnswer", "answer_id")
        );
      }

      const session = await this.examSessionRepository.findById(
        answer.sessionId
      );
      if (!session) {
        this.logger.warn("Exam session not found for user answer update", {
          session_id: answer.sessionId,
        });
        return ResponseBuilder.error<UserAnswerResponse>(
          createNotFoundError("ExamSession", "session_id")
        );
      }

      if (payload.user_id && session.userId !== payload.user_id) {
        this.logger.warn(
          "User does not have permission to update this answer",
          {
            userId: payload.user_id,
            session_userId: session.userId,
          }
        );
        return ResponseBuilder.error<UserAnswerResponse>(
          createPermissionDeniedError(
            "You do not have access to this answer",
            "answer_id"
          )
        );
      }

      if (
        !payload.is_admin &&
        session.status !== ExamSessionStatus.IN_PROGRESS
      ) {
        this.logger.warn("Session is not in progress for user answer update", {
          session_id: session.id,
          session_status: session.status,
        });
        return ResponseBuilder.error<UserAnswerResponse>(
          createBadRequestError("Session is not in progress", "session_id")
        );
      }

      if (payload.option_id && payload.answer_text) {
        this.logger.warn(
          "Both option_id and answer_text provided for user answer update",
          {
            option_id: payload.option_id,
            answer_text: payload.answer_text,
          }
        );
        return ResponseBuilder.error<UserAnswerResponse>(
          createBadRequestError(
            "Provide either option_id or answer_text, not both",
            "answer"
          )
        );
      }

      const question = await this.questionRepository.findById(
        answer.questionId
      );
      if (!question) {
        this.logger.warn("Question not found for user answer update", {
          questionId: answer.questionId,
        });
        return ResponseBuilder.error<UserAnswerResponse>(
          createNotFoundError("Question", "question_id")
        );
      }

      const optionId = payload.option_id ?? answer.optionId ?? null;
      const answerText = payload.answer_text ?? answer.answerText ?? null;

      const validationError = this.validateUpdatedAnswer(
        question.questionType,
        optionId,
        answerText
      );
      if (validationError) {
        this.logger.warn("Validation error for updating user answer", {
          validationError,
          questionType: question.questionType,
          optionId,
          answerText,
        });
        return ResponseBuilder.error<UserAnswerResponse>(
          createBadRequestError(validationError, "answer")
        );
      }

      let isCorrect: boolean | null = answer.isCorrect ?? null;

      if (payload.is_admin && payload.is_correct !== undefined) {
        isCorrect = payload.is_correct;
      } else if (optionId) {
        const option = await this.questionOptionRepository.findById(optionId);
        if (!option || option.questionId !== question.id) {
          this.logger.warn(
            "Option does not belong to question for user answer update",
            {
              optionId,
              questionId: question.id,
            }
          );
          return ResponseBuilder.error<UserAnswerResponse>(
            createBadRequestError(
              "Option does not belong to question",
              "option_id"
            )
          );
        }
        isCorrect = option.isCorrect ?? null;
      } else {
        isCorrect = this.computeTextCorrect(question, answerText);
      }

      const updateData: Record<string, any> = {
        option_id: optionId,
        answer_text: answerText,
        is_correct: isCorrect,
      };

      const updated = await this.userAnswerRepository.updateById(
        payload.answer_id,
        updateData
      );

      return ResponseBuilder.success<UserAnswerResponse>(
        updated?.toJSON() as any,
        "User answer updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update user answer",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UserAnswerResponse>(
        createInternalError("Failed to update user answer")
      );
    }
  }

  private validateUpdatedAnswer(
    type: QuestionType,
    optionId: string | null,
    answerText: string | null
  ): string | null {
    if (type === QuestionType.MCQ || type === QuestionType.MCQ_MULTI) {
      if (!optionId) {
        return "Option ID is required for MCQ answers";
      }
      return null;
    }

    if (optionId) {
      return "This question type does not use options";
    }

    if (!answerText) {
      return "Answer text is required";
    }

    return null;
  }

  private computeTextCorrect(question: Question, answerText: string | null) {
    if (!answerText) return null;
    if (question.questionType === QuestionType.LONG) return null;

    const expected = question.content?.answer;
    if (expected === undefined || expected === null) return null;

    if (typeof expected === "boolean") {
      const parsed = this.parseBoolean(answerText);
      if (parsed === undefined) return null;
      return parsed === expected;
    }

    if (typeof expected === "number") {
      const parsed = Number(answerText);
      if (Number.isNaN(parsed)) return null;
      return parsed === expected;
    }

    if (Array.isArray(expected)) {
      const normalized = expected.map(value => this.normalize(String(value)));
      return normalized.includes(this.normalize(answerText));
    }

    if (typeof expected === "string") {
      return this.normalize(answerText) === this.normalize(expected);
    }

    return null;
  }

  private normalize(value: string) {
    return value.trim().toLowerCase();
  }

  private parseBoolean(value: string): boolean | undefined {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true") return true;
    if (normalized === "false") return false;
    return undefined;
  }
}
