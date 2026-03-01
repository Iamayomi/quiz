import { Injectable } from "@nestjs/common";
import { BadgeRepository } from "@/infrastructure";
import { AdminUpdateBadgeDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { BadgeResponse } from "../interfaces";

@Injectable()
export class AdminUpdateBadgeUseCase {
  private readonly logger = new StructuredLogger(AdminUpdateBadgeUseCase.name);

  constructor(private readonly badgeRepository: BadgeRepository) {}

  async execute(payload: AdminUpdateBadgeDto): Promise<BadgeResponse> {
    try {
      this.logger.info("Executing Admin Update Badge", {
        badgeId: payload.badge_id,
        name: payload.name,
      });
      const result = await (async () => {
        const updated = await this.badgeRepository.updateById(
          payload.badge_id,
          {
            name: payload.name,
            description: payload.description,
            icon_url: payload.icon_url,
            rarity: payload.rarity,
            condition_type: payload.condition_type,
            condition_value: payload.condition_value,
            is_active: payload.is_active,
          }
        );

        if (!updated) {
          return null;
        }

        return updated;
      })();

      if (!result) {
        this.logger.warn("Badge not found for update", {
          badgeId: payload.badge_id,
        });
        return ResponseBuilder.error<BadgeResponse>(
          createNotFoundError("Badge", "badge_id")
        );
      }

      this.logger.info("Admin Update Badge executed successfully");
      return ResponseBuilder.success<BadgeResponse>(
        result.toJSON() as BadgeResponse,
        "Badge updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Update Badge",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<BadgeResponse>(
        createInternalError("Failed to update badge")
      );
    }
  }
}
