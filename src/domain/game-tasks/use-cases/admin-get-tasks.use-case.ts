import { Injectable } from "@nestjs/common";
import { TaskRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { TaskResponse } from "../interfaces";

@Injectable()
export class AdminGetTasksUseCase {
  private readonly logger = new StructuredLogger(AdminGetTasksUseCase.name);

  constructor(private readonly taskRepository: TaskRepository) { }

  async execute(): Promise<TaskResponse[]> {
    try {
      this.logger.info("Executing Admin Get Tasks");
      const result = await (async () => {
        return this.taskRepository.findAll();
      })();
      this.logger.info("Admin Get Tasks executed successfully", {
        result,
      });
      const tasks = result.map(task => task.toJSON()) as TaskResponse[];
      return ResponseBuilder.success<TaskResponse[]>(
        tasks,
        "Tasks fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Admin Get Tasks",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<TaskResponse[]>(
        createInternalError("Failed to fetch tasks")
      );
    }
  }
}
