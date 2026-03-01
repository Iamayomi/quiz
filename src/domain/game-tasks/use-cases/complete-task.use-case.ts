import { Injectable, Res } from "@nestjs/common";
import { AddXpTransactionUseCase } from "@/domain/game-xp/use-cases";
import { TaskRepository, UserTaskRepository } from "@/infrastructure";
import { XpSourceType } from "@/common";
import { CompleteTaskDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { CompleteTaskResponse } from "../interfaces";

@Injectable()
export class CompleteTaskUseCase {
  private readonly logger = new StructuredLogger(CompleteTaskUseCase.name);

  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly userTaskRepository: UserTaskRepository,
    private readonly addXpTransactionUseCase: AddXpTransactionUseCase
  ) {}

  async execute(
    payload: CompleteTaskDto & { user_id: string }
  ): Promise<CompleteTaskResponse> {
    try {
      const userId = payload.user_id;
      const taskId = payload.task_id;
      this.logger.info("Executing Complete Task", {
        user_id: userId,
        task_id: taskId,
      });
      const result = await (async () => {
        const task = await this.taskRepository.findById(taskId);
        if (!task || !task.isActive) {
          return null;
        }

        const existing = await this.userTaskRepository.findByUserAndTask(
          userId,
          taskId
        );

        if (existing?.completed && !task.isRepeatable) {
          this.logger.warn("Task already completed by user", {
            user_id: userId,
            task_id: taskId,
          });
          return ResponseBuilder.error<CompleteTaskResponse>(
            createBadRequestError("Task already completed", "task_id")
          );
        }

        const completedAt = new Date();

        await this.userTaskRepository.markCompleted(
          userId,
          taskId,
          completedAt
        );

        const xpResponse = await this.addXpTransactionUseCase.execute({
          user_id: userId,
          source_type: XpSourceType.TASK,
          source_id: taskId,
          xp_amount: task.xpReward,
        });

        if ((xpResponse as any)?.code) {
          return xpResponse as any;
        }

        return { task_id: taskId, completed_at: completedAt };
      })();

      if (result && (result as any).code) {
        return result as any;
      }

      if (!result) {
        this.logger.warn("Task not found or inactive", {
          task_id: taskId,
        });
        return ResponseBuilder.error<CompleteTaskResponse>(
          createNotFoundError("Task", "task_id")
        );
      }

      if (result === "already_completed") {
        this.logger.warn("Task already completed by user", {
          user_id: userId,
          task_id: taskId,
        });
        return ResponseBuilder.error<CompleteTaskResponse>(
          createBadRequestError("Task already completed", "task_id")
        );
      }

      this.logger.info("Complete Task executed successfully");
      return ResponseBuilder.success<CompleteTaskResponse>(
        result,
        "Task completed successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Complete Task",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<CompleteTaskResponse>(
        createInternalError("Failed to complete task")
      );
    }
  }
}
