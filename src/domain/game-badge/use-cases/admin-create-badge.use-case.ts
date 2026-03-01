import { Injectable } from "@nestjs/common";
import { BadgeRepository } from "@/infrastructure";
import { AdminCreateBadgeDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { Badge } from "../entities/badge.entity";
import { BadgeResponse } from "../interfaces";

@Injectable()
export class AdminCreateBadgeUseCase {
  private readonly logger = new StructuredLogger(AdminCreateBadgeUseCase.name);

  constructor(private readonly badgeRepository: BadgeRepository) { }

  async execute(payload: AdminCreateBadgeDto): Promise<BadgeResponse> {
    try {
      this.logger.info("Executing Admin Create Badge", {
        name: payload.name,
        description: payload.description,
        iconUrl: payload.icon_url,
        rarity: payload.rarity,
        conditionType: payload.condition_type,
        conditionValue: payload.condition_value,
      });

      const badge = Badge.create({
        name: payload.name,
        description: payload.description ?? null,
        icon_url: payload.icon_url ?? null,
        rarity: payload.rarity,
        condition_type: payload.condition_type,
        condition_value: payload.condition_value,
        is_active: true,
      });

      const result = await (async () => {
        return this.badgeRepository.createEntity(badge);
      })();

      this.logger.info("Admin Create Badge executed successfully", {
        result,
      });
      return ResponseBuilder.success<BadgeResponse>(
        result.toJSON() as BadgeResponse,
        "Badge created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Create Badge",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<BadgeResponse>(
        createInternalError("Failed to create badge")
      );
    }
  }
}
