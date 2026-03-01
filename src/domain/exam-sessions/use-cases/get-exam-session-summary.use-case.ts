import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  ExamRepository,
  ExamSessionRepository,
  UserAnswerRepository,
} from "@/infrastructure";
import { GetExamSessionDto } from "@/presentation/exam-sessions/dtos";
import { ExamSessionSummaryResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class GetExamSessionSummaryUseCase {
  private readonly logger = new StructuredLogger(
    GetExamSessionSummaryUseCase.name
  );

  constructor(
    private readonly examSessionRepository: ExamSessionRepository,
    private readonly userAnswerRepository: UserAnswerRepository,
    private readonly examRepository: ExamRepository
  ) {}

  async execute(
    payload: GetExamSessionDto
  ): Promise<ExamSessionSummaryResponse> {
    try {
      this.logger.info("Fetching exam session summary", {
        sessionId: payload.session_id,
        userId: payload.user_id,
      });

      if (!payload.session_id) {
        this.logger.warn(
          "Get exam session summary failed: Missing session_id in payload",
          {
            session_id: payload.session_id,
          }
        );
        return ResponseBuilder.error<ExamSessionSummaryResponse>(
          createRequiredError("session_id")
        );
      }

      const session = await this.examSessionRepository.findById(
        payload.session_id
      );

      if (!session) {
        this.logger.warn(
          "Get exam session summary failed: Exam session not found",
          {
            session_id: payload.session_id,
          }
        );
        return ResponseBuilder.error<ExamSessionSummaryResponse>(
          createNotFoundError("ExamSession", "session_id")
        );
      }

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

      const score =
        totalQuestions > 0
          ? Number(((summary.correct / totalQuestions) * 100).toFixed(2))
          : Number(session.score ?? 0);

      return ResponseBuilder.success<ExamSessionSummaryResponse>(
        {
          session: session.toJSON(),
          summary: {
            ...summary,
            total: totalQuestions,
            score,
          },
        },
        "Exam session summary retrieved successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch exam session summary",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamSessionSummaryResponse>(
        createInternalError("Failed to fetch exam session summary")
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
