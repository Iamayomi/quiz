import { Injectable } from "@nestjs/common";
import { QuestionRepository, QuestionOptionRepository } from "@/infrastructure";
import { GetQuestionsDto } from "@/presentation/questions/dtos";
import { StructuredLogger } from "@/common";
import {
  QuestionOptionResponse,
  QuestionWithOptionsResponse,
  QuestionsListResponse,
} from "../interfaces";
import {
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * GetQuestionsUseCase
 * @description Use case for retrieving a list of questions with filters and pagination.
 */
@Injectable()
export class GetQuestionsUseCase {
  private readonly logger = new StructuredLogger(GetQuestionsUseCase.name);

  constructor(
    private readonly questionRepository: QuestionRepository,
    private readonly questionOptionRepository: QuestionOptionRepository
  ) {}

  /**
   * Execute the use case
   * @param filters - Filters and pagination options
   * @returns Paginated list of questions
   */
  async execute(request: GetQuestionsDto): Promise<QuestionsListResponse> {
    try {
      this.logger.info("Processing get questions request", {
        page: request.page,
        limit: request.limit,
        search: request.search,
        exam_id: request.exam_id,
        subject_id: request.subject_id,
        type: request.type,
      });

      const filters: Record<string, any> = {};

      if (request.exam_id) {
        filters.exam_id = request.exam_id;
      }
      if (request.subject_id) {
        filters.subject_id = request.subject_id;
      }
      if (request.type) {
        filters.question_type = request.type;
      }

      // Build search query
      const searchQuery = request.search
        ? {
            or: [
              { content: request.search },
              { examTitle: request.search },
              { subjectName: request.search },
            ],
          }
        : undefined;

      // Sort
      const sort: Record<string, "asc" | "desc"> = {};
      if (request.sort_by) {
        sort[request.sort_by] =
          (request.sort_order as "asc" | "desc") || "desc";
      } else {
        sort.created_at = "desc";
      }

      // Query via repository
      const result = await this.questionRepository.findQuestionsWithPagination({
        page: request.page || 1,
        limit: request.limit || 10,
        filters,
        search: searchQuery,
        sort,
      });

      this.logger.info("Get questions completed successfully", {
        totalQuestions: result.total,
        returnedQuestions: result.items.length,
        page: result.page,
        totalPages: result.totalPages,
      });

      const questionIds = result.items.map((item: any) => item.id);
      const options =
        await this.questionOptionRepository.findByQuestionIds(questionIds);

      const optionsByQuestionId = new Map<string, any[]>();
      for (const option of options) {
        const list = optionsByQuestionId.get(option.questionId) || [];
        list.push(option.toJSON() as QuestionOptionResponse);
        optionsByQuestionId.set(option.questionId, list);
      }

      const itemsWithOptions = result.items.map((item: any) => ({
        ...(item as QuestionWithOptionsResponse),
        options: optionsByQuestionId.get(item.id) || [],
      }));

      return ResponseBuilder.success<QuestionsListResponse>(
        {
          questions: itemsWithOptions,
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev,
          request,
        },
        "Questions fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing get questions request",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<QuestionsListResponse>(
        createInternalError("Failed to fetch questions")
      );
    }
  }
}
