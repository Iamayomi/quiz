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
export class AdminDeleteBadgeUseCase {
  private readonly logger = new StructuredLogger(AdminDeleteBadgeUseCase.name);

  constructor(private readonly badgeRepository: BadgeRepository) { }

  async execute(payload: AdminGetBadgeDto): Promise<BadgeResponse> {
    try {
      this.logger.info("Executing Admin Delete Badge", {
        badge_id: payload.badge_id,
      });
      const result = await (async () => {
        const deleted = await this.badgeRepository.softDelete(payload.badge_id);
        return deleted ?? null;
      })();

      if (!result) {
        this.logger.warn("Badge not found for deletion", {
          badge_id: payload.badge_id,
        });
        return ResponseBuilder.error<BadgeResponse>(
          createNotFoundError("Badge", "badge_id")
        );
      }

      this.logger.info("Admin Delete Badge executed successfully", {
        result,
      });
      return ResponseBuilder.success<BadgeResponse>(
        result.toJSON() as BadgeResponse,
        "Badge deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Delete Badge",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<BadgeResponse>(
        createInternalError("Failed to delete badge")
      );
    }
  }
}
