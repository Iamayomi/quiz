import { Injectable } from "@nestjs/common";
import { ActivityEventRepository } from "@/infrastructure";
import { GetActivityEventsDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { ActivityEventResponse, GamePaginatedResponse } from "../interfaces";

@Injectable()
export class GetActivityEventsUseCase {
  private readonly logger = new StructuredLogger(GetActivityEventsUseCase.name);

  constructor(
    private readonly activityEventRepository: ActivityEventRepository
  ) {}

  async execute(
    payload: GetActivityEventsDto & { user_id: string }
  ): Promise<GamePaginatedResponse<ActivityEventResponse>> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Get Activity Events for user", { userId });
      const result = await (async () => {
        return this.activityEventRepository.paginateByUserId(
          userId,
          payload.page,
          payload.limit
        );
      })();
      this.logger.info("Get Activity Events executed successfully");
      const items = result.items.map(event =>
        event.toJSON()
      ) as ActivityEventResponse[];
      return ResponseBuilder.success<
        GamePaginatedResponse<ActivityEventResponse>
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
        "Activity events fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get Activity Events",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<
        GamePaginatedResponse<ActivityEventResponse>
      >(createInternalError("Failed to fetch activity events"));
    }
  }
}
