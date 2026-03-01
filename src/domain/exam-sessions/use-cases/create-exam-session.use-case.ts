import { Injectable } from "@nestjs/common";
import { StructuredLogger, ExamSessionStatus } from "@/common";
import {
  ExamRepository,
  ExamSessionRepository,
  UserRepository,
} from "@/infrastructure";
import { CreateExamSessionDto } from "@/presentation/exam-sessions/dtos";
import { ExamSession } from "../entities";
import { ExamSessionResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class CreateExamSessionUseCase {
  private readonly logger = new StructuredLogger(CreateExamSessionUseCase.name);

  constructor(
    private readonly examSessionRepository: ExamSessionRepository,
    private readonly examRepository: ExamRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(payload: CreateExamSessionDto): Promise<ExamSessionResponse> {
    try {
      const userId = payload.user_id;
      if (!userId) {
        this.logger.warn(
          "Create exam session failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<ExamSessionResponse>(
          createRequiredError("user_id")
        );
      }

      this.logger.info("Creating exam session", {
        userId,
        examId: payload.exam_id,
      });

      const user = await this.userRepository.findById(userId);

      if (!user) {
        this.logger.warn("Create exam session failed: User not found", {
          user_id: userId,
        });
        return ResponseBuilder.error<ExamSessionResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      const exam = await this.examRepository.findById(payload.exam_id);
      if (!exam) {
        this.logger.warn("Create exam session failed: Exam not found", {
          exam_id: payload.exam_id,
        });
        return ResponseBuilder.error<ExamSessionResponse>(
          createNotFoundError("Exam", "exam_id")
        );
      }

      const progress = {
        answered: 0,
        total: exam.totalQuestions ?? 0,
      };

      const sessionEntity = ExamSession.create({
        user_id: userId,
        exam_id: payload.exam_id,
        started_at: new Date(),
        finished_at: null,
        duration_seconds: 0,
        status: ExamSessionStatus.IN_PROGRESS,
        score: 0,
        progress,
      });
      const session =
        await this.examSessionRepository.createEntity(sessionEntity);

      this.logger.info("Exam session created successfully", {
        sessionId: session.id,
      });

      return ResponseBuilder.success<ExamSessionResponse>(
        session.toJSON(),
        "Exam session created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create exam session",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamSessionResponse>(
        createInternalError("Failed to create exam session")
      );
    }
  }
}
