import { Injectable } from "@nestjs/common";
import { SubjectRepository } from "@/infrastructure";
import { GetSubjectDto } from "@/presentation/subject/dto";
import { StructuredLogger } from "@/common";
import { GetSubjectResponse } from "../interfaces/subject.interface";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for fetching a single subject.
 */
@Injectable()
export class GetSubjectUseCase {
  private readonly logger = new StructuredLogger(GetSubjectUseCase.name);

  constructor(private readonly subjectRepository: SubjectRepository) { }

  async execute(payload: GetSubjectDto): Promise<GetSubjectResponse> {
    try {
      this.logger.info("Fetching subject", payload);

      if (!payload.subject_id) {
        this.logger.warn("Missing subject_id for fetching subject", {
          subject_id: payload.subject_id,
        });
        return ResponseBuilder.error<GetSubjectResponse>(
          createRequiredError("subject_id")
        );
      }

      const subject = await this.subjectRepository.findById(payload.subject_id);

      if (!subject) {
        this.logger.info("Subject not found", { id: payload.subject_id });
        return ResponseBuilder.error<GetSubjectResponse>(
          createNotFoundError("Subject", "subject_id")
        );
      }

      this.logger.info("Subject fetched successfully", subject);
      return ResponseBuilder.success<GetSubjectResponse>(
        { subject: subject.toJSON() },
        "Subject fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch subject",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetSubjectResponse>(
        createInternalError("Failed to fetch subject")
      );
    }
  }
}
