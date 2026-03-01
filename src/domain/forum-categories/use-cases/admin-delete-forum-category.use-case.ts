import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCategoryRepository } from "@/infrastructure";
import { AdminDeleteForumCategoryDto } from "@/presentation/forum/dtos";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { DeleteForumCategory } from "../interface";

/**
 * Use case for admin to delete a forum category. This is a hard delete, meaning the category will be permanently removed from the database.
 * It first checks if the category exists before attempting to delete it.
 */
@Injectable()
export class AdminDeleteForumCategoryUseCase {
  private readonly logger = new StructuredLogger(
    AdminDeleteForumCategoryUseCase.name
  );

  constructor(private readonly categoryRepository: ForumCategoryRepository) {}

  /**
   * Execute the use case.
   */
  async execute(
    payload: AdminDeleteForumCategoryDto
  ): Promise<DeleteForumCategory> {
    try {
      this.logger.info("Attempting to delete forum category", {
        categoryId: payload.category_id,
      });

      if (!payload.category_id) {
        this.logger.warn("Category ID is missing in the request");
        return ResponseBuilder.error<DeleteForumCategory>(
          createNotFoundError("ForumCategory", "category_id")
        );
      }
      const categoryEntity = await this.categoryRepository.findById(
        payload.category_id
      );

      if (!categoryEntity) {
        this.logger.warn("Forum category not found", {
          categoryId: payload.category_id,
        });
        return ResponseBuilder.error<DeleteForumCategory>(
          createBadRequestError("ForumCategory", "id")
        );
      }

      await this.categoryRepository.hardDelete(payload.category_id);

      this.logger.info("Successfully deleted forum category", {
        categoryId: payload.category_id,
      });
      return ResponseBuilder.success(
        { category_id: categoryEntity.id },
        "Forum category deleted successfully",
        200
      ) as DeleteForumCategory;
    } catch (error) {
      this.logger.error(
        "Failed to delete forum category",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DeleteForumCategory>(
        createInternalError("Failed to delete category")
      );
    }
  }
}
