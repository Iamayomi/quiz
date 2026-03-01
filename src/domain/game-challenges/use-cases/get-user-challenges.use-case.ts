import { Injectable } from "@nestjs/common";
import { ChallengeParticipantRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { ChallengeParticipantResponse } from "../interfaces";

@Injectable()
export class GetUserChallengesUseCase {
  private readonly logger = new StructuredLogger(GetUserChallengesUseCase.name);

  constructor(
    private readonly challengeParticipantRepository: ChallengeParticipantRepository
  ) {}

  async execute(payload: {
    user_id: string;
  }): Promise<ChallengeParticipantResponse[]> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing GetUserChallengesUseCase");
      const result = await (async () => {
        return this.challengeParticipantRepository.findByUserId(userId);
      })();
      this.logger.info("GetUserChallengesUseCase executed successfully");
      const entries = result.map(item =>
        item.toJSON()
      ) as ChallengeParticipantResponse[];
      return ResponseBuilder.success<ChallengeParticipantResponse[]>(
        entries,
        "User challenges fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute GetUserChallengesUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ChallengeParticipantResponse[]>(
        createInternalError("Failed to fetch user challenges")
      );
    }
  }
}
