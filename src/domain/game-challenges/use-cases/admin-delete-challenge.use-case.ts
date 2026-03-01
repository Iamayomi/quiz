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

@Injectable()
export class AdminDeleteChallengeUseCase {
  private readonly logger = new StructuredLogger(
    AdminDeleteChallengeUseCase.name
  );

  constructor(private readonly challengeRepository: ChallengeRepository) {}

  async execute(payload: AdminGetChallengeDto): Promise<ChallengeResponse> {
    try {
      this.logger.info("Executing AdminDeleteChallengeUseCase");
      const result = await (async () => {
        const deleted = await this.challengeRepository.softDelete(
          payload.challenge_id
        );
        return deleted ?? null;
      })();

      if (!result) {
        this.logger.warn("Challenge not found for deletion", {
          challenge_id: payload.challenge_id,
        });
        return ResponseBuilder.error<ChallengeResponse>(
          createNotFoundError("Challenge", "challenge_id")
        );
      }

      this.logger.info("AdminDeleteChallengeUseCase executed successfully");
      return ResponseBuilder.success<ChallengeResponse>(
        result.toJSON() as ChallengeResponse,
        "Challenge deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute AdminDeleteChallengeUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ChallengeResponse>(
        createInternalError("Failed to delete challenge")
      );
    }
  }
}
