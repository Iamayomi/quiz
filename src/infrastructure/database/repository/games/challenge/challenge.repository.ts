import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { challengesTable } from "@/infrastructure/database/schema";
import {
  Challenge as ChallengeRow,
  NewChallenge,
} from "@/infrastructure/database/types";
import { Challenge as ChallengeEntity } from "@/domain/game-challenges/entities/challenge.entity";
import { ChallengeProps } from "@/domain/game-challenges/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ChallengeRepository extends BaseRepository<
  typeof challengesTable,
  ChallengeRow,
  NewChallenge
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, challengesTable);
  }

  private toEntity(row: ChallengeRow | null): ChallengeEntity | null {
    if (!row) return null;
    const props: ChallengeProps = {
      id: row.id,
      title: row.title,
      description: row.description,
      start_date: row.startDate,
      end_date: row.endDate,
      xp_multiplier: row.xpMultiplier,
      badge_id: row.badgeId,
      is_active: row.isActive,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return ChallengeEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<ChallengeProps>
  ): Partial<NewChallenge> {
    const update: Partial<NewChallenge> = {};
    if (patch.title !== undefined) update.title = patch.title;
    if (patch.description !== undefined) update.description = patch.description;
    if (patch.start_date !== undefined) update.startDate = patch.start_date;
    if (patch.end_date !== undefined) update.endDate = patch.end_date;
    if (patch.xp_multiplier !== undefined)
      update.xpMultiplier = patch.xp_multiplier;
    if (patch.badge_id !== undefined) update.badgeId = patch.badge_id;
    if (patch.is_active !== undefined) update.isActive = patch.is_active;
    return update;
  }

  async findById(id: string | number): Promise<ChallengeEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findAll(): Promise<ChallengeEntity[]> {
    const rows = await super.findMany();
    return rows.map(row => this.toEntity(row)!);
  }

  async findActive(): Promise<ChallengeEntity[]> {
    const rows = await super.findMany(eq(challengesTable.isActive, true), {
      orderBy: [{ column: "startDate", direction: "desc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: ChallengeEntity): Promise<ChallengeEntity> {
    const row = await super.create({
      title: entity.title,
      description: entity.description ?? null,
      startDate: entity.startDate,
      endDate: entity.endDate,
      xpMultiplier: entity.xpMultiplier,
      badgeId: entity.badgeId ?? null,
      isActive: entity.isActive,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<ChallengeProps>
  ): Promise<ChallengeEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async softDelete(id: string | number): Promise<ChallengeEntity | null> {
    return this.toEntity(await super.softDelete(id));
  }
}
