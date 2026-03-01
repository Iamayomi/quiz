import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { BaseRepository } from "../../base";
import { asistantSettingsTable } from "@/infrastructure/database/schema";
import { AsistantSettings, NewAsistantSettings } from "@/infrastructure/database/types/asistant";
import { AsistantSettingsEntity } from "@/domain/asistant/entities";
import { AsistantSettingsProps } from "@/domain/asistant/interfaces";
import { eq } from "drizzle-orm";

@Injectable()
export class AsistantSettingsRepository extends BaseRepository<
  typeof asistantSettingsTable,
  AsistantSettings,
  NewAsistantSettings
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, asistantSettingsTable);
  }

  private toEntity(row: AsistantSettings | null): AsistantSettingsEntity | null {
    if (!row) return null;
    const props: AsistantSettingsProps = {
      id: row.id,
      user_id: row.userId,
      auto_learn: row.autoLearn ?? true,
      collect_feedback: row.collectFeedback ?? true,
      confidence_threshold: row.confidenceThreshold ?? 85,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return AsistantSettingsEntity.fromPersistence(props);
  }

  async findByUserId(userId: string): Promise<AsistantSettingsEntity | null> {
    return this.toEntity(
      await this.findOne(eq(asistantSettingsTable.userId, userId))
    );
  }

  async createEntity(entity: AsistantSettingsEntity): Promise<AsistantSettingsEntity> {
    const row = await super.create({
      userId: entity.userId,
      autoLearn: entity.autoLearn,
      collectFeedback: entity.collectFeedback,
      confidenceThreshold: entity.confidenceThreshold,
    });
    return this.toEntity(row)!;
  }

  async upsertByUserId(
    userId: string,
    patch: Partial<AsistantSettingsProps>
  ): Promise<AsistantSettingsEntity> {
    const existing = await this.findByUserId(userId);
    if (!existing) {
      return this.createEntity(
        AsistantSettingsEntity.create({
          user_id: userId,
          auto_learn: patch.auto_learn ?? true,
          collect_feedback: patch.collect_feedback ?? true,
          confidence_threshold: patch.confidence_threshold ?? 85,
        })
      );
    }

    const update: Partial<NewAsistantSettings> = {};
    if (patch.auto_learn !== undefined) update.autoLearn = patch.auto_learn;
    if (patch.collect_feedback !== undefined)
      update.collectFeedback = patch.collect_feedback;
    if (patch.confidence_threshold !== undefined)
      update.confidenceThreshold = patch.confidence_threshold;

    const row = await this.updateWhere(eq(asistantSettingsTable.userId, userId), update);
    return this.toEntity(row[0] ?? null)!;
  }
}
