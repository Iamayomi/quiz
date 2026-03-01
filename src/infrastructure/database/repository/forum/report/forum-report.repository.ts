import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq, sql } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumReportsTable } from "@/infrastructure/database/schema";
import { ForumReport, NewForumReport } from "@/infrastructure/database/types";
import { ForumReportStatus } from "@/common";
import { ForumReport as ForumReportEntity } from "@/domain/forum-reports/entities/forum-report.entity";
import { ForumReportProps } from "@/domain/forum-reports/interfaces/forum-report.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumReportRepository extends BaseRepository<
  typeof forumReportsTable,
  ForumReport,
  NewForumReport
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumReportsTable);
  }

  private toEntity(row: ForumReport | null): ForumReportEntity | null {
    if (!row) return null;
    const props: ForumReportProps = {
      id: row.id,
      reported_by: row.reportedBy,
      post_id: row.postId,
      reason: row.reason,
      status: row.status,
      resolved_by: row.resolvedBy,
      resolved_at: row.resolvedAt,
      created_at: row.createdAt,
    };
    return ForumReportEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<ForumReportProps>
  ): Partial<NewForumReport> {
    const update: Partial<NewForumReport> = {};
    if (patch.reported_by !== undefined) update.reportedBy = patch.reported_by;
    if (patch.post_id !== undefined) update.postId = patch.post_id;
    if (patch.reason !== undefined) update.reason = patch.reason;
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.resolved_by !== undefined) update.resolvedBy = patch.resolved_by;
    if (patch.resolved_at !== undefined) update.resolvedAt = patch.resolved_at;
    return update;
  }

  async findById(id: string | number): Promise<ForumReportEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async createEntity(entity: ForumReportEntity): Promise<ForumReportEntity> {
    const row = await super.create({
      reportedBy: entity.reportedBy,
      postId: entity.postId,
      reason: entity.reason,
      status: entity.status,
      resolvedBy: entity.resolvedBy ?? null,
      resolvedAt: entity.resolvedAt ?? null,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<ForumReportProps>
  ): Promise<ForumReportEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async updateStatus(
    id: string,
    status: ForumReportStatus
  ): Promise<ForumReportEntity | null> {
    const rows = await this.db
      .update(forumReportsTable)
      .set({ status })
      .where(eq(forumReportsTable.id, id))
      .returning();

    return this.toEntity((rows[0] ?? null) as ForumReport | null);
  }

  async resolveReport(
    id: string,
    resolvedBy: string
  ): Promise<ForumReportEntity | null> {
    const rows = await this.db
      .update(forumReportsTable)
      .set({
        status: ForumReportStatus.RESOLVED,
        resolvedBy,
        resolvedAt: new Date(),
      })
      .where(eq(forumReportsTable.id, id))
      .returning();

    return this.toEntity((rows[0] ?? null) as ForumReport | null);
  }

  async countResolved(): Promise<number> {
    return this.count(eq(forumReportsTable.status, ForumReportStatus.RESOLVED));
  }

  async countByStatus(status: ForumReportStatus): Promise<number> {
    return this.count(eq(forumReportsTable.status, status));
  }

  async paginateByStatus(status?: ForumReportStatus, page = 1, limit = 20) {
    const where = status ? eq(forumReportsTable.status, status) : undefined;

    const result = await super.paginate({
      page,
      limit,
      where,
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }

  async countActiveModerators(days = 7): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT COUNT(DISTINCT r.resolved_by)::int AS count
      FROM "reports" r
      WHERE r.status = ${ForumReportStatus.RESOLVED}
        AND r.resolved_by IS NOT NULL
        AND r.resolved_at >= (NOW() - (${days} * INTERVAL '1 day'))
    `);

    return Number((result.rows[0] as any)?.count ?? 0);
  }

  async getAvgResolutionTimeSeconds(): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT COALESCE(
        AVG(EXTRACT(EPOCH FROM (r.resolved_at - r.created_at))),
        0
      )::float AS avg_seconds
      FROM "reports" r
      WHERE r.status = ${ForumReportStatus.RESOLVED}
        AND r.resolved_at IS NOT NULL
    `);

    return Number((result.rows[0] as any)?.avg_seconds ?? 0);
  }
}
