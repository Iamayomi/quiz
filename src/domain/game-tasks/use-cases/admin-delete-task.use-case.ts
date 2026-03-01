import { Injectable } from "@nestjs/common";
import { TaskRepository } from "@/infrastructure";
import { AdminGetTaskDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { TaskResponse } from "../interfaces";

@Injectable()
export class AdminDeleteTaskUseCase {
  private readonly logger = new StructuredLogger(AdminDeleteTaskUseCase.name);

  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(payload: AdminGetTaskDto): Promise<TaskResponse> {
    try {
      this.logger.info("Executing Delete Task", { taskId: payload.task_id });
      const result = await (async () => {
        const deleted = await this.taskRepository.softDelete(payload.task_id);
        return deleted ?? null;
      })();

      if (!result) {
        this.logger.warn("Task not found for deletion", {
          taskId: payload.task_id,
        });
        return ResponseBuilder.error<TaskResponse>(
          createNotFoundError("Task", "task_id")
        );
      }

      this.logger.info("Delete Task executed successfully");
      return ResponseBuilder.success<TaskResponse>(
        result.toJSON() as TaskResponse,
        "Task deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Delete Task",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<TaskResponse>(
        createInternalError("Failed to delete task")
      );
    }
  }
}
