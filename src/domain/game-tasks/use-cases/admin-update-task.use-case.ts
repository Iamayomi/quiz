import { Injectable } from "@nestjs/common";
import { TaskRepository } from "@/infrastructure";
import { AdminUpdateTaskDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { TaskResponse } from "../interfaces";

@Injectable()
export class AdminUpdateTaskUseCase {
  private readonly logger = new StructuredLogger(AdminUpdateTaskUseCase.name);

  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(payload: AdminUpdateTaskDto): Promise<TaskResponse> {
    try {
      this.logger.info("Executing Admin Update Task", {
        task_id: payload.task_id,
        title: payload.title,
        task_type: payload.task_type,
        xp_reward: payload.xp_reward,
        is_repeatable: payload.is_repeatable,
        is_active: payload.active,
      });
      const result = await (async () => {
        const updated = await this.taskRepository.updateById(payload.task_id, {
          title: payload.title,
          task_type: payload.task_type,
          xp_reward: payload.xp_reward,
          is_repeatable: payload.is_repeatable,
          is_active: payload.active,
        });

        if (!updated) {
          return null;
        }

        return updated;
      })();

      if (!result) {
        this.logger.warn("Task not found for update", {
          task_id: payload.task_id,
        });
        return ResponseBuilder.error<TaskResponse>(
          createNotFoundError("Task", "task_id")
        );
      }

      this.logger.info("AdminUpdateTaskUseCase executed successfully");
      return ResponseBuilder.success<TaskResponse>(
        result.toJSON() as TaskResponse,
        "Task updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute AdminUpdateTaskUseCase",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<TaskResponse>(
        createInternalError("Failed to update task")
      );
    }
  }
}
