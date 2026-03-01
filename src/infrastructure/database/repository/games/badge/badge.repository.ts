import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { badgesTable } from "@/infrastructure/database/schema";
import { Badge as BadgeRow, NewBadge } from "@/infrastructure/database/types";
import { Badge as BadgeEntity } from "@/domain/game-badge/entities/badge.entity";
import { BadgeProps } from "@/domain/game-badge/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class BadgeRepository extends BaseRepository<
  typeof badgesTable,
  BadgeRow,
  NewBadge
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, badgesTable);
  }

  private toEntity(row: BadgeRow | null): BadgeEntity | null {
    if (!row) return null;
    const props: BadgeProps = {
      id: row.id,
      name: row.name,
      description: row.description,
      icon_url: row.iconUrl,
      rarity: row.rarity,
      condition_type: row.conditionType,
      condition_value: row.conditionValue,
      is_active: row.isActive,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return BadgeEntity.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<BadgeProps>): Partial<NewBadge> {
    const update: Partial<NewBadge> = {};
    if (patch.name !== undefined) update.name = patch.name;
    if (patch.description !== undefined) update.description = patch.description;
    if (patch.icon_url !== undefined) update.iconUrl = patch.icon_url;
    if (patch.rarity !== undefined) update.rarity = patch.rarity;
    if (patch.condition_type !== undefined)
      update.conditionType = patch.condition_type;
    if (patch.condition_value !== undefined)
      update.conditionValue = patch.condition_value;
    if (patch.is_active !== undefined) update.isActive = patch.is_active;
    return update;
  }

  async findById(id: string | number): Promise<BadgeEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findAll(): Promise<BadgeEntity[]> {
    const rows = await super.findMany();
    return rows.map(row => this.toEntity(row)!);
  }

  async findActive(): Promise<BadgeEntity[]> {
    const rows = await super.findMany(eq(badgesTable.isActive, true), {
      orderBy: [{ column: "name", direction: "asc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: BadgeEntity): Promise<BadgeEntity> {
    const row = await super.create({
      name: entity.name,
      description: entity.description ?? null,
      iconUrl: entity.iconUrl ?? null,
      rarity: entity.rarity,
      conditionType: entity.conditionType,
      conditionValue: entity.conditionValue,
      isActive: entity.isActive,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<BadgeProps>
  ): Promise<BadgeEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async softDelete(id: string | number): Promise<BadgeEntity | null> {
    return this.toEntity(await super.softDelete(id));
  }
}
