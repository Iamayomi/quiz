import { Injectable } from "@nestjs/common";
import { SubjectRepository } from "@/infrastructure";
import { AdminCreateSubjectDto } from "@/presentation/subject/dto";
import { StructuredLogger } from "@/common";
import { Subject } from "../entities";
import {
  createAlreadyExistsError,
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";
import { AdminUpdateSubjectResponse } from "../interfaces";

/**
 * Use case for creating a subject.
 *
 * @param subjectRepository - The subject repository.
 */
@Injectable()
export class AdminCreateSubjectUseCase {
  private readonly logger = new StructuredLogger(
    AdminCreateSubjectUseCase.name
  );
  constructor(private readonly subjectRepository: SubjectRepository) { }

  /**
   * Creates a subject.
   *
   * @param dto - The subject data transfer object.
   * @returns The created subject.
   */
  async execute(
    payload: AdminCreateSubjectDto
  ): Promise<AdminUpdateSubjectResponse> {
    try {
      this.logger.info("Creating subject", payload);

      if (!payload.subject_name) {
        this.logger.warn("Missing subject_name for subject creation", {
          subject_name: payload.subject_name,
        });
        return ResponseBuilder.error<AdminUpdateSubjectResponse>(
          createRequiredError("subject_name")
        );
      }

      const exists = await this.subjectRepository.findByName(
        payload.subject_name
      );

      if (exists) {
        this.logger.info("Subject already exists");
        return ResponseBuilder.error<AdminUpdateSubjectResponse>(
          createAlreadyExistsError("Subject", "subject_name")
        );
      }
      const subjectEntity = Subject.create({
        subject_name: payload.subject_name,
      });
      const subject = await this.subjectRepository.createEntity(subjectEntity);
      this.logger.info("Subject created successfully", subject);
      return ResponseBuilder.success<AdminUpdateSubjectResponse>(
        { subject: subject.toJSON() },
        "Subject created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create subject",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminUpdateSubjectResponse>(
        createInternalError("Failed to create subject")
      );
    }
  }
}
