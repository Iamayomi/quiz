import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ForumCommentRepository } from "@/infrastructure";
import { GetForumCommentsDto } from "@/presentation/forum/dtos";
import { ForumPaginatedResponse, ForumCommentResponse } from "../interfaces";
import {
  createInternalError,
  createInvalidError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Use case for fetching forum comments. Retrieves paginated comments for a specific forum post.
 * Comments are returned in ascending order by creation time.
 */
@Injectable()
export class GetForumCommentsUseCase {
  private readonly logger = new StructuredLogger(GetForumCommentsUseCase.name);

  constructor(private readonly commentRepository: ForumCommentRepository) {}

  /**
   * Execute the use case.
   */
  async execute(
    query: GetForumCommentsDto
  ): Promise<ForumPaginatedResponse<ForumCommentResponse>> {
    try {
      this.logger.info("Fetching forum comments", { postId: query.post_id });

      if (!query.post_id) {
        this.logger.warn("Post ID is missing in the request", { query });
        return ResponseBuilder.error<
          ForumPaginatedResponse<ForumCommentResponse>
        >(createInvalidError("ForumComment", "post_id"));
      }

      const page = query.page > 0 ? query.page : 1;
      const limit = query.limit > 0 ? query.limit : 10;

      const result = await this.commentRepository.paginateByPostId(
        query.post_id,
        page,
        limit
      );

      const comments = result.items.map(item =>
        item.toJSON()
      ) as ForumCommentResponse[];

      this.logger.info("Forum comments fetched successfully", {
        total: result.total,
        page: result.page,
        limit: result.limit,
      });

      return ResponseBuilder.success<
        ForumPaginatedResponse<ForumCommentResponse>
      >(
        {
          items: comments,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasNext: result.hasNext,
          hasPrev: result.hasPrev,
        },
        "Comments retrieved successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch forum comments",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<
        ForumPaginatedResponse<ForumCommentResponse>
      >(createInternalError("An error occurred while fetching comments"));
    }
  }
}
