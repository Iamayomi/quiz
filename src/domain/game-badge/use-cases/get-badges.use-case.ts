import { Injectable } from "@nestjs/common";
import { BadgeRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { BadgeResponse } from "../interfaces";

@Injectable()
export class GetBadgesUseCase {
  private readonly logger = new StructuredLogger(GetBadgesUseCase.name);

  constructor(private readonly badgeRepository: BadgeRepository) {}

  async execute(): Promise<BadgeResponse[]> {
    try {

      this.logger.info("Executing Get Badges");
      const result = await (async () => {
        return this.badgeRepository.findActive();
      })();

      this.logger.info("Get Badges Use Case executed successfully");

      const badges = result.map(badge => badge.toJSON()) as BadgeResponse[];
      return ResponseBuilder.success<BadgeResponse[]>(
        badges,
        "Badges fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get Badges",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<BadgeResponse[]>(
        createInternalError("Failed to fetch badges")
      );
    }
  }
}
