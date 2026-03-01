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
export class AdminGetTaskUseCase {
  private readonly logger = new StructuredLogger(AdminGetTaskUseCase.name);

  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(payload: AdminGetTaskDto): Promise<TaskResponse> {
    try {
      this.logger.info("Executing Admin Get Task", {
        task_id: payload.task_id,
      });
      const result = await (async () => {
        const task = await this.taskRepository.findById(payload.task_id);
        return task ?? null;
      })();

      if (!result) {
        this.logger.warn("Task not found", {
          task_id: payload.task_id,
        });
        return ResponseBuilder.error<TaskResponse>(
          createNotFoundError("Task", "task_id")
        );
      }

      this.logger.info("Admin Get Task executed successfully", {
        task_id: payload.task_id,
      });
      return ResponseBuilder.success<TaskResponse>(
        result.toJSON() as TaskResponse,
        "Task fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute AdminGetTaskUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<TaskResponse>(
        createInternalError("Failed to fetch task")
      );
    }
  }
}
