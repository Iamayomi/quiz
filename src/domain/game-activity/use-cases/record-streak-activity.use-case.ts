import { Injectable } from "@nestjs/common";
import { UserStreakRepository, StreakLogRepository } from "@/infrastructure";
import { RecordStreakActivityDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { UserStreak } from "../entities/user-streak.entity";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { UserStreakResponse } from "../interfaces";
import { StreakLog } from "../entities/streak-log.entity";

@Injectable()
export class RecordStreakActivityUseCase {
  private readonly logger = new StructuredLogger(
    RecordStreakActivityUseCase.name
  );

  constructor(
    private readonly userStreakRepository: UserStreakRepository,
    private readonly streakLogRepository: StreakLogRepository
  ) {}

  async execute(
    payload: RecordStreakActivityDto & { user_id: string }
  ): Promise<UserStreakResponse> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Record Streak Activity", { userId });
      const result = await (async () => {
        const activityDate = payload.activity_date
          ? new Date(payload.activity_date)
          : new Date();

        const existing = await this.userStreakRepository.findByUserId(userId);

        let userStreak =
          existing ??
          UserStreak.create({
            user_id: userId,
            current_streak: 0,
            longest_streak: 0,
            last_activity_date: null,
            is_active: true,
          });

        userStreak = userStreak.recordActivity(activityDate);

        const lastActivityDate = userStreak.lastActivityDate;
        const activityDateStr =
          lastActivityDate ?? activityDate.toISOString().slice(0, 10);

        const persisted = await this.userStreakRepository.upsertForUser(
          userId,
          {
            current_streak: userStreak.currentStreak,
            longest_streak: userStreak.longestStreak,
            last_activity_date: activityDateStr,
            is_active: userStreak.isActive,
          }
        );

        const alreadyLogged =
          await this.streakLogRepository.existsForUserAndDate(
            userId,
            activityDateStr
          );

        if (!alreadyLogged) {
          const log = StreakLog.create({
            user_id: userId,
            streak_day: userStreak.currentStreak,
            activity_date: activityDateStr,
          });
          await this.streakLogRepository.createEntity(log);
        }

        return persisted.toJSON();
      })();
      this.logger.info("Record Streak Activity executed successfully");
      return ResponseBuilder.success<UserStreakResponse>(
        result as UserStreakResponse,
        "Streak updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Record Streak Activity",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UserStreakResponse>(
        createInternalError("Failed to record streak activity")
      );
    }
  }
}
