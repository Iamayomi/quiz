import { Injectable } from "@nestjs/common";
import {
  ChallengeParticipantRepository,
  ChallengeRepository,
} from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { JoinChallengeDto } from "@/presentation/game/dtos";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { ChallengeParticipantResponse } from "../interfaces";
import { ChallengeParticipant } from "../entities/challenge-participant.entity";

@Injectable()
export class JoinChallengeUseCase {
  private readonly logger = new StructuredLogger(JoinChallengeUseCase.name);

  constructor(
    private readonly challengeRepository: ChallengeRepository,
    private readonly challengeParticipantRepository: ChallengeParticipantRepository
  ) {}

  async execute(
    payload: JoinChallengeDto & { user_id: string }
  ): Promise<ChallengeParticipantResponse> {
    try {
      const userId = payload.user_id;
      const challengeId = payload.challenge_id;
      this.logger.info("Executing JoinChallengeUseCase");
      const result = await (async () => {
        const challenge = await this.challengeRepository.findById(challengeId);
        if (!challenge || !challenge.isActive) {
          return null;
        }

        const today = new Date();
        const start = new Date(challenge.startDate as unknown as string);
        const end = new Date(challenge.endDate as unknown as string);

        if (today < start || today > end) {
          return "inactive";
        }

        const existing =
          await this.challengeParticipantRepository.findByUserAndChallenge(
            userId,
            challengeId
          );

        if (existing) {
          return existing;
        }

        const participant = ChallengeParticipant.create({
          user_id: userId,
          challenge_id: challengeId,
          joined_at: new Date(),
        });
        return this.challengeParticipantRepository.createEntity(participant);
      })();

      if (!result) {
        return ResponseBuilder.error<ChallengeParticipantResponse>(
          createNotFoundError("Challenge", "challenge_id")
        );
      }

      if (result === "inactive") {
        return ResponseBuilder.error<ChallengeParticipantResponse>(
          createBadRequestError(
            "Challenge is not active at this time",
            "challenge_id"
          )
        );
      }

      this.logger.info("JoinChallengeUseCase executed successfully");
      return ResponseBuilder.success<ChallengeParticipantResponse>(
        result.toJSON() as ChallengeParticipantResponse,
        "Challenge joined successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute JoinChallengeUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ChallengeParticipantResponse>(
        createInternalError("Failed to join challenge")
      );
    }
  }
}
