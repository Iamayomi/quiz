import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { BaseRepository } from "../../base";
import { asistantAssetsTable } from "@/infrastructure/database/schema";
import {
  AsistantAsset,
  NewAsistantAsset,
} from "@/infrastructure/database/types/asistant";
import { AsistantAssetEntity } from "@/domain/asistant/entities";
import { AsistantAssetProps } from "@/domain/asistant/interfaces";
import { eq, inArray } from "drizzle-orm";

@Injectable()
export class AsistantAssetRepository extends BaseRepository<
  typeof asistantAssetsTable,
  AsistantAsset,
  NewAsistantAsset
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, asistantAssetsTable);
  }

  private toEntity(row: AsistantAsset | null): AsistantAssetEntity | null {
    if (!row) return null;
    const props: AsistantAssetProps = {
      id: row.id,
      session_id: row.sessionId ?? null,
      user_id: row.userId,
      type: row.type,
      url: row.url,
      mime_type: row.mimeType ?? null,
      size_bytes: row.sizeBytes ?? null,
      original_name: row.originalName ?? null,
      provider: row.provider ?? null,
      provider_id: row.providerId ?? null,
      created_at: row.createdAt,
    };
    return AsistantAssetEntity.fromPersistence(props);
  }

  async createEntity(
    entity: AsistantAssetEntity
  ): Promise<AsistantAssetEntity> {
    const row = await super.create({
      sessionId: entity.sessionId ?? null,
      userId: entity.userId,
      type: entity.type,
      url: entity.url,
      mimeType: entity.mimeType ?? null,
      sizeBytes: entity.sizeBytes ?? null,
      originalName: entity.originalName ?? null,
      provider: entity.provider ?? null,
      providerId: entity.providerId ?? null,
    });
    return this.toEntity(row)!;
  }

  async findById(id: string | number): Promise<AsistantAssetEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async listBySessionId(sessionId: string): Promise<AsistantAssetEntity[]> {
    const rows = await this.findMany(
      eq(asistantAssetsTable.sessionId, sessionId),
      {
        orderBy: [{ column: "createdAt", direction: "desc" }],
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async listByIds(ids: string[]): Promise<AsistantAssetEntity[]> {
    if (ids.length === 0) return [];
    const rows = await this.findMany(inArray(asistantAssetsTable.id, ids));
    return rows.map(row => this.toEntity(row)!);
  }
}
