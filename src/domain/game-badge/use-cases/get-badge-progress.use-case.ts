import { Injectable } from "@nestjs/common";
import { BadgeProgressRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { BadgeProgressResponse } from "../interfaces";

@Injectable()
export class GetBadgeProgressUseCase {
  private readonly logger = new StructuredLogger(GetBadgeProgressUseCase.name);

  constructor(
    private readonly badgeProgressRepository: BadgeProgressRepository
  ) {}

  async execute(payload: {
    user_id: string;
  }): Promise<BadgeProgressResponse[]> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Get Badge Progress", { userId });
      const result = await (async () => {
        return this.badgeProgressRepository.findByUserId(userId);
      })();
      this.logger.info("Get Badge Progress executed successfully");
      const progress = result.map(item =>
        item.toJSON()
      ) as BadgeProgressResponse[];
      return ResponseBuilder.success<BadgeProgressResponse[]>(
        progress,
        "Badge progress fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get Badge Progress",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<BadgeProgressResponse[]>(
        createInternalError("Failed to fetch badge progress")
      );
    }
  }
}
