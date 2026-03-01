import {
  createInternalError,
  ResponseBuilder,
  StructuredLogger,
} from "@/common";
import { UserRepository } from "@/infrastructure";
import { AdminGetUsersDto } from "@/presentation/admin/dto";
import { Injectable } from "@nestjs/common";
import { AdminGetUsersResponse } from "../interfaces";

/**
 * Admin Get Users Use Case
 * Handles retrieving paginated list of users with filtering for admin purposes (Postgres / Drizzle)
 */
@Injectable()
export class AdminGetUsersUseCase {
  private readonly logger = new StructuredLogger(AdminGetUsersUseCase.name);

  constructor(private readonly userRepository: UserRepository) {}

  async execute(request: AdminGetUsersDto): Promise<AdminGetUsersResponse> {
    try {
      this.logger.info("Processing admin get users request", {
        page: request.page,
        limit: request.limit,
        search: request.search,
        filters: request.filters,
        date_range: request.date_range,
        include_deleted: request.include_deleted,
      });

      const filters: Record<string, any> = {};

      // Role filter
      if (request.filters?.role) filters.roles = request.filters.role;

      // Email verified
      if (request.filters?.is_email_verified !== undefined)
        filters.is_email_verified = request.filters.is_email_verified;

      // Status filter
      if (request.filters?.status) filters.status = request.filters.status;

      // Subscription filter
      if (request.filters?.is_subscribed !== undefined) {
        filters.is_subscribed = request.filters.is_subscribed;
      }

      // Build search query
      const searchQuery = request.search
        ? {
            or: [
              { email: { like: `%${request.search}%` } },
              { full_name: { like: `%${request.search}%` } },
              { username: { like: `%${request.search}%` } },
              { phone: { like: `%${request.search}%` } },
            ],
          }
        : undefined;

      // Date range
      const dateFilter: Record<string, any> = {};
      if (request.date_range?.from)
        dateFilter.$gte = new Date(request.date_range.from);
      if (request.date_range?.to)
        dateFilter.$lte = new Date(request.date_range.to);
      if (Object.keys(dateFilter).length > 0) filters.created_at = dateFilter;

      // Soft-delete
      if (!request.include_deleted) filters.deleted_at = null;

      // Sort
      const sort: Record<string, "asc" | "desc"> = {};
      if (request.sort_by) {
        sort[request.sort_by] =
          (request.sort_order as "asc" | "desc") || "desc";
      } else {
        sort.created_at = "desc";
      }

      // Query via repository
      const result = await this.userRepository.findUsersWithPagination({
        page: request.page || 1,
        limit: request.limit || 10,
        filters,
        search: searchQuery,
        sort,
      });

      this.logger.info("Admin get users completed successfully", {
        totalUsers: result.total,
        returnedUsers: result.items.length,
        page: result.page,
        totalPages: result.totalPages,
      });

      return ResponseBuilder.success<AdminGetUsersResponse>(
        {
          users: result.items,
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev
        },
        "Users fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing admin get users request",
        error instanceof Error ? error : new Error(String(error))
      );

      return ResponseBuilder.error<AdminGetUsersResponse>(
        createInternalError("Failed to fetch users")
      );
    }
  }
}
