import { Injectable } from "@nestjs/common";
import { ChallengeRepository } from "@/infrastructure";
import { AdminCreateChallengeDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { Challenge } from "../entities/challenge.entity";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { ChallengeResponse } from "../interfaces";

/**
 *
 */
@Injectable()
export class AdminCreateChallengeUseCase {
  private readonly logger = new StructuredLogger(
    AdminCreateChallengeUseCase.name
  );

  constructor(private readonly challengeRepository: ChallengeRepository) { }

  async execute(payload: AdminCreateChallengeDto): Promise<ChallengeResponse> {
    try {
      this.logger.info("Executing Admin Create Challenge", {
        title: payload.title,
        description: payload.description,
        start_date: payload.start_date,
        end_date: payload.end_date,
        xp_multiplier: payload.xp_multiplier,
        badge_id: payload.badge_id,
        is_active: payload.is_active,
      });

      const challenge = Challenge.create({
        title: payload.title,
        description: payload.description ?? null,
        start_date: payload.start_date,
        end_date: payload.end_date,
        xp_multiplier: payload.xp_multiplier ?? 1,
        badge_id: payload.badge_id ?? null,
        is_active: payload.is_active ?? true,
      });

      const result = await (async () => {
        return this.challengeRepository.createEntity(challenge);
      })();
      this.logger.info("Admin Create Challenge executed successfully", {
        id: result.id,
        title: result.title,
        description: result.description,
        xp_multiplier: result.xpMultiplier,
        badge_id: result.badgeId,
        is_active: result.isActive,
      });
      return ResponseBuilder.success<ChallengeResponse>(
        result.toJSON() as ChallengeResponse,
        "Challenge created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Create Challenge",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ChallengeResponse>(
        createInternalError("Failed to create challenge")
      );
    }
  }
}
