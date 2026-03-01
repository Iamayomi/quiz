import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCategoryRepository } from "@/infrastructure";
import { AdminUpdateForumCategoryDto } from "@/presentation/forum/dtos";
import { ForumCategory } from "../interface";
import {
  createBadRequestError,
  createConflictError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for admin to update a forum category. This allows updating the category's name, slug, and description.
 * It performs validation to ensure the name and slug are not empty and do not conflict with existing categories.
 * If no fields are provided for update, it simply returns the existing category.
 */
@Injectable()
export class AdminUpdateForumCategoryUseCase {
  private readonly logger = new StructuredLogger(
    AdminUpdateForumCategoryUseCase.name
  );

  constructor(private readonly categoryRepository: ForumCategoryRepository) {}

  /**
   * Execute the use case.
   */
  async execute(payload: AdminUpdateForumCategoryDto): Promise<ForumCategory> {
    try {
      this.logger.info("Attempting to update forum category", {
        categoryId: payload.category_id,
      });

      if (!payload.category_id) {
        return ResponseBuilder.error<ForumCategory>(
          createBadRequestError("ForumCategory", "category_id")
        );
      }

      const category = await this.categoryRepository.findById(
        payload.category_id
      );

      if (!category) {
        return ResponseBuilder.error<ForumCategory>(
          createNotFoundError("ForumCategory", "id")
        );
      }

      const updates: Record<string, any> = {};

      if (payload.name) {
        const name = payload.name.trim();

        if (!name) {
          return ResponseBuilder.error<ForumCategory>(
            createBadRequestError("ForumCategory", "name")
          );
        }

        if (name !== category.name) {
          const existingName = await this.categoryRepository.findByName(name);

          if (existingName) {
            return ResponseBuilder.error<ForumCategory>(
              createConflictError(
                "ForumCategory",
                `name "${name}" already exists`
              )
            );
          }
        }
        updates.name = name;
      }

      if (payload.slug) {
        const slug = payload.slug.trim().toLowerCase();
        if (!slug) {
          return ResponseBuilder.error<ForumCategory>(
            createBadRequestError("ForumCategory", "slug")
          );
        }
        if (slug !== category.slug) {
          const existingSlug = await this.categoryRepository.findBySlug(slug);
          if (existingSlug) {
            return ResponseBuilder.error<ForumCategory>(
              createConflictError(
                "ForumCategory",
                `slug "${slug}" already exists`
              )
            );
          }
        }
        updates.slug = slug;
      }

      if (payload.description) {
        updates.description = payload.description?.trim();
      }

      if (Object.keys(updates).length === 0) {
        return ResponseBuilder.success(
          category,
          "No updates provided, returning existing category",
          200
        ) as any;
      }

      const updated = await this.categoryRepository.updateById(
        payload.category_id,
        updates
      );

      this.logger.info("Successfully updated forum category", {
        categoryId: payload.category_id,
        updates,
      });

      // return updated ?? category;
      return ResponseBuilder.success(
        updated || category,
        "Forum category updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update forum category",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumCategory>(
        createInternalError(
          "ForumCategory",
          "An error occurred while updating the category"
        )
      );
    }
  }
}
