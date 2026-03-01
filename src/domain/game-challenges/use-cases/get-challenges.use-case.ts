import { Injectable } from "@nestjs/common";
import { ChallengeRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { ChallengeResponse } from "../interfaces";

@Injectable()
export class GetChallengesUseCase {
  private readonly logger = new StructuredLogger(GetChallengesUseCase.name);

  constructor(private readonly challengeRepository: ChallengeRepository) {}

  async execute(): Promise<ChallengeResponse[]> {
    try {
      this.logger.info("Executing GetChallengesUseCase");
      const result = await (async () => {
        return this.challengeRepository.findActive();
      })();
      this.logger.info("GetChallengesUseCase executed successfully");
      const challenges = result.map(item => item.toJSON()) as ChallengeResponse[];
      return ResponseBuilder.success<ChallengeResponse[]>(
        challenges,
        "Challenges fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute GetChallengesUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ChallengeResponse[]>(
        createInternalError("Failed to fetch challenges")
      );
    }
  }
}
