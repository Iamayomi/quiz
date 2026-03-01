import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { BaseRepository, PaginateResult } from "../../base";
import { asistantSessionsTable } from "@/infrastructure/database/schema";
import { AsistantSession, NewAsistantSession } from "@/infrastructure/database/types/asistant";
import { AsistantSessionEntity } from "@/domain/asistant/entities";
import { AsistantSessionProps } from "@/domain/asistant/interfaces";
import { eq } from "drizzle-orm";

@Injectable()
export class AsistantSessionRepository extends BaseRepository<
  typeof asistantSessionsTable,
  AsistantSession,
  NewAsistantSession
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, asistantSessionsTable);
  }

  private toEntity(row: AsistantSession | null): AsistantSessionEntity | null {
    if (!row) return null;
    const props: AsistantSessionProps = {
      id: row.id,
      user_id: row.userId,
      subject_id: row.subjectId ?? null,
      title: row.title,
      status: row.status,
      model: row.model,
      message_count: row.messageCount ?? 0,
      total_tokens: row.totalTokens ?? 0,
      last_message_at: row.lastMessageAt ?? null,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return AsistantSessionEntity.fromPersistence(props);
  }

  async findById(id: string | number): Promise<AsistantSessionEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async createEntity(entity: AsistantSessionEntity): Promise<AsistantSessionEntity> {
    const row = await super.create({
      userId: entity.userId,
      subjectId: entity.subjectId ?? null,
      title: entity.title,
      status: entity.status,
      model: entity.model,
      messageCount: entity.messageCount ?? 0,
      totalTokens: entity.totalTokens ?? 0,
      lastMessageAt: entity.lastMessageAt ?? null,
    });
    return this.toEntity(row)!;
  }

  async updateEntity(
    id: string | number,
    patch: Partial<AsistantSessionProps>
  ): Promise<AsistantSessionEntity | null> {
    const update: Partial<NewAsistantSession> = {};
    if (patch.subject_id !== undefined) update.subjectId = patch.subject_id;
    if (patch.title !== undefined) update.title = patch.title;
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.model !== undefined) update.model = patch.model;
    if (patch.message_count !== undefined)
      update.messageCount = patch.message_count as any;
    if (patch.total_tokens !== undefined)
      update.totalTokens = patch.total_tokens as any;
    if (patch.last_message_at !== undefined)
      update.lastMessageAt = patch.last_message_at ?? null;

    const row = await super.updateById(id, update);
    return this.toEntity(row);
  }

  async paginateByUserId(
    userId: string,
    options: { page?: number; limit?: number } = {}
  ): Promise<PaginateResult<AsistantSessionEntity>> {
    const result = await super.paginate({
      page: options.page,
      limit: options.limit,
      where: eq(asistantSessionsTable.userId, userId),
      orderBy: [{ column: "lastMessageAt", direction: "desc" }],
    });

    return {
      ...result,
      items: result.items.map(item => this.toEntity(item)!),
    };
  }
}
