import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { SQL, and, eq, sql } from "drizzle-orm";
import { BaseRepository } from "../../base";
import { examSessionsTable } from "@/infrastructure/database/schema";
import {
  ExamSession,
  NewExamSession,
} from "../../types/exam-sessions/exam-session.types";
import { ExamSessionStatus } from "@/common";
import { ExamSession as ExamSessionEntity } from "@/domain/exam-sessions/entities";
import { ExamSessionProps } from "@/domain/exam-sessions/interfaces";

@Injectable()
export class ExamSessionRepository extends BaseRepository<
  typeof examSessionsTable,
  ExamSession,
  NewExamSession
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, examSessionsTable);
  }

  private toEntity(row: ExamSession | null): ExamSessionEntity | null {
    if (!row) return null;
    const scoreValue =
      row.score === null || row.score === undefined ? null : Number(row.score);
    const props: ExamSessionProps = {
      id: row.id,
      user_id: row.userId,
      exam_id: row.examId ?? null,
      started_at: row.startedAt,
      finished_at: row.finishedAt ?? null,
      duration_seconds: row.durationSeconds ?? 0,
      status: row.status,
      score: scoreValue,
      progress: row.progress ?? {},
      created_at: row.createdAt,
    };
    return ExamSessionEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<ExamSessionProps>
  ): Partial<NewExamSession> {
    const update: Partial<NewExamSession> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.exam_id !== undefined) update.examId = patch.exam_id;
    if (patch.started_at !== undefined) update.startedAt = patch.started_at;
    if (patch.finished_at !== undefined) update.finishedAt = patch.finished_at;
    if (patch.duration_seconds !== undefined)
      update.durationSeconds = patch.duration_seconds;
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.score !== undefined) update.score = patch.score as any;
    if (patch.progress !== undefined) update.progress = patch.progress;
    return update;
  }

  async findById(id: string | number): Promise<ExamSessionEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByUserId(userId: string): Promise<ExamSessionEntity[]> {
    const rows = await this.findMany(eq(examSessionsTable.userId, userId));
    return rows.map(row => this.toEntity(row)!);
  }

  async findByExamId(examId: string): Promise<ExamSessionEntity[]> {
    const rows = await this.findMany(eq(examSessionsTable.examId, examId));
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: ExamSessionEntity): Promise<ExamSessionEntity> {
    const row = await super.create({
      userId: entity.userId,
      examId: entity.examId ?? null,
      startedAt: entity.startedAt,
      finishedAt: entity.finishedAt ?? null,
      durationSeconds: entity.durationSeconds,
      status: entity.status,
      score: (entity.score ?? 0) as any,
      progress: entity.progress ?? {},
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<ExamSessionProps>
  ): Promise<ExamSessionEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async paginateByFilters(params: {
    user_id?: string;
    exam_id?: string;
    status?: ExamSessionStatus;
    page?: number;
    limit?: number;
  }) {
    const conditions: SQL[] = [];
    if (params.user_id) {
      conditions.push(eq(examSessionsTable.userId, params.user_id));
    }
    if (params.exam_id) {
      conditions.push(eq(examSessionsTable.examId, params.exam_id));
    }
    if (params.status) {
      conditions.push(eq(examSessionsTable.status, params.status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const result = await super.paginate({
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      where: whereClause,
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });

    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }

  async getUserPerformanceStats(userId: string): Promise<{
    tests_taken: number;
    avg_score_percent: number;
    overall_progress_percent: number;
  }> {
    const result = await this.db.execute(sql`
      SELECT
        COUNT(*) FILTER (WHERE status = ${ExamSessionStatus.COMPLETED})::int as tests_taken,
        COALESCE(AVG(score) FILTER (WHERE status = ${ExamSessionStatus.COMPLETED}), 0) as avg_score,
        COALESCE(SUM(COALESCE((progress->>'answered')::int, 0)), 0)::int as answered,
        COALESCE(SUM(COALESCE((progress->>'total')::int, 0)), 0)::int as total
      FROM "exam_sessions"
      WHERE "user_id" = ${userId};
    `);

    const row = (result.rows[0] ?? {}) as Record<string, any>;
    const testsTaken = Number(row.tests_taken ?? 0);
    const avgScore = Number(row.avg_score ?? 0);
    const answered = Number(row.answered ?? 0);
    const total = Number(row.total ?? 0);
    const overallProgress = total > 0 ? (answered / total) * 100 : 0;

    return {
      tests_taken: testsTaken,
      avg_score_percent: Number(avgScore.toFixed(2)),
      overall_progress_percent: Number(overallProgress.toFixed(2)),
    };
  }

  async getUserActivityDays(userId: string, limit = 90): Promise<string[]> {
    const result = await this.db.execute(sql`
      SELECT DISTINCT (started_at::date) as day
      FROM "exam_sessions"
      WHERE "user_id" = ${userId}
      ORDER BY day DESC
      LIMIT ${limit};
    `);

    return result.rows.map(row => String((row as any).day));
  }

  async countCompleted(): Promise<number> {
    return this.count(
      eq(examSessionsTable.status, ExamSessionStatus.COMPLETED)
    );
  }

  async getCompletionRatePercent(): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT
        COUNT(*)::int as total,
        COUNT(*) FILTER (WHERE status = ${ExamSessionStatus.COMPLETED})::int as completed
      FROM "exam_sessions";
    `);

    const row = (result.rows[0] ?? {}) as Record<string, any>;
    const total = Number(row.total ?? 0);
    const completed = Number(row.completed ?? 0);

    if (!total) return 0;
    return Number(((completed / total) * 100).toFixed(2));
  }

  async getUserSubjectOverview(userId: string): Promise<
    Array<{
      subject_id: string;
      subject_name: string;
      tests_taken: number;
      avg_score_percent: number;
      overall_progress_percent: number;
    }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        s.id as subject_id,
        s.subject_name as subject_name,
        COUNT(*) FILTER (WHERE es.status = ${ExamSessionStatus.COMPLETED})::int as tests_taken,
        COALESCE(AVG(es.score) FILTER (WHERE es.status = ${ExamSessionStatus.COMPLETED}), 0) as avg_score,
        COALESCE(SUM(COALESCE((es.progress->>'answered')::int, 0)), 0)::int as answered,
        COALESCE(SUM(COALESCE((es.progress->>'total')::int, 0)), 0)::int as total
      FROM "exam_sessions" es
      LEFT JOIN "examinations" e ON es.exam_id = e.id
      LEFT JOIN "subjects" s ON e.subject_id = s.id
      WHERE es.user_id = ${userId}
        AND s.id IS NOT NULL
      GROUP BY s.id, s.subject_name
      ORDER BY s.subject_name ASC;
    `);

    return result.rows.map(row => {
      const answered = Number((row as any).answered ?? 0);
      const total = Number((row as any).total ?? 0);
      const overallProgress = total > 0 ? (answered / total) * 100 : 0;

      return {
        subject_id: String((row as any).subject_id),
        subject_name: String((row as any).subject_name ?? ""),
        tests_taken: Number((row as any).tests_taken ?? 0),
        avg_score_percent: Number(
          Number((row as any).avg_score ?? 0).toFixed(2)
        ),
        overall_progress_percent: Number(overallProgress.toFixed(2)),
      };
    });
  }
}
