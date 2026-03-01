import { Injectable } from "@nestjs/common";
import { TaskRepository } from "@/infrastructure";
import { AdminCreateTaskDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";

import { Task } from "../entities/task.entity";
import { TaskResponse } from "../interfaces";

@Injectable()
export class AdminCreateTaskUseCase {
  private readonly logger = new StructuredLogger(AdminCreateTaskUseCase.name);

  constructor(private readonly taskRepository: TaskRepository) { }

  async execute(payload: AdminCreateTaskDto): Promise<TaskResponse> {
    try {
      this.logger.info("Executing Creating Task", {
        title: payload.title,
        task_type: payload.task_type,
        xp_reward: payload.xp_reward,
        is_repeatable: payload.is_repeatable,
        is_active: payload.active,
      });

      const task = Task.create({
        title: payload.title,
        task_type: payload.task_type,
        xp_reward: payload.xp_reward,
        is_repeatable: payload.is_repeatable ?? false,
        is_active: payload.active ?? true,
      });

      const result = await (async () => {
        return this.taskRepository.createEntity(task);
      })();
      this.logger.info("Creating Task executed successfully");
      return ResponseBuilder.success<TaskResponse>(
        result.toJSON() as TaskResponse,
        "Task created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Creating Task",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<TaskResponse>(
        createInternalError("Failed to create task")
      );
    }
  }
}
