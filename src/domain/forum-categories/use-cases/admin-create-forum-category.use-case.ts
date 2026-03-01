import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCategoryRepository } from "@/infrastructure";
import { AdminCreateForumCategoryDto } from "@/presentation/forum/dtos";
import { ForumCategory } from "../interface";
import { ForumCategory as ForumCategoryEntity } from "../entities";
import {
  createBadRequestError,
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for admin create forum category.
 */
@Injectable()
export class AdminCreateForumCategoryUseCase {
  private readonly logger = new StructuredLogger(
    AdminCreateForumCategoryUseCase.name
  );

  constructor(private readonly categoryRepository: ForumCategoryRepository) {}
  /**
   * Execute the use case.
   */
  async execute(payload: AdminCreateForumCategoryDto): Promise<ForumCategory> {
    try {
      const name = payload.name?.trim();

      if (!name) {
        this.logger.warn("Category name is required", { payload });
        return ResponseBuilder.error<ForumCategory>(
          createBadRequestError("ForumCategory", "name")
        );
      }

      const slug = (payload.slug?.trim() || this.slugify(name)).toLowerCase();
      if (!slug) {
        this.logger.warn("Category slug is required", { payload });
        return ResponseBuilder.error<ForumCategory>(
          createBadRequestError("ForumCategory", "slug")
        );
      }

      const existingSlug = await this.categoryRepository.findBySlug(slug);
      if (existingSlug) {
        this.logger.warn("Slug already exists", { slug });
        return ResponseBuilder.error<ForumCategory>(
          createBadRequestError("ForumCategory", "slug already exists")
        );
      }

      const existingName = await this.categoryRepository.findByName(name);

      if (existingName) {
        this.logger.warn("Category name already exists", { name });
        return ResponseBuilder.error<ForumCategory>(
          createBadRequestError(
            "ForumCategory",
            `name "${name}" already exists`
          )
        );
      }

      const categoryEntity = ForumCategoryEntity.create({
        name,
        description: payload.description?.trim(),
        slug,
      });

      const category =
        await this.categoryRepository.createEntity(categoryEntity);

      this.logger.info("Forum category created", { id: category.id });

      return ResponseBuilder.success(
        category.toJSON(),
        "Forum category created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create forum category",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumCategory>(
        createInternalError(
          "ForumCategory",
          "An error occurred while creating the category"
        )
      );
    }
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
}
