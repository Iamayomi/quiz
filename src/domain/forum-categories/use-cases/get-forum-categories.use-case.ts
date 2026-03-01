import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCategoryRepository } from "@/infrastructure";
import { GetForumCategoriesDto } from "@/presentation/forum/dtos";
import { ForumPaginatedResponse, ForumCategoryResponse } from "../interface";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Use case for get forum categories.
 */
@Injectable()
export class GetForumCategoriesUseCase {
  private readonly logger = new StructuredLogger(
    GetForumCategoriesUseCase.name
  );

  constructor(private readonly categoryRepository: ForumCategoryRepository) {}

  /**
   * Execute the use case.
   */
  async execute(
    query: GetForumCategoriesDto
  ): Promise<ForumPaginatedResponse<ForumCategoryResponse>> {
    try {
      this.logger.info("Fetching forum categories", { query });
      const { page, limit, search } = query;

      const pageNumber = page > 0 ? page : 1;
      const pageSize = limit > 0 ? limit : 10;

      const result = await this.categoryRepository.paginateSearch(
        search,
        pageNumber,
        pageSize
      );

      this.logger.info("Forum categories fetched successfully", {
        total: result.total,
        page: result.page,
        limit: result.limit,
      });

      const items = result.items.map(item =>
        item.toJSON()
      ) as ForumCategoryResponse[];

      return ResponseBuilder.success<
        ForumPaginatedResponse<ForumCategoryResponse>
      >(
        {
          items,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasNext: result.hasNext,
          hasPrev: result.hasPrev,
        },
        "Forum categories fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum categories",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<
        ForumPaginatedResponse<ForumCategoryResponse>
      >(createInternalError("Failed to fetch forum categories"));
    }
  }
}
