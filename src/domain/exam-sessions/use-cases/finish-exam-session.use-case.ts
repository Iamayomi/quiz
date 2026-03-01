import { Injectable } from "@nestjs/common";
import { StructuredLogger, ExamSessionStatus } from "@/common";
import {
  ExamRepository,
  ExamSessionRepository,
  UserAnswerRepository,
} from "@/infrastructure";
import { FinishExamSessionDto } from "@/presentation/exam-sessions/dtos";
import { ExamSessionSummaryResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createPermissionDeniedError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class FinishExamSessionUseCase {
  private readonly logger = new StructuredLogger(FinishExamSessionUseCase.name);

  constructor(
    private readonly examSessionRepository: ExamSessionRepository,
    private readonly userAnswerRepository: UserAnswerRepository,
    private readonly examRepository: ExamRepository
  ) {}

  async execute(
    payload: FinishExamSessionDto
  ): Promise<ExamSessionSummaryResponse> {
    try {
      if (!payload.user_id) {
        this.logger.warn(
          "Finish exam session failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<ExamSessionSummaryResponse>(
          createRequiredError("user_id")
        );
      }

      this.logger.info("Finishing exam session", {
        sessionId: payload.session_id,
        userId: payload.user_id,
      });

      const session = await this.examSessionRepository.findById(
        payload.session_id
      );

      if (!session) {
        this.logger.warn("Finish exam session failed: Exam session not found", {
          session_id: payload.session_id,
        });
        return ResponseBuilder.error<ExamSessionSummaryResponse>(
          createNotFoundError("ExamSession", "session_id")
        );
      }

      if (session.userId !== payload.user_id) {
        this.logger.warn(
          "Finish exam session failed: User does not have access to session",
          {
            session_id: payload.session_id,
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<ExamSessionSummaryResponse>(
          createPermissionDeniedError(
            "You do not have access to this session",
            "session_id"
          )
        );
      }

      if (session.status !== ExamSessionStatus.IN_PROGRESS) {
        this.logger.warn(
          "Finish exam session failed: Session is already finished",
          {
            session_id: payload.session_id,
          }
        );
        return ResponseBuilder.error<ExamSessionSummaryResponse>(
          createBadRequestError("Session is already finished", "session_id")
        );
      }

      const status = payload.status ?? ExamSessionStatus.COMPLETED;

      if (
        status !== ExamSessionStatus.COMPLETED &&
        status !== ExamSessionStatus.ABANDONED
      ) {
        this.logger.warn("Finish exam session failed: Invalid finish status", {
          session_id: payload.session_id,
          status: payload.status,
        });
        return ResponseBuilder.error<ExamSessionSummaryResponse>(
          createBadRequestError("Invalid finish status", "status")
        );
      }

      const durationSeconds =
        payload.duration_seconds ?? session.durationSeconds;

      const answers = await this.userAnswerRepository.findBySessionId(
        session.id
      );

      const summary = this.computeSummary(answers);

      let totalQuestions = session.progress?.total ?? 0;
      if (!totalQuestions && session.examId) {
        const exam = await this.examRepository.findById(session.examId);
        totalQuestions = exam?.totalQuestions ?? 0;
      }
      if (!totalQuestions) totalQuestions = summary.answered;

      const scoreValue =
        payload.score !== undefined
          ? payload.score
          : totalQuestions > 0
            ? Number(((summary.correct / totalQuestions) * 100).toFixed(2))
            : 0;

      const progress = {
        ...(session.progress || {}),
        answered: summary.answered,
        total: totalQuestions,
      };

      const updated = await this.examSessionRepository.updateById(
        payload.session_id,
        {
          status,
          finished_at: new Date(),
          duration_seconds: durationSeconds,
          score: scoreValue,
          progress,
        }
      );

      this.logger.info("Exam session finished successfully", {
        sessionId: payload.session_id,
        status,
      });

      return ResponseBuilder.success<ExamSessionSummaryResponse>(
        {
          session: updated?.toJSON() as any,
          summary,
        },
        "Exam session finished successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to finish exam session",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamSessionSummaryResponse>(
        createInternalError("Failed to finish exam session")
      );
    }
  }

  private computeSummary(answers: any[]) {
    const byQuestion = new Map<
      string,
      { hasCorrect: boolean; hasIncorrect: boolean; hasGraded: boolean }
    >();

    for (const answer of answers) {
      const state = byQuestion.get(answer.questionId) || {
        hasCorrect: false,
        hasIncorrect: false,
        hasGraded: false,
      };

      if (answer.isCorrect === true) {
        state.hasCorrect = true;
        state.hasGraded = true;
      } else if (answer.isCorrect === false) {
        state.hasIncorrect = true;
        state.hasGraded = true;
      }

      byQuestion.set(answer.questionId, state);
    }

    let correct = 0;
    let incorrect = 0;
    let ungraded = 0;

    for (const state of byQuestion.values()) {
      if (!state.hasGraded) {
        ungraded += 1;
      } else if (state.hasIncorrect) {
        incorrect += 1;
      } else if (state.hasCorrect) {
        correct += 1;
      }
    }

    const answered = correct + incorrect + ungraded;

    return {
      answered,
      correct,
      incorrect,
      ungraded,
    };
  }
}
