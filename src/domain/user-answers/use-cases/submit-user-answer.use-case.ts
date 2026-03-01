import { Injectable } from "@nestjs/common";
import { ExamSessionStatus, QuestionType, StructuredLogger } from "@/common";
import {
  ExamRepository,
  ExamSessionRepository,
  QuestionOptionRepository,
  QuestionRepository,
  UserAnswerRepository,
} from "@/infrastructure";
import { SubmitUserAnswerDto } from "@/presentation/user-answers/dtos";
import { Question } from "@/domain/questions/entities";
import { SubmitUserAnswerResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createPermissionDeniedError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class SubmitUserAnswerUseCase {
  private readonly logger = new StructuredLogger(SubmitUserAnswerUseCase.name);

  constructor(
    private readonly userAnswerRepository: UserAnswerRepository,
    private readonly examSessionRepository: ExamSessionRepository,
    private readonly questionRepository: QuestionRepository,
    private readonly questionOptionRepository: QuestionOptionRepository,
    private readonly examRepository: ExamRepository
  ) {}

  async execute(
    payload: SubmitUserAnswerDto & { user_id?: string; is_admin?: boolean }
  ): Promise<SubmitUserAnswerResponse> {
    try {
      if (!payload.user_id && !payload.is_admin) {
        return ResponseBuilder.error<SubmitUserAnswerResponse>(
          createRequiredError("user_id")
        );
      }

      this.logger.info("Submitting user answer", {
        sessionId: payload.session_id,
        questionId: payload.question_id,
        userId: payload.user_id,
      });

      const session = await this.examSessionRepository.findById(
        payload.session_id
      );
      if (!session) {
        return ResponseBuilder.error<SubmitUserAnswerResponse>(
          createNotFoundError("ExamSession", "session_id")
        );
      }

      if (payload.user_id && session.userId !== payload.user_id) {
        return ResponseBuilder.error<SubmitUserAnswerResponse>(
          createPermissionDeniedError(
            "You do not have access to this session",
            "session_id"
          )
        );
      }

      if (
        session.status !== ExamSessionStatus.IN_PROGRESS &&
        !payload.is_admin
      ) {
        return ResponseBuilder.error<SubmitUserAnswerResponse>(
          createBadRequestError("Session is not in progress", "session_id")
        );
      }

      const question = await this.questionRepository.findById(
        payload.question_id
      );
      if (!question) {
        return ResponseBuilder.error<SubmitUserAnswerResponse>(
          createNotFoundError("Question", "question_id")
        );
      }

      if (
        session.examId &&
        question.examId &&
        session.examId !== question.examId
      ) {
        return ResponseBuilder.error<SubmitUserAnswerResponse>(
          createBadRequestError(
            "Question does not belong to the session exam",
            "question_id"
          )
        );
      }

      const optionIds = this.resolveOptionIds(payload);

      const validationError = this.validatePayload(
        question.questionType,
        optionIds,
        payload.answer_text
      );
      if (validationError) {
        return ResponseBuilder.error<SubmitUserAnswerResponse>(
          createBadRequestError(validationError, "answer")
        );
      }

      await this.userAnswerRepository.deleteBySessionAndQuestion(
        session.id!,
        question.id!
      );

      let createdAnswers = [] as any[];

      if (optionIds.length > 0) {
        const options = await this.questionOptionRepository.findByQuestionId(
          question.id!
        );
        const optionMap = new Map(options.map(opt => [opt.id, opt]));

        for (const optionId of optionIds) {
          if (!optionMap.has(optionId)) {
            return ResponseBuilder.error<SubmitUserAnswerResponse>(
              createBadRequestError(
                `Option \"${optionId}\" does not belong to this question`,
                "option_id"
              )
            );
          }
        }

        createdAnswers = await this.userAnswerRepository.createEntities(
          optionIds.map(optionId => ({
            session_id: session.id!,
            question_id: question.id!,
            option_id: optionId,
            answer_text: null,
            is_correct: optionMap.get(optionId)?.isCorrect ?? null,
          }))
        );
      } else {
        const answerText = payload.answer_text ?? null;
        const isCorrect = this.computeTextCorrect(question, answerText);

        createdAnswers = await this.userAnswerRepository.createEntities([
          {
            session_id: session.id!,
            question_id: question.id!,
            option_id: null,
            answer_text: answerText,
            is_correct: isCorrect,
          },
        ]);
      }

      const answeredCount =
        await this.userAnswerRepository.countDistinctQuestionsBySession(
          session.id!
        );

      let totalQuestions = session.progress?.total ?? 0;
      if (!totalQuestions && session.examId) {
        const exam = await this.examRepository.findById(session.examId);
        totalQuestions = exam?.totalQuestions ?? 0;
      }
      if (!totalQuestions) totalQuestions = answeredCount;

      const progress = {
        ...(session.progress || {}),
        answered: answeredCount,
        total: totalQuestions,
      };

      await this.examSessionRepository.updateById(session.id!, { progress });

      return ResponseBuilder.success<SubmitUserAnswerResponse>(
        {
          answers: createdAnswers.map((answer: any) => answer.toJSON()),
          progress,
        },
        "User answer submitted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to submit user answer",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<SubmitUserAnswerResponse>(
        createInternalError("Failed to submit user answer")
      );
    }
  }

  private resolveOptionIds(payload: SubmitUserAnswerDto): string[] {
    if (payload.option_ids && payload.option_ids.length > 0) {
      return payload.option_ids;
    }
    if (payload.option_id) return [payload.option_id];
    return [];
  }

  private validatePayload(
    type: QuestionType,
    optionIds: string[],
    answerText?: string
  ): string | null {
    if (type === QuestionType.MCQ) {
      if (optionIds.length !== 1) {
        return "MCQ requires exactly one option";
      }
      return null;
    }

    if (type === QuestionType.MCQ_MULTI) {
      if (optionIds.length < 1) {
        return "MCQ_MULTI requires at least one option";
      }
      return null;
    }

    if (optionIds.length > 0) {
      return "This question type does not use options";
    }

    if (answerText === undefined || answerText === null || answerText === "") {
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
