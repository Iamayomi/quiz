import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { and, eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { userTasksTable } from "@/infrastructure/database/schema";
import {
  NewUserTask,
  UserTask as UserTaskRow,
} from "@/infrastructure/database/types";
import { UserTask as UserTaskEntity } from "@/domain/game-tasks/entities/user-task.entity";
import { UserTaskProps } from "@/domain/game-tasks/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class UserTaskRepository extends BaseRepository<
  typeof userTasksTable,
  UserTaskRow,
  NewUserTask
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, userTasksTable);
  }

  private toEntity(row: UserTaskRow | null): UserTaskEntity | null {
    if (!row) return null;
    const props: UserTaskProps = {
      id: row.id,
      user_id: row.userId,
      task_id: row.taskId,
      completed: row.completed,
      completed_at: row.completedAt,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return UserTaskEntity.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<UserTaskProps>): Partial<NewUserTask> {
    const update: Partial<NewUserTask> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.task_id !== undefined) update.taskId = patch.task_id;
    if (patch.completed !== undefined) update.completed = patch.completed;
    if (patch.completed_at !== undefined)
      update.completedAt = patch.completed_at;
    return update;
  }

  async findById(id: string | number): Promise<UserTaskEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByUserId(userId: string): Promise<UserTaskEntity[]> {
    const rows = await super.findMany(eq(userTasksTable.userId, userId), {
      orderBy: [{ column: "completedAt", direction: "desc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async findByUserAndTask(
    userId: string,
    taskId: string
  ): Promise<UserTaskEntity | null> {
    const row = await super.findOne(
      and(eq(userTasksTable.userId, userId), eq(userTasksTable.taskId, taskId))
    );
    return this.toEntity(row);
  }

  async markCompleted(
    userId: string,
    taskId: string,
    completedAt: Date
  ): Promise<UserTaskEntity> {
    const existing = await this.findByUserAndTask(userId, taskId);
    if (existing) {
      const updated = await this.updateById(existing.id!, {
        completed: true,
        completed_at: completedAt,
      });
      return updated ?? existing;
    }

    const entity = UserTaskEntity.create({
      user_id: userId,
      task_id: taskId,
      completed: true,
      completed_at: completedAt,
    });
    return this.createEntity(entity);
  }

  async createEntity(entity: UserTaskEntity): Promise<UserTaskEntity> {
    const row = await super.create({
      userId: entity.userId,
      taskId: entity.taskId,
      completed: entity.completed,
      completedAt: entity.completedAt ?? null,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<UserTaskProps>
  ): Promise<UserTaskEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
