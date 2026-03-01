import { Injectable } from "@nestjs/common";
import { ChallengeRepository } from "@/infrastructure";
import { AdminGetChallengeDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { ChallengeResponse } from "../interfaces";

/**
 * Use case for administrators to retrieve a specific challenge by its ID.
 * This use case allows admins to fetch detailed information about a challenge, including its title, description, dates, XP multiplier, badge ID, and active status.
 */
@Injectable()
export class AdminGetChallengeUseCase {
  private readonly logger = new StructuredLogger(AdminGetChallengeUseCase.name);

  constructor(private readonly challengeRepository: ChallengeRepository) { }

  async execute(payload: AdminGetChallengeDto): Promise<ChallengeResponse> {
    try {
      this.logger.info("Executing Admin Get Challenge", {
        challenge_id: payload.challenge_id,
      });
      const result = await (async () => {
        const challenge = await this.challengeRepository.findById(
          payload.challenge_id
        );
        return challenge ?? null;
      })();

      if (!result) {
        this.logger.warn("Challenge not found", {
          challenge_id: payload.challenge_id,
        });
        return ResponseBuilder.error<ChallengeResponse>(
          createNotFoundError("Challenge", "challenge_id")
        );
      }

      this.logger.info("Admin Get Challenge executed successfully", {
        challenge_id: payload.challenge_id,
      });
      return ResponseBuilder.success<ChallengeResponse>(
        result.toJSON() as ChallengeResponse,
        "Challenge fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Get Challenge",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ChallengeResponse>(
        createInternalError("Failed to fetch challenge")
      );
    }
  }
}
