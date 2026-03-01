import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { BaseRepository } from "../../base";
import { asistantKbEntriesTable, usersTable } from "@/infrastructure/database/schema";
import { AsistantKbEntry, NewAsistantKbEntry } from "@/infrastructure/database/types/asistant";
import { AsistantKbEntryEntity } from "@/domain/asistant/entities";
import { AsistantKbEntryProps } from "@/domain/asistant/interfaces";
import { eq, sql } from "drizzle-orm";

@Injectable()
export class AsistantKbEntryRepository extends BaseRepository<
  typeof asistantKbEntriesTable,
  AsistantKbEntry,
  NewAsistantKbEntry
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, asistantKbEntriesTable);
  }

  private toEntity(row: AsistantKbEntry | null): AsistantKbEntryEntity | null {
    if (!row) return null;
    const props: AsistantKbEntryProps = {
      id: row.id,
      subject_id: row.subjectId,
      created_by: row.createdBy ?? null,
      title: row.title,
      content: row.content,
      tags: row.tags ?? [],
      source: row.source ?? null,
      status: row.status,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return AsistantKbEntryEntity.fromPersistence(props);
  }

  async createEntity(entity: AsistantKbEntryEntity): Promise<AsistantKbEntryEntity> {
    const row = await super.create({
      subjectId: entity.subjectId,
      createdBy: entity.createdBy ?? null,
      title: entity.title,
      content: entity.content,
      tags: entity.tags ?? [],
      source: entity.source ?? null,
      status: entity.status,
    });
    return this.toEntity(row)!;
  }

  async listRecent(limit = 10): Promise<AsistantKbEntryEntity[]> {
    const rows = await this.findMany(undefined, {
      orderBy: [{ column: "createdAt", direction: "desc" }],
      limit,
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async countAll(): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT COUNT(*)::int AS total FROM ${asistantKbEntriesTable};
    `);
    return Number((result.rows[0] as any)?.total ?? 0);
  }

  async listTopContributors(limit = 5): Promise<
    Array<{ user_id: string; full_name: string; total_entries: number }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        u.id as user_id,
        u.full_name as full_name,
        COUNT(e.id)::int AS total_entries
      FROM ${asistantKbEntriesTable} e
      JOIN ${usersTable} u
        ON u.id = e.created_by
      WHERE e.created_by IS NOT NULL
      GROUP BY u.id, u.full_name
      ORDER BY total_entries DESC
      LIMIT ${limit};
    `);

    return result.rows.map(row => ({
      user_id: String((row as any).user_id),
      full_name: String((row as any).full_name ?? ""),
      total_entries: Number((row as any).total_entries ?? 0),
    }));
  }

  async listBySubjectId(subjectId: string, limit = 50): Promise<AsistantKbEntryEntity[]> {
    const rows = await this.findMany(eq(asistantKbEntriesTable.subjectId, subjectId), {
      orderBy: [{ column: "createdAt", direction: "desc" }],
      limit,
    });
    return rows.map(row => this.toEntity(row)!);
  }
}
