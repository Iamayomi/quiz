import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { tasksTable } from "@/infrastructure/database/schema";
import { NewTask, Task as TaskRow } from "@/infrastructure/database/types";
import { Task as TaskEntity } from "@/domain/game-tasks/entities/task.entity";
import { TaskProps } from "@/domain/game-tasks/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class TaskRepository extends BaseRepository<
  typeof tasksTable,
  TaskRow,
  NewTask
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, tasksTable);
  }

  private toEntity(row: TaskRow | null): TaskEntity | null {
    if (!row) return null;
    const props: TaskProps = {
      id: row.id,
      title: row.title,
      task_type: row.taskType,
      xp_reward: row.xpReward,
      is_repeatable: row.isRepeatable,
      is_active: row.isActive,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return TaskEntity.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<TaskProps>): Partial<NewTask> {
    const update: Partial<NewTask> = {};
    if (patch.title !== undefined) update.title = patch.title;
    if (patch.task_type !== undefined) update.taskType = patch.task_type;
    if (patch.xp_reward !== undefined) update.xpReward = patch.xp_reward;
    if (patch.is_repeatable !== undefined)
      update.isRepeatable = patch.is_repeatable;
    if (patch.is_active !== undefined) update.isActive = patch.is_active;
    return update;
  }

  async findById(id: string | number): Promise<TaskEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findAll(): Promise<TaskEntity[]> {
    const rows = await super.findMany();
    return rows.map(row => this.toEntity(row)!);
  }

  async findActive(): Promise<TaskEntity[]> {
    const rows = await super.findMany(eq(tasksTable.isActive, true), {
      orderBy: [{ column: "title", direction: "asc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: TaskEntity): Promise<TaskEntity> {
    const row = await super.create({
      title: entity.title,
      taskType: entity.taskType,
      xpReward: entity.xpReward,
      isRepeatable: entity.isRepeatable,
      isActive: entity.isActive,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<TaskProps>
  ): Promise<TaskEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async softDelete(id: string | number): Promise<TaskEntity | null> {
    return this.toEntity(await super.softDelete(id));
  }
}
