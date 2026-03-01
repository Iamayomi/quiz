import { Injectable } from "@nestjs/common";
import { UserStreakRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { UserStreak } from "../entities";
import { UserStreakResponse } from "../interfaces";

@Injectable()
export class GetUserStreakUseCase {
  private readonly logger = new StructuredLogger(GetUserStreakUseCase.name);

  constructor(private readonly userStreakRepository: UserStreakRepository) {}

  async execute(payload: { user_id: string }): Promise<UserStreakResponse> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Get User Streak", { userId });
      const result = await (async () => {
        const record = await this.userStreakRepository.findByUserId(userId);

        const entity =
          record ??
          UserStreak.create({
            user_id: userId,
            current_streak: 0,
            longest_streak: 0,
            last_activity_date: null,
            is_active: true,
          });

        const payload = entity.toJSON();
        if (!payload.id) {
          payload.id = "";
        }

        return payload;
      })();
      this.logger.info("Get User Streak executed successfully");
      return ResponseBuilder.success<UserStreakResponse>(
        result as UserStreakResponse,
        "User streak fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get User Streak",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UserStreakResponse>(
        createInternalError("Failed to fetch user streak")
      );
    }
  }
}
