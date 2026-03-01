import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  BadgeRepository,
  ChallengeRepository,
  TaskRepository,
  UserStreakRepository,
  UserXpRepository,
} from "@/infrastructure";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { GameProfileResponse } from "../interfaces";
import { UserXp } from "@/domain/game-xp/entities";
import { UserStreak } from "@/domain/game-activity/entities";

@Injectable()
export class GetGameProfileUseCase {
  private readonly logger = new StructuredLogger(GetGameProfileUseCase.name);

  constructor(
    private readonly userXpRepository: UserXpRepository,
    private readonly userStreakRepository: UserStreakRepository,
    private readonly badgeRepository: BadgeRepository,
    private readonly taskRepository: TaskRepository,
    private readonly challengeRepository: ChallengeRepository
  ) {}

  async execute(payload: { user_id: string }): Promise<GameProfileResponse> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Get Game Profile", { userId });
      const result = await (async () => {
        const [xp, streak, badges, tasks, challenges] = await Promise.all([
          this.userXpRepository.findByUserId(userId),
          this.userStreakRepository.findByUserId(userId),
          this.badgeRepository.findActive(),
          this.taskRepository.findActive(),
          this.challengeRepository.findActive(),
        ]);

        const xpEntity =
          xp ??
          UserXp.create({
            user_id: userId,
            total_xp: 0,
            level: 1,
          });

        const streakEntity =
          streak ??
          UserStreak.create({
            user_id: userId,
            current_streak: 0,
            longest_streak: 0,
            last_activity_date: null,
            is_active: true,
          });

        const xpPayload = xpEntity.toJSON();
        if (!xpPayload.id) {
          xpPayload.id = "";
        }

        const streakPayload = streakEntity.toJSON();
        if (!streakPayload.id) {
          streakPayload.id = "";
        }

        return {
          xp: xpPayload,
          streak: streakPayload,
          badges: badges.map(badge => badge.toJSON()),
          tasks: tasks.map(task => task.toJSON()),
          challenges: challenges.map(challenge => challenge.toJSON()),
        };
      })();
      this.logger.info("GetGameProfileUseCase executed successfully");
      return ResponseBuilder.success<GameProfileResponse>(
        result as GameProfileResponse,
        "Game profile fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute GetGameProfileUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GameProfileResponse>(
        createInternalError("Failed to fetch game profile")
      );
    }
  }
}
