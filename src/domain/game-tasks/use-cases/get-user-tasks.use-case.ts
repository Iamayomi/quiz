import { Injectable } from "@nestjs/common";
import { UserTaskRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { UserTaskResponse } from "../interfaces";

@Injectable()
export class GetUserTasksUseCase {
  private readonly logger = new StructuredLogger(GetUserTasksUseCase.name);

  constructor(private readonly userTaskRepository: UserTaskRepository) {}

  async execute(payload: { user_id: string }): Promise<UserTaskResponse[]> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Get User Tasks", {
        user_id: userId,
      });
      const result = await (async () => {
        return this.userTaskRepository.findByUserId(userId);
      })();
      this.logger.info("Get User Tasks executed successfully");
      const tasks = result.map(task => task.toJSON()) as UserTaskResponse[];
      return ResponseBuilder.success<UserTaskResponse[]>(
        tasks,
        "User tasks fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get User Tasks",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UserTaskResponse[]>(
        createInternalError("Failed to fetch user tasks")
      );
    }
  }
}
