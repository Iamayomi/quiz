import { Injectable } from "@nestjs/common";
import { UserXpRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { UserXp } from "../entities/user-xp.entity";
import { UserXpResponse } from "../interfaces";

@Injectable()
export class GetUserXpUseCase {
  private readonly logger = new StructuredLogger(GetUserXpUseCase.name);

  constructor(private readonly userXpRepository: UserXpRepository) {}

  async execute(payload: { user_id: string }): Promise<UserXpResponse> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Get User Xp", { user_id: userId });
      const result = await (async () => {
        const record = await this.userXpRepository.findByUserId(userId);

        const entity =
          record ??
          UserXp.create({
            user_id: userId,
            total_xp: 0,
            level: 1,
          });

        const payload = entity.toJSON();
        if (!payload.id) {
          payload.id = "";
        }

        return payload;
      })();
      this.logger.info("Get User Xp executed successfully", {
        user_id: userId,
      });
      return ResponseBuilder.success<UserXpResponse>(
        result as UserXpResponse,
        "User XP fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get User Xp",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UserXpResponse>(
        createInternalError("Failed to fetch user XP")
      );
    }
  }
}
