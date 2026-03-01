import { Injectable } from "@nestjs/common";
import { ExamStatus, StructuredLogger } from "@/common";
import { ExamRepository, SubjectRepository } from "@/infrastructure";
import { UpdateExamDto } from "@/presentation/exams";
import { ExamResponse } from "../interfaces";
import {
  createAlreadyExistsError,
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for updating an examination.
 */
@Injectable()
export class UpdateExamsUseCase {
  private readonly logger = new StructuredLogger(UpdateExamsUseCase.name);

  constructor(
    private readonly subjectRepository: SubjectRepository,
    private readonly examRepository: ExamRepository
  ) { }

  /**
   * Update an existing exam
   */
  async execute(payload: UpdateExamDto): Promise<ExamResponse> {
    try {
      this.logger.info("Updating exam", {
        exam_id: payload.exam_id,
        ...payload,
      });

      if (!payload.exam_id) {
        this.logger.warn("Exam ID is required", { payload });
        return ResponseBuilder.error<ExamResponse>(
          createRequiredError("exam_id")
        );
      }

      const existingExam = await this.examRepository.findById(payload.exam_id);
      if (!existingExam) {
        this.logger.info("Exam not found", { id: payload.exam_id });
        return ResponseBuilder.error<ExamResponse>(
          createNotFoundError("Exam", "exam_id")
        );
      }

      // 1. Validate subject if provided
      let subjectId = existingExam.subjectId;
      if (payload.subject) {
        const subject = await this.subjectRepository.findByName(
          payload.subject.trim()
        );
        if (!subject) {
          this.logger.warn("Subject not found", { subject: payload.subject });
          return ResponseBuilder.error<ExamResponse>(
            createNotFoundError("Subject", "subject")
          );
        }
        subjectId = subject.id!;
      }

      // 2. Validate title uniqueness if changed
      if (payload.title && payload.title !== existingExam.title) {
        const exists = await this.examRepository.findByTitle(payload.title);
        if (exists) {
          this.logger.warn("Exam already exists", { title: payload.title });
          return ResponseBuilder.error<ExamResponse>(
            createAlreadyExistsError("Exam", "title")
          );
        }
      }

      // 3. Validate numbers
      if (
        payload.total_questions !== undefined &&
        payload.total_questions <= 0
      ) {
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

      if (
        payload.duration_minutes !== undefined &&
        payload.duration_minutes <= 0
      ) {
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

      // 4. Status reasoning
      const status = payload.status ?? existingExam.status;

      let releaseDate = existingExam.releaseDate;
      if (payload.release_date !== undefined) {
        releaseDate = payload.release_date
          ? new Date(payload.release_date)
          : null;
      }

      if (status === ExamStatus.SCHEDULED) {
        if (!releaseDate) {
          this.logger.warn("Scheduled exam missing release date");
          return ResponseBuilder.error<ExamResponse>(
            createBadRequestError(
              "Scheduled exams must have a release date",
              "release_date"
            )
          );
        }

        // Validate future date only if it's being set or status is changing to SCHEDULED
        if (
          payload.release_date ||
          (payload.status === ExamStatus.SCHEDULED &&
            existingExam.status !== ExamStatus.SCHEDULED)
        ) {
          if (releaseDate <= new Date()) {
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
        }
      }

      // 5. Update exam
      const updatedExam = await this.examRepository.updateExam(
        payload.exam_id,
        {
          title: payload.title,
          description: payload.description,
          exam_type: payload.exam_type,
          subject_id: subjectId,
          total_questions: payload.total_questions,
          duration_minutes: payload.duration_minutes,
          release_date: releaseDate as any,
          status,
        }
      );

      if (!updatedExam) {
        this.logger.warn("Failed to update exam", { exam_id: payload.exam_id });
        return ResponseBuilder.error<ExamResponse>(
          createNotFoundError("Exam", "exam_id")
        );
      }

      this.logger.info("Exam updated successfully", { examId: updatedExam.id });

      return ResponseBuilder.success<ExamResponse>(
        updatedExam.toJSON(),
        "Exam updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update exam",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ExamResponse>(
        createInternalError("Failed to update exam")
      );
    }
  }
}
