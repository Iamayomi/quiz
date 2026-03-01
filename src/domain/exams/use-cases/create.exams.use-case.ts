import { Injectable } from "@nestjs/common";
import {
  ExamAudience,
  ExamBoard,
  ExamDifficulty,
  ExamPassPercentage,
  ExamStatus,
  StructuredLogger,
} from "@/common";
import { ExamRepository, SubjectRepository } from "@/infrastructure";
import { CreateExamDto } from "@/presentation/exams";
import { Examinations } from "../entities";
import { ExamResponse } from "../interfaces";
import {
  createAlreadyExistsError,
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for creating an examination.
 */
@Injectable()
export class CreateExamsUseCase {
  private readonly logger = new StructuredLogger(CreateExamsUseCase.name);

  constructor(
    private readonly subjectRepository: SubjectRepository,
    private readonly examRepository: ExamRepository
  ) {}

  /**
   * Create a new exam
   */
  async execute(payload: CreateExamDto): Promise<ExamResponse> {
    try {
      this.logger.info("Creating exam", payload);

      // 1.
      const subject = await this.subjectRepository.findByName(
        payload.subject.trim()
      );

      if (!subject) {
        this.logger.warn("Subject not found", { subject: payload.subject });
        return ResponseBuilder.error<ExamResponse>(
          createNotFoundError("Subject", "subject")
        );
      }

      // 1. Business rule: exam title must be unique
      const exists = await this.examRepository.findByTitle(payload.title);

      if (exists) {
        this.logger.warn("Exam already exists", { title: payload.title });
        return ResponseBuilder.error<ExamResponse>(
          createAlreadyExistsError("Exam", "title")
        );
      }
      // 2. Validate numbers
      if (payload.total_questions <= 0) {
        this.logger.warn("Invalid total questions", {
          total_questions: payload.total_questions,
        });
        return ResponseBuilder.error<ExamResponse>(
          createBadRequestError(
            "Total questions must be greater than zero",
            "total_questions"
          )
        );
      }

      if (payload.duration_minutes <= 0) {
        this.logger.warn("Invalid duration", {
          duration_minutes: payload.duration_minutes,
        });
        return ResponseBuilder.error<ExamResponse>(
          createBadRequestError(
            "Duration must be greater than zero minutes",
            "duration_minutes"
          )
        );
      }

      // 2. Status reasoning
      const status = payload.status ?? ExamStatus.DRAFT;

      if (
        status === ExamStatus.ONGOING ||
        status === ExamStatus.COMPLETED ||
        status === ExamStatus.ARCHIVED
      ) {
        this.logger.warn("Invalid exam status", { status });
        return ResponseBuilder.error<ExamResponse>(
          createBadRequestError(
            `Exam cannot be created with status \"${status}\"`,
            "status"
          )
        );
      }

      if (status === ExamStatus.SCHEDULED && !payload.release_date) {
        this.logger.warn("Scheduled exam missing release date");
        return ResponseBuilder.error<ExamResponse>(
          createBadRequestError(
            "Scheduled exams must have a release date",
            "release_date"
          )
        );
      }
      const releaseDate = payload.release_date
        ? new Date(payload.release_date)
        : undefined;

      if (releaseDate && releaseDate <= new Date()) {
        this.logger.warn("Invalid release date", {
          release_date: payload.release_date,
        });
        return ResponseBuilder.error<ExamResponse>(
          createBadRequestError(
            "Release date must be in the future",
            "release_date"
          )
        );
      }
      // 2. Create exam
      const examEntity = Examinations.create({
        title: payload.title,
        description: payload.description ?? null,
        exam_type: payload.exam_type,
        subject_id: subject.id!,
        total_questions: payload.total_questions,
        duration_minutes: payload.duration_minutes,
        release_date: releaseDate,
        exam_tags: [],
        total_mark: 0,
        exam_board: ExamBoard.BOTH,
        exam_difficulty: ExamDifficulty.EASY,
        pass_percentage: ExamPassPercentage.ZERO,
        exam_audience: ExamAudience.STUDENTS,
        status,
      });

      const exam = await this.examRepository.createEntity(examEntity);

      this.logger.info("Exam created successfully", { examId: exam.id });

      return ResponseBuilder.success<ExamResponse>(
        exam.toJSON(),
        "Exam created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create exam",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamResponse>(
        createInternalError("Failed to create exam")
      );
    }
  }
}
