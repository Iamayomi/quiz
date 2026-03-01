import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumPostRepository } from "@/infrastructure";
import { ForumTopContributor } from "../interface";
import { createInternalError, ResponseBuilder } from "@/common/responses";

/**
 * Use case for admin list all top contributors.
 */
@Injectable()
export class AdminGetForumTopContributorsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetForumTopContributorsUseCase.name
  );

  constructor(private readonly postRepository: ForumPostRepository) {}

  /**
   * Execute the use case.
   */
  async execute(): Promise<ForumTopContributor[]> {
    try {
      this.logger.info("Attempting to fetch forum top contributors");
      const contributors = await this.postRepository.listAllTopContributors();
      return ResponseBuilder.success<ForumTopContributor[]>(
        contributors,
        "Forum top contributors fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum top contributors",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForumTopContributor[]>(
        createInternalError("Failed to fetch forum top contributors")
      );
    }
  }
}
