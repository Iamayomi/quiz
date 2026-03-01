import { Injectable } from "@nestjs/common";
import { SubjectRepository } from "@/infrastructure";
import { GetSubjectsDto } from "@/presentation/subject/dto";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { GetSubjectsResponse } from "../interfaces";

/**
 * Use case for fetching all subjects.
 */
@Injectable()
export class GetAllSubjectsUseCase {
  private readonly logger = new StructuredLogger(GetAllSubjectsUseCase.name);

  constructor(private readonly subjectRepository: SubjectRepository) {}

  async execute(query: GetSubjectsDto): Promise<GetSubjectsResponse> {
    try {
      this.logger.info("Fetching all subjects", query);
      const { page, limit, search } = query;

      const result = await this.subjectRepository.paginateBySearch({
        page,
        limit,
        search,
      });

      this.logger.info("Subjects fetched successfully", {
        total: result.total,
      });

      return ResponseBuilder.success<GetSubjectsResponse>(
        {
          subjects: result.items.map(item => item.toJSON()),
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev,
          request: query,
        } as any,
        "Subjects fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch subjects",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetSubjectsResponse>(
        createInternalError("Failed to fetch subjects")
      );
    }
  }
}
