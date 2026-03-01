import { Injectable } from "@nestjs/common";
import { SubjectRepository } from "@/infrastructure";
import { AdminUpdateSubjectDto } from "@/presentation/subject/dto";
import { StructuredLogger } from "@/common";
import {
  createAlreadyExistsError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";
import { AdminUpdateSubjectResponse } from "../interfaces";

@Injectable()
export class AdminUpdateSubjectUseCase {
  private readonly logger = new StructuredLogger(
    AdminUpdateSubjectUseCase.name
  );

  constructor(private readonly subjectRepository: SubjectRepository) {}

  async execute(
    dto: AdminUpdateSubjectDto
  ): Promise<AdminUpdateSubjectResponse> {
    try {
      this.logger.info("Updating subject", dto);
      const { subject_id, subject_name } = dto;

      if (!subject_id) {
        this.logger.warn("Missing subject_id for subject update", {
          subject_id,
        });
        return ResponseBuilder.error<AdminUpdateSubjectResponse>(
          createRequiredError("subject_id")
        );
      }

      const subject = await this.subjectRepository.findById(subject_id);
      if (!subject) {
        this.logger.info("Subject not found", { subject_id });
        return ResponseBuilder.error<AdminUpdateSubjectResponse>(
          createNotFoundError("Subject", "subject_id")
        );
      }

      if (subject_name && subject_name !== subject.subjectName) {
        const exists = await this.subjectRepository.findByName(subject_name);
        if (exists) {
          this.logger.info("Subject name already exists", { subject_name });
          return ResponseBuilder.error<AdminUpdateSubjectResponse>(
            createAlreadyExistsError("Subject", "subject_name")
          );
        }
      }

      const updatedSubject = await this.subjectRepository.update(subject_id, {
        subject_name: subject_name,
      });

      this.logger.info("Subject updated successfully", updatedSubject);
      return ResponseBuilder.success<AdminUpdateSubjectResponse>(
        { subject: updatedSubject?.toJSON() as any },
        "Subject updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update subject",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminUpdateSubjectResponse>(
        createInternalError("Failed to update subject")
      );
    }
  }
}
