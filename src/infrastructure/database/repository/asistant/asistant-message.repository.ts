import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { and, count, eq, gte, lt, sql } from "drizzle-orm";
import { BaseRepository, PaginateResult } from "../../base";
import {
  asistantMessagesTable,
  subjectsTable,
  asistantSessionsTable,
} from "@/infrastructure/database/schema";
import {
  AsistantMessage,
  NewAsistantMessage,
} from "@/infrastructure/database/types/asistant";
import { AsistantMessageEntity } from "@/domain/asistant/entities";
import { AsistantMessageProps } from "@/domain/asistant/interfaces";
import { AsistantMessageRole } from "@/common";

@Injectable()
export class AsistantMessageRepository extends BaseRepository<
  typeof asistantMessagesTable,
  AsistantMessage,
  NewAsistantMessage
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, asistantMessagesTable);
  }

  private toEntity(row: AsistantMessage | null): AsistantMessageEntity | null {
    if (!row) return null;
    const props: AsistantMessageProps = {
      id: row.id,
      session_id: row.sessionId,
      user_id: row.userId ?? null,
      role: row.role,
      content: row.content,
      raw: row.raw ?? {},
      model: row.model ?? null,
      tokens: row.tokens ?? null,
      latency_ms: row.latencyMs ?? null,
      created_at: row.createdAt,
    };
    return AsistantMessageEntity.fromPersistence(props);
  }

  async createEntity(
    entity: AsistantMessageEntity
  ): Promise<AsistantMessageEntity> {
    const row = await super.create({
      sessionId: entity.sessionId,
      userId: entity.userId ?? null,
      role: entity.role,
      content: entity.content,
      raw: entity.raw ?? {},
      model: entity.model ?? null,
      tokens: entity.tokens ?? null,
      latencyMs: entity.latencyMs ?? null,
    });
    return this.toEntity(row)!;
  }

  async findById(id: string | number): Promise<AsistantMessageEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findLatestBySessionId(
    sessionId: string
  ): Promise<AsistantMessageEntity | null> {
    const rows = await this.findMany(
      eq(asistantMessagesTable.sessionId, sessionId),
      {
        orderBy: [{ column: "createdAt", direction: "desc" }],
        limit: 1,
      }
    );
    return this.toEntity(rows[0] ?? null);
  }

  async paginateBySessionId(
    sessionId: string,
    options: { page?: number; limit?: number } = {}
  ): Promise<PaginateResult<AsistantMessageEntity>> {
    const result = await super.paginate({
      page: options.page,
      limit: options.limit,
      where: eq(asistantMessagesTable.sessionId, sessionId),
      orderBy: [{ column: "createdAt", direction: "asc" }],
    });

    return {
      ...result,
      items: result.items.map(item => this.toEntity(item)!),
    };
  }

  async listRecentUserMessages(limit = 10): Promise<AsistantMessageEntity[]> {
    const rows = await this.findMany(
      eq(asistantMessagesTable.role, AsistantMessageRole.USER),
      {
        orderBy: [{ column: "createdAt", direction: "desc" }],
        limit,
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async listLatestBySessionId(
    sessionId: string,
    limit = 20
  ): Promise<AsistantMessageEntity[]> {
    const rows = await this.findMany(
      eq(asistantMessagesTable.sessionId, sessionId),
      {
        orderBy: [{ column: "createdAt", direction: "desc" }],
        limit,
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async listRecentUserMessagesWithSubject(limit = 10): Promise<
    Array<{
      id: string;
      question: string;
      created_at: Date;
      subject: string | null;
    }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        m.id,
        m.content,
        m.created_at,
        s.subject_name as subject
      FROM ${asistantMessagesTable} m
      LEFT JOIN ${asistantSessionsTable} sess
        ON sess.id = m.session_id
      LEFT JOIN ${subjectsTable} s
        ON s.id = sess.subject_id
      WHERE m.role = ${AsistantMessageRole.USER}
      ORDER BY m.created_at DESC
      LIMIT ${limit};
    `);

    return result.rows.map(row => ({
      id: String((row as any).id),
      question: String((row as any).content ?? ""),
      created_at: new Date((row as any).created_at),
      subject: (row as any).subject ? String((row as any).subject) : null,
    }));
  }

  async countUserMessagesInRange(from: Date, to: Date): Promise<number> {
    const rows = await this.db
      .select({ total: count() })
      .from(asistantMessagesTable)
      .where(
        and(
          eq(asistantMessagesTable.role, AsistantMessageRole.USER),
          gte(asistantMessagesTable.createdAt, from),
          lt(asistantMessagesTable.createdAt, to)
        )
      );
    return Number(rows[0]?.total ?? 0);
  }

  /**
   * @deprecated Use avgAsistantLatencyInRange instead.
   */
  async avgAssistantLatencyInRange(from: Date, to: Date): Promise<number> {
    return this.avgAsistantLatencyInRange(from, to);
  }

  async avgAsistantLatencyInRange(from: Date, to: Date): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT AVG(latency_ms)::numeric AS avg_latency
      FROM ${asistantMessagesTable}
      WHERE role = ${AsistantMessageRole.ASSISTANT}
        AND created_at >= ${from}
        AND created_at < ${to}
        AND latency_ms IS NOT NULL;
    `);

    const avg = (result.rows[0] as any)?.avg_latency;
    if (avg === null || avg === undefined) return 0;
    return Number(avg);
  }
}
