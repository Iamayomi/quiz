import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { and, eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { streakLogsTable } from "@/infrastructure/database/schema";
import {
  NewStreakLog,
  StreakLog as StreakLogRow,
} from "@/infrastructure/database/types";
import { StreakLog as StreakLogEntity } from "@/domain/game-activity/entities/streak-log.entity";
import { StreakLogProps } from "@/domain/game-activity/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class StreakLogRepository extends BaseRepository<
  typeof streakLogsTable,
  StreakLogRow,
  NewStreakLog
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, streakLogsTable);
  }

  private toEntity(row: StreakLogRow | null): StreakLogEntity | null {
    if (!row) return null;
    const props: StreakLogProps = {
      id: row.id,
      user_id: row.userId,
      streak_day: row.streakDay,
      activity_date: row.activityDate,
      created_at: row.createdAt,
    };
    return StreakLogEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<StreakLogProps>
  ): Partial<NewStreakLog> {
    const update: Partial<NewStreakLog> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.streak_day !== undefined) update.streakDay = patch.streak_day;
    if (patch.activity_date !== undefined)
      update.activityDate = patch.activity_date;
    return update;
  }

  async findById(id: string | number): Promise<StreakLogEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async existsForUserAndDate(
    userId: string,
    activityDate: string
  ): Promise<boolean> {
    return this.exists(
      and(
        eq(streakLogsTable.userId, userId),
        eq(streakLogsTable.activityDate, activityDate)
      )
    );
  }

  async createEntity(entity: StreakLogEntity): Promise<StreakLogEntity> {
    const row = await super.create({
      userId: entity.userId,
      streakDay: entity.streakDay,
      activityDate: entity.activityDate,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<StreakLogProps>
  ): Promise<StreakLogEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
