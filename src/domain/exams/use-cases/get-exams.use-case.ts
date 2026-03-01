import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamRepository } from "@/infrastructure";
import { AdminGetExamsDto } from "@/presentation/exams/dtos";
import { AdminGetExamsResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Admin fetch examination Use case.
 */
@Injectable()
export class AdminGetExamsUseCase {
  private readonly logger = new StructuredLogger(AdminGetExamsUseCase.name);

  constructor(private readonly examRepository: ExamRepository) {}

  async execute(request: AdminGetExamsDto): Promise<AdminGetExamsResponse> {
    try {
      this.logger.info("Processing admin get exams request", {
        page: request.page,
        limit: request.limit,
        search: request.search,
        // filters: request.filters,
        // date_range: request.date_range,
        include_deleted: request.include_hidden,
      });

      const filters: Record<string, any> = {};

      // Exam type filter
      const examType = request.exam_type;
      if (examType) {
        filters.exam_type = examType;
      }

      // Subject filter
      const subject = request.subject;
      if (subject) {
        filters.subjectName = subject;
      }

      // Status filter
      const status = request.status;
      if (status) {
        filters.status = status;
      }

      // Build search query
      const searchQuery = request.search
        ? {
            or: [
              { title: request.search },
              { description: request.search },
              { subjectName: request.search },
            ],
          }
        : undefined;

      // Soft-delete
      if (!request.include_hidden) filters.deleted_at = null;

      // Date range
      const dateFilter: Record<string, any> = {};
      const from = request.from;
      const to = request.to;

      if (from) dateFilter.$gte = new Date(from);
      if (to) dateFilter.$lte = new Date(to);
      if (Object.keys(dateFilter).length > 0) filters.created_at = dateFilter;
      // Sort
      const sort: Record<string, "asc" | "desc"> = {};
      if (request.sort_by) {
        sort[request.sort_by] =
          (request.sort_order as "asc" | "desc") || "desc";
      } else {
        sort.created_at = "desc";
      }

      // Query via repository
      const result = await this.examRepository.findExamsWithPagination({
        page: request.page || 1,
        limit: request.limit || 10,
        filters,
        search: searchQuery,
        sort,
      });

      this.logger.info("Admin get exams completed successfully", {
        totalExams: result.total,
        returnedExams: result.items.length,
        page: result.page,
        totalPages: result.totalPages,
      });

      return ResponseBuilder.success<AdminGetExamsResponse>(
        {
          exams: result.items,
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev,
          request,
        },
        "Exams retrieved successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing admin get exams request",
        error instanceof Error ? error : new Error(String(error))
      );

      return ResponseBuilder.error<AdminGetExamsResponse>(
        createInternalError("INTERNAL_ERROR")
      );
    }
  }
}
