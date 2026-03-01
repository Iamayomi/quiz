import { Injectable } from "@nestjs/common";
import { BadgeRepository } from "@/infrastructure";
import { AdminGetBadgeDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { BadgeResponse } from "../interfaces";

@Injectable()
export class AdminGetBadgeUseCase {
  private readonly logger = new StructuredLogger(AdminGetBadgeUseCase.name);

  constructor(private readonly badgeRepository: BadgeRepository) { }

  async execute(payload: AdminGetBadgeDto): Promise<BadgeResponse> {
    try {
      this.logger.info("Executing Admin Get Badge", {
        badge_id: payload.badge_id,
      });
      const result = await (async () => {
        const badge = await this.badgeRepository.findById(payload.badge_id);
        return badge ?? null;
      })();

      if (!result) {
        this.logger.warn("Badge not found", {
          badge_id: payload.badge_id,
        });
        return ResponseBuilder.error<BadgeResponse>(
          createNotFoundError("Badge", "badge_id")
        );
      }

      this.logger.info("Admin Get Badge executed successfully", {
        badge_id: payload.badge_id,
      });
      return ResponseBuilder.success<BadgeResponse>(
        result.toJSON() as BadgeResponse,
        "Badge fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Get Badge",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<BadgeResponse>(
        createInternalError("Failed to fetch badge")
      );
    }
  }
}
