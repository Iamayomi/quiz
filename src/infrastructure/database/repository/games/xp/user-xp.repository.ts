import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { userXpTable } from "@/infrastructure/database/schema";
import { NewUserXp, UserXp as UserXpRow } from "@/infrastructure/database/types";
import { UserXp as UserXpEntity } from "@/domain/game-xp/entities/user-xp.entity";
import { UserXpProps } from "@/domain/game-xp/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class UserXpRepository extends BaseRepository<
  typeof userXpTable,
  UserXpRow,
  NewUserXp
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, userXpTable);
  }

  private toEntity(row: UserXpRow | null): UserXpEntity | null {
    if (!row) return null;
    const props: UserXpProps = {
      id: row.id,
      user_id: row.userId,
      total_xp: row.totalXp,
      level: row.level,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return UserXpEntity.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<UserXpProps>): Partial<NewUserXp> {
    const update: Partial<NewUserXp> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.total_xp !== undefined) update.totalXp = patch.total_xp;
    if (patch.level !== undefined) update.level = patch.level;
    return update;
  }

  async findById(id: string | number): Promise<UserXpEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByUserId(userId: string): Promise<UserXpEntity | null> {
    const row = await super.findOne(eq(userXpTable.userId, userId));
    return this.toEntity(row);
  }

  async upsertForUser(
    userId: string,
    data: Pick<UserXpProps, "total_xp" | "level">
  ): Promise<UserXpEntity> {
    const existing = await this.findByUserId(userId);
    if (existing) {
      const updated = await this.updateById(existing.id!, data);
      return updated ?? existing;
    }

    const entity = UserXpEntity.create({
      user_id: userId,
      total_xp: data.total_xp,
      level: data.level,
    });
    return this.createEntity(entity);
  }

  async createEntity(entity: UserXpEntity): Promise<UserXpEntity> {
    const row = await super.create({
      userId: entity.userId,
      totalXp: entity.totalXp,
      level: entity.level,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<UserXpProps>
  ): Promise<UserXpEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
