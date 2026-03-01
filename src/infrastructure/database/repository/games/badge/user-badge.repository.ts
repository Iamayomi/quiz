import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { userBadgesTable } from "@/infrastructure/database/schema";
import {
  NewUserBadge,
  UserBadge as UserBadgeRow,
} from "@/infrastructure/database/types";
import { UserBadge as UserBadgeEntity } from "@/domain/game-badge/entities/user-badge.entity";
import { UserBadgeProps } from "@/domain/game-badge/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class UserBadgeRepository extends BaseRepository<
  typeof userBadgesTable,
  UserBadgeRow,
  NewUserBadge
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, userBadgesTable);
  }

  private toEntity(row: UserBadgeRow | null): UserBadgeEntity | null {
    if (!row) return null;
    const props: UserBadgeProps = {
      id: row.id,
      user_id: row.userId,
      badge_id: row.badgeId,
      earned_at: row.earnedAt,
      created_at: row.createdAt,
    };
    return UserBadgeEntity.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<UserBadgeProps>): Partial<NewUserBadge> {
    const update: Partial<NewUserBadge> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.badge_id !== undefined) update.badgeId = patch.badge_id;
    if (patch.earned_at !== undefined) update.earnedAt = patch.earned_at;
    return update;
  }

  async findById(id: string | number): Promise<UserBadgeEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByUserId(userId: string): Promise<UserBadgeEntity[]> {
    const rows = await super.findMany(eq(userBadgesTable.userId, userId), {
      orderBy: [{ column: "earnedAt", direction: "desc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: UserBadgeEntity): Promise<UserBadgeEntity> {
    const row = await super.create({
      userId: entity.userId,
      badgeId: entity.badgeId,
      earnedAt: entity.earnedAt ?? new Date(),
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<UserBadgeProps>
  ): Promise<UserBadgeEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
