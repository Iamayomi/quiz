import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { BaseRepository } from "../../base";
import { asistantKbSubjectsTable, asistantKbEntriesTable } from "@/infrastructure/database/schema";
import { AsistantKbSubject, NewAsistantKbSubject } from "@/infrastructure/database/types/asistant";
import { AsistantKbSubjectEntity } from "@/domain/asistant/entities";
import { AsistantKbSubjectProps } from "@/domain/asistant/interfaces";
import { eq, sql } from "drizzle-orm";

@Injectable()
export class AsistantKbSubjectRepository extends BaseRepository<
  typeof asistantKbSubjectsTable,
  AsistantKbSubject,
  NewAsistantKbSubject
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, asistantKbSubjectsTable);
  }

  private toEntity(row: AsistantKbSubject | null): AsistantKbSubjectEntity | null {
    if (!row) return null;
    const props: AsistantKbSubjectProps = {
      id: row.id,
      name: row.name,
      slug: row.slug,
      icon: row.icon ?? null,
      description: row.description ?? null,
      is_active: row.isActive ?? true,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return AsistantKbSubjectEntity.fromPersistence(props);
  }

  async listActive(): Promise<AsistantKbSubjectEntity[]> {
    const rows = await this.findMany(eq(asistantKbSubjectsTable.isActive, true), {
      orderBy: [{ column: "name", direction: "asc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async listWithEntryCounts(): Promise<
    Array<{ subject: AsistantKbSubjectEntity; entry_count: number }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        s.*,
        COUNT(e.id)::int AS entry_count
      FROM ${asistantKbSubjectsTable} s
      LEFT JOIN ${asistantKbEntriesTable} e
        ON e.subject_id = s.id
      WHERE s.is_active = true
      GROUP BY s.id
      ORDER BY s.name ASC;
    `);

    return result.rows.map(row => ({
      subject: this.toEntity(row as any)!,
      entry_count: Number((row as any).entry_count ?? 0),
    }));
  }
}
