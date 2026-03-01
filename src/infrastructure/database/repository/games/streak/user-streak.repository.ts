import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { userStreaksTable } from "@/infrastructure/database/schema";
import {
  NewUserStreak,
  UserStreak as UserStreakRow,
} from "@/infrastructure/database/types";
import { UserStreak as UserStreakEntity } from "@/domain/game-activity/entities/user-streak.entity";
import { UserStreakProps } from "@/domain/game-activity/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class UserStreakRepository extends BaseRepository<
  typeof userStreaksTable,
  UserStreakRow,
  NewUserStreak
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, userStreaksTable);
  }

  private toEntity(row: UserStreakRow | null): UserStreakEntity | null {
    if (!row) return null;
    const props: UserStreakProps = {
      id: row.id,
      user_id: row.userId,
      current_streak: row.currentStreak,
      longest_streak: row.longestStreak,
      last_activity_date: row.lastActivityDate,
      is_active: row.isActive,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return UserStreakEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<UserStreakProps>
  ): Partial<NewUserStreak> {
    const update: Partial<NewUserStreak> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.current_streak !== undefined)
      update.currentStreak = patch.current_streak;
    if (patch.longest_streak !== undefined)
      update.longestStreak = patch.longest_streak;
    if (patch.last_activity_date !== undefined)
      update.lastActivityDate = patch.last_activity_date;
    if (patch.is_active !== undefined) update.isActive = patch.is_active;
    return update;
  }

  async findById(id: string | number): Promise<UserStreakEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByUserId(userId: string): Promise<UserStreakEntity | null> {
    const row = await super.findOne(eq(userStreaksTable.userId, userId));
    return this.toEntity(row);
  }

  async upsertForUser(
    userId: string,
    data: Pick<
      UserStreakProps,
      "current_streak" | "longest_streak" | "last_activity_date" | "is_active"
    >
  ): Promise<UserStreakEntity> {
    const existing = await this.findByUserId(userId);
    if (existing) {
      const updated = await this.updateById(existing.id!, data);
      return updated ?? existing;
    }

    const entity = UserStreakEntity.create({
      user_id: userId,
      current_streak: data.current_streak,
      longest_streak: data.longest_streak,
      last_activity_date: data.last_activity_date,
      is_active: data.is_active,
    });
    return this.createEntity(entity);
  }

  async createEntity(entity: UserStreakEntity): Promise<UserStreakEntity> {
    const row = await super.create({
      userId: entity.userId,
      currentStreak: entity.currentStreak,
      longestStreak: entity.longestStreak,
      lastActivityDate: entity.lastActivityDate ?? null,
      isActive: entity.isActive,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<UserStreakProps>
  ): Promise<UserStreakEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
