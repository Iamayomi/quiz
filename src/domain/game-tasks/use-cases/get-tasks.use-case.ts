import { Injectable } from "@nestjs/common";
import { TaskRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { TaskResponse } from "../interfaces";

@Injectable()
export class GetTasksUseCase {
  private readonly logger = new StructuredLogger(GetTasksUseCase.name);

  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(): Promise<TaskResponse[]> {
    try {
      this.logger.info("Executing Get Tasks");
      const result = await (async () => {
        return this.taskRepository.findActive();
      })();
      this.logger.info("Get Tasks executed successfully");
      const tasks = result.map(task => task.toJSON()) as TaskResponse[];
      return ResponseBuilder.success<TaskResponse[]>(
        tasks,
        "Tasks fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get Tasks",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<TaskResponse[]>(
        createInternalError("Failed to fetch tasks")
      );
    }
  }
}
