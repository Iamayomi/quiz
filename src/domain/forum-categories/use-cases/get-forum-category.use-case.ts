import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCategoryRepository } from "@/infrastructure";
import { GetForumCategoryDto } from "@/presentation/forum/dtos";
import { ForumCategoryResponse } from "../interface";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for get forum category.
 */
@Injectable()
export class GetForumCategoryUseCase {
  private readonly logger = new StructuredLogger(GetForumCategoryUseCase.name);

  constructor(private readonly categoryRepository: ForumCategoryRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: GetForumCategoryDto): Promise<ForumCategoryResponse> {
    try {
      this.logger.info("Fetching forum category", { payload });

      if (!payload.category_id) {
        this.logger.warn("Category ID is missing in the request", { payload });
        return ResponseBuilder.error<ForumCategoryResponse>(
          createBadRequestError("ForumCategory", "category_id")
        );
      }

      const category = await this.categoryRepository.findById(
        payload.category_id
      );

      if (!category) {
        this.logger.warn("Forum category not found", {
          categoryId: payload.category_id,
        });
        return ResponseBuilder.error<ForumCategoryResponse>(
          createNotFoundError("ForumCategory", "category_id")
        );
      }

      this.logger.info("Forum category fetched successfully", {
        categoryId: payload.category_id,
      });

      return ResponseBuilder.success<ForumCategoryResponse>(
        category.toJSON() as ForumCategoryResponse,
        "Forum category fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum category",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumCategoryResponse>(
        createInternalError("Failed to fetch forum category")
      );
    }
  }
}
