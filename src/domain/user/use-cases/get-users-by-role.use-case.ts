import { Injectable } from "@nestjs/common";
import { StructuredLogger, Role } from "@/common";
import { UserRepository } from "@/infrastructure";
import { GetUsersByRoleRequest, GetUsersByRoleResponse } from "../interfaces";
import {
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Get Users By Role Use Case
 * Returns paginated users filtered by a specific role.
 */
@Injectable()
export class GetUsersByRoleUseCase {
  private readonly logger = new StructuredLogger(GetUsersByRoleUseCase.name);

  constructor(private readonly userRepository: UserRepository) {}

  async execute(
    payload: GetUsersByRoleRequest
  ): Promise<GetUsersByRoleResponse> {
    try {
      if (!payload?.role) {
        this.logger.warn("Missing role for fetching users by role", {
          role: payload?.role,
        });
        return ResponseBuilder.error<GetUsersByRoleResponse>(
          createRequiredError("role", "query")
        );
      }

      const page = payload.page || 1;
      const limit = payload.limit || 10;

      const filters: Record<string, any> = {
        roles: payload.role as Role,
      };

      if (!payload.include_deleted) {
        filters.deleted_at = null;
      }

      const result = await this.userRepository.findUsersWithPagination({
        page,
        limit,
        filters,
        sort: { created_at: "desc" },
      });

      return ResponseBuilder.success<GetUsersByRoleResponse>(
        {
          users: result.items.map(user => user.toJSON()),
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev,
          request: payload,
        },
        "Users fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch users by role",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetUsersByRoleResponse>(
        createInternalError("Failed to fetch users")
      );
    }
  }
}
