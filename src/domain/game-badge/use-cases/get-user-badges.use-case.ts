import { Injectable } from "@nestjs/common";
import { UserBadgeRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { UserBadgeResponse } from "../interfaces";

@Injectable()
export class GetUserBadgesUseCase {
  private readonly logger = new StructuredLogger(GetUserBadgesUseCase.name);

  constructor(private readonly userBadgeRepository: UserBadgeRepository) {}

  async execute(payload: { user_id: string }): Promise<UserBadgeResponse[]> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Get User Badges", { userId });
      const result = await (async () => {
        return this.userBadgeRepository.findByUserId(userId);
      })();
      this.logger.info("Get User Badges executed successfully");
      const badges = result.map(badge => badge.toJSON()) as UserBadgeResponse[];
      return ResponseBuilder.success<UserBadgeResponse[]>(
        badges,
        "User badges fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get User Badges",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UserBadgeResponse[]>(
        createInternalError("Failed to fetch user badges")
      );
    }
  }
}
