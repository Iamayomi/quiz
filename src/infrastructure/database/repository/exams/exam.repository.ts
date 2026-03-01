import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import {
  count,
  eq,
  sql,
  inArray,
  getTableColumns,
  SQL,
  isNull,
  ilike,
  desc,
  asc,
  and,
  or,
  gte,
  lte,
} from "drizzle-orm";
import { examsTable } from "@/infrastructure/database/schema";
import { subjectsTable } from "@/infrastructure/database/schema";
import { BaseRepository } from "../../base";
import { Exam, NewExam } from "../../types/exams/exam.types";
import { ExamType, ExamStatus } from "@/common";
import { Examinations } from "@/domain/exams/entities";
import { ExamsProps, ExamListItemResponse } from "@/domain/exams/interfaces";

@Injectable()
export class ExamRepository extends BaseRepository<
  typeof examsTable,
  Exam,
  NewExam
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, examsTable);
  }

  private toEntity(row: Exam | null): Examinations | null {
    if (!row) return null;
    const props: ExamsProps = {
      id: row.id,
      title: row.title,
      description: row.description ?? null,
      exam_type: row.examType,
      subject_id: row.subjectId ?? null,
      total_questions: row.totalQuestions ?? 0,
      duration_minutes: row.durationMinutes ?? 0,
      release_date: row.releaseDate ?? undefined,
      exam_tags: row.examTags ?? [],
      total_mark: row.totalMark ?? 0,
      exam_board: row.examBoard,
      exam_difficulty: row.examDifficulty,
      pass_percentage: row.passPercentage,
      exam_audience: row.examAudience,
      status: row.status,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return Examinations.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<ExamsProps>): Partial<NewExam> {
    const update: Partial<NewExam> = {};
    if (patch.title !== undefined) update.title = patch.title;
    if (patch.description !== undefined) update.description = patch.description;
    if (patch.exam_type !== undefined) update.examType = patch.exam_type;
    if (patch.subject_id !== undefined) update.subjectId = patch.subject_id;
    if (patch.total_questions !== undefined)
      update.totalQuestions = patch.total_questions;
    if (patch.duration_minutes !== undefined)
      update.durationMinutes = patch.duration_minutes;
    if (patch.release_date !== undefined) update.releaseDate = patch.release_date;
    if (patch.exam_tags !== undefined) update.examTags = patch.exam_tags;
    if (patch.total_mark !== undefined) update.totalMark = patch.total_mark;
    if (patch.exam_board !== undefined) update.examBoard = patch.exam_board;
    if (patch.exam_difficulty !== undefined)
      update.examDifficulty = patch.exam_difficulty;
    if (patch.pass_percentage !== undefined)
      update.passPercentage = patch.pass_percentage;
    if (patch.exam_audience !== undefined)
      update.examAudience = patch.exam_audience;
    if (patch.status !== undefined) update.status = patch.status;
    return update;
  }

  async findById(id: string | number): Promise<Examinations | null> {
    return this.toEntity(await super.findById(id));
  }

  async createExam(data: NewExam): Promise<Examinations> {
    const [created] = await this.db.insert(examsTable).values(data).returning();
    return this.toEntity(created)!;
  }

  async createEntity(entity: Examinations): Promise<Examinations> {
    const row = await super.create({
      title: entity.title,
      description: entity.description ?? null,
      examType: entity.examType,
      subjectId: entity.subjectId ?? null,
      totalQuestions: entity.totalQuestions,
      durationMinutes: entity.durationMinutes,
      releaseDate: entity.releaseDate,
      examTags: entity.examTags,
      totalMark: entity.totalMark,
      examBoard: entity.examBoard,
      examDifficulty: entity.examDifficulty,
      passPercentage: entity.passPercentage,
      examAudience: entity.examAudience,
      status: entity.status,
    });
    return this.toEntity(row)!;
  }

  async updateExam(
    id: string,
    data: Partial<ExamsProps>
  ): Promise<Examinations | null> {
    const [updated] = await this.db
      .update(examsTable)
      .set({
        ...this.toUpdatePayload(data),
        updatedAt: new Date(),
      })
      .where(eq(examsTable.id, id))
      .returning();
    return this.toEntity(updated ?? null);
  }

  async updateById(
    id: string | number,
    patch: Partial<ExamsProps>
  ): Promise<Examinations | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
  /**
   * Find exams by subject ID
   */
  async findBySubjectId(subjectId: string): Promise<Examinations[]> {
    const rows = await this.db
      .select()
      .from(examsTable)
      .where(eq(examsTable.subjectId, subjectId));
    return rows.map(row => this.toEntity(row)!);
  }

  /**
   * Find exams by exact status
   */
  async findByStatus(status: ExamStatus): Promise<Examinations[]> {
    const rows = await this.db
      .select()
      .from(examsTable)
      .where(eq(examsTable.status, status));
    return rows.map(row => this.toEntity(row)!);
  }

  /**
   * Find all active (visible) exams
   * Business definition: scheduled or ongoing
   */
  async findActive(): Promise<Examinations[]> {
    const rows = await this.db
      .select()
      .from(examsTable)
      .where(
        inArray(examsTable.status, [ExamStatus.SCHEDULED, ExamStatus.ONGOING])
      );
    return rows.map(row => this.toEntity(row)!);
  }

  async countActive(): Promise<number> {
    return this.count(
      inArray(examsTable.status, [ExamStatus.SCHEDULED, ExamStatus.ONGOING])
    );
  }

  /**
   * Find ongoing exams only
   */
  async findOngoing(): Promise<Examinations[]> {
    return this.findByStatus(ExamStatus.ONGOING);
  }

  /**
   * Find exams by type
   */
  async findByType(examType: ExamType): Promise<Examinations[]> {
    const rows = await this.db
      .select()
      .from(examsTable)
      .where(eq(examsTable.examType, examType));
    return rows.map(row => this.toEntity(row)!);
  }

  /**
   * Find an exam by title
   */
  async findByTitle(title: string): Promise<Examinations | null> {
    const [exam] = await this.db
      .select()
      .from(examsTable)
      .where(eq(examsTable.title, title))
      .limit(1);
    return this.toEntity(exam ?? null);
  }

  async archiveExam(examId: string): Promise<void> {
    await this.updateById(examId, {
      status: ExamStatus.ARCHIVED,
    });
  }

  /**
   * Find exams with pagination, filters, search, sort
   */
  async findExamsWithPagination({
    page = 1,
    limit = 10,
    filters = {},
    search,
    sort = { created_at: "desc" },
  }: {
    page?: number;
    limit?: number;
    filters?: Record<string, any>;
    search?: { or: Array<Record<string, any>> };
    sort?: Record<string, "asc" | "desc">;
  }): Promise<{
    items: ExamListItemResponse[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    const conditions: SQL[] = [];
    const tableColumns = getTableColumns(examsTable);

    const toCamelKey = (key: string) =>
      key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());

    const normalizeFilterValue = (value: any) => {
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        return { value, op: "eq" } as const;
      }

      if (value.$gte !== undefined || value.$lte !== undefined) {
        return { value, op: "range" } as const;
      }

      if (value.like !== undefined) {
        return { value: value.like, op: "like" } as const;
      }

      return { value, op: "eq" } as const;
    };

    // Combine columns for search capabilities
    const searchableColumns = {
      ...tableColumns,
      subjectName: subjectsTable.subjectName,
    };

    // Apply filters
    for (const [rawKey, rawValue] of Object.entries(filters)) {
      const key = toCamelKey(rawKey);
      const column =
        searchableColumns[key as keyof typeof searchableColumns];
      if (!column) continue;

      const normalized = normalizeFilterValue(rawValue);

      if (normalized.op === "range") {
        if (normalized.value?.$gte !== undefined) {
          conditions.push(gte(column as any, normalized.value.$gte));
        }
        if (normalized.value?.$lte !== undefined) {
          conditions.push(lte(column as any, normalized.value.$lte));
        }
        continue;
      }

      if (normalized.op === "like") {
        conditions.push(ilike(column as any, String(normalized.value)));
        continue;
      }

      if (normalized.value === null) {
        conditions.push(isNull(column));
      } else {
        conditions.push(eq(column, normalized.value));
      }
    }

    // Apply search
    if (search?.or) {
      const orClauses = search.or
        .map(cond => {
          const [field, rawVal] = Object.entries(cond)[0];
          const column =
            searchableColumns[
              toCamelKey(field) as keyof typeof searchableColumns
            ];
          if (!column) return undefined;

          const value =
            typeof rawVal === "object" && rawVal !== null && "like" in rawVal
              ? (rawVal as any).like
              : rawVal;
          if (value === undefined || value === null) return undefined;
          return ilike(column as any, `%${value}%`);
        })
        .filter((clause): clause is SQL => clause !== undefined);

      if (orClauses.length > 0) {
        conditions.push(or(...orClauses));
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Count total
    const [{ count: total }] = await this.db
      .select({ count: count() })
      .from(examsTable)
      .leftJoin(subjectsTable, eq(examsTable.subjectId, subjectsTable.id))
      .where(whereClause);

    // Build query for items
    // Apply sort
    const sortClauses: SQL[] = [];
    for (const [rawKey, direction] of Object.entries(sort)) {
      const key = toCamelKey(rawKey);
      const column = tableColumns[key as keyof typeof tableColumns];
      if (column) {
        sortClauses.push(direction === "asc" ? asc(column) : desc(column));
      }
    }

    const baseQuery = this.db
      .select({
        ...tableColumns,
        subject_name: subjectsTable.subjectName,
      })
      .from(examsTable)
      .leftJoin(subjectsTable, eq(examsTable.subjectId, subjectsTable.id))
      .where(whereClause);

    const query =
      sortClauses.length > 0 ? baseQuery.orderBy(...sortClauses) : baseQuery;

    // Pagination
    const offset = (page - 1) * limit;

    const items = await query.limit(limit).offset(offset).execute();

    return {
      items: items.map(row => {
        const entity = this.toEntity(row as Exam);
        if (!entity) {
          return row as unknown as ExamListItemResponse;
        }
        return {
          ...(entity.toJSON() as ExamListItemResponse),
          subject_name: (row as any).subject_name ?? null,
        };
      }),
      total: Number(total),
      page,
      limit,
      totalPages: Math.ceil(Number(total) / limit),
      hasNext: page * limit < Number(total),
      hasPrev: page > 1,
    };
  }

  /**
   * Exam statistics (status-aware)
   */
  async getStats() {
    const [stats] = await this.db
      .select({
        total: count(),

        byStatus: sql<Record<ExamStatus, number>>`
          jsonb_object_agg(
            ${examsTable.status},
            status_count
          )
          FROM (
            SELECT
              ${examsTable.status},
              COUNT(*) AS status_count
            FROM ${examsTable}
            GROUP BY ${examsTable.status}
          ) AS status_counts
        `,

        byType: sql<Record<ExamType, number>>`
          jsonb_object_agg(
            ${examsTable.examType},
            type_count
          )
          FROM (
            SELECT
              ${examsTable.examType},
              COUNT(*) AS type_count
            FROM ${examsTable}
            GROUP BY ${examsTable.examType}
          ) AS type_counts
        `,
      })
      .from(examsTable);

    return stats;
  }
}
