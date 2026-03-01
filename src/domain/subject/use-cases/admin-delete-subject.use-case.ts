import { Injectable } from "@nestjs/common";
import { SubjectRepository } from "@/infrastructure";
import { AdminDeleteSubjectDto } from "@/presentation/subject/dto";
import { StructuredLogger } from "@/common";
import { AdminDeleteSubjectResponse } from "../interfaces/subject.interface";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Admin Use case for deleting a subject.
 */
@Injectable()
export class AdminDeleteSubjectUseCase {
  private readonly logger = new StructuredLogger(
    AdminDeleteSubjectUseCase.name
  );

  constructor(private readonly subjectRepository: SubjectRepository) { }

  async execute(
    payload: AdminDeleteSubjectDto
  ): Promise<AdminDeleteSubjectResponse> {
    try {
      this.logger.info("Deleting subject", payload);
      const { subject_id } = payload;

      if (!subject_id) {
        this.logger.warn("Missing subject_id for subject deletion", {
          subject_id,
        });
        return ResponseBuilder.error<AdminDeleteSubjectResponse>(
          createRequiredError("subject_id")
        );
      }

      const subject = await this.subjectRepository.findById(subject_id);
      if (!subject) {
        this.logger.info("Subject not found", { subject_id });
        return ResponseBuilder.error<AdminDeleteSubjectResponse>(
          createNotFoundError("Subject", "subject_id")
        );
      }

      await this.subjectRepository.hardDelete(subject_id);

      this.logger.info("Subject deleted successfully", { subject_id });

      return ResponseBuilder.success<AdminDeleteSubjectResponse>(
        { success: true },
        "Subject deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete subject",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminDeleteSubjectResponse>(
        createInternalError("Failed to delete subject")
      );
    }
  }
}
