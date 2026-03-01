import { Injectable } from "@nestjs/common";
import { ChallengeRepository } from "@/infrastructure";
import { AdminUpdateChallengeDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { ChallengeResponse } from "../interfaces";

@Injectable()
export class AdminUpdateChallengeUseCase {
  private readonly logger = new StructuredLogger(
    AdminUpdateChallengeUseCase.name
  );

  constructor(private readonly challengeRepository: ChallengeRepository) {}

  async execute(payload: AdminUpdateChallengeDto): Promise<ChallengeResponse> {
    try {
      this.logger.info("Executing Admin Updating Challenge", {
        challenge_id: payload.challenge_id,
        title: payload.title,
      });
      const result = await (async () => {
        const updated = await this.challengeRepository.updateById(
          payload.challenge_id,
          {
            title: payload.title,
            description: payload.description,
            start_date: payload.start_date,
            end_date: payload.end_date,
            xp_multiplier: payload.xp_multiplier,
            badge_id: payload.badge_id,
            is_active: payload.is_active,
          }
        );

        if (!updated) {
          return null;
        }

        return updated;
      })();

      if (!result) {
        this.logger.warn("Challenge not found for update", {
          challenge_id: payload.challenge_id,
        });
        return ResponseBuilder.error<ChallengeResponse>(
          createNotFoundError("Challenge", "challenge_id")
        );
      }

      this.logger.info("Admin Update Challenge executed successfully");
      return ResponseBuilder.success<ChallengeResponse>(
        result.toJSON() as ChallengeResponse,
        "Challenge updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Update Challenge",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ChallengeResponse>(
        createInternalError("Failed to update challenge")
      );
    }
  }
}
