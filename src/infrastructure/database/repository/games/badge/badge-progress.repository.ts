import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { badgeProgressTable } from "@/infrastructure/database/schema";
import {
  BadgeProgress as BadgeProgressRow,
  NewBadgeProgress,
} from "@/infrastructure/database/types";
import { BadgeProgress as BadgeProgressEntity } from "@/domain/game-badge/entities/badge-progress.entity";
import { BadgeProgressProps } from "@/domain/game-badge/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class BadgeProgressRepository extends BaseRepository<
  typeof badgeProgressTable,
  BadgeProgressRow,
  NewBadgeProgress
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, badgeProgressTable);
  }

  private toEntity(row: BadgeProgressRow | null): BadgeProgressEntity | null {
    if (!row) return null;
    const props: BadgeProgressProps = {
      id: row.id,
      user_id: row.userId,
      badge_id: row.badgeId,
      progress_value: row.progressValue,
      completed: row.completed,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return BadgeProgressEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<BadgeProgressProps>
  ): Partial<NewBadgeProgress> {
    const update: Partial<NewBadgeProgress> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.badge_id !== undefined) update.badgeId = patch.badge_id;
    if (patch.progress_value !== undefined)
      update.progressValue = patch.progress_value;
    if (patch.completed !== undefined) update.completed = patch.completed;
    return update;
  }

  async findById(id: string | number): Promise<BadgeProgressEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByUserId(userId: string): Promise<BadgeProgressEntity[]> {
    const rows = await super.findMany(eq(badgeProgressTable.userId, userId), {
      orderBy: [{ column: "progressValue", direction: "desc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(
    entity: BadgeProgressEntity
  ): Promise<BadgeProgressEntity> {
    const row = await super.create({
      userId: entity.userId,
      badgeId: entity.badgeId,
      progressValue: entity.progressValue,
      completed: entity.completed,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<BadgeProgressProps>
  ): Promise<BadgeProgressEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
