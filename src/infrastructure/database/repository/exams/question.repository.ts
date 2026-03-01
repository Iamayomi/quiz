import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import {
  eq,
  and,
  count,
  getTableColumns,
  SQL,
  isNull,
  ilike,
  desc,
  asc,
  or,
  sql,
} from "drizzle-orm";
import { questionsTable } from "@/infrastructure/database/schema";
import { examsTable } from "@/infrastructure/database/schema";
import { subjectsTable } from "@/infrastructure/database/schema";
import { BaseRepository } from "../../base";
import { Question, NewQuestion } from "../../types/questions/question.types";
import { Question as QuestionEntity } from "@/domain/questions/entities";
import {
  QuestionProps,
  QuestionWithOptionsResponse,
} from "@/domain/questions/interfaces";
import { QuestionType } from "@/common";

@Injectable()
export class QuestionRepository extends BaseRepository<
  typeof questionsTable,
  Question,
  NewQuestion
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, questionsTable);
  }

  private toEntity(row: Question | null): QuestionEntity | null {
    if (!row) return null;
    const props: QuestionProps = {
      id: row.id,
      exam_id: row.examId ?? null,
      subject_id: row.subjectId ?? null,
      content: row.content,
      question_type: (row as any).question_type ?? (row as any).questionType,
      meta: row.meta ?? {},
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return QuestionEntity.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<QuestionProps>): Partial<NewQuestion> {
    const update: Partial<NewQuestion> = {};
    if (patch.exam_id !== undefined) update.examId = patch.exam_id;
    if (patch.subject_id !== undefined) update.subjectId = patch.subject_id;
    if (patch.content !== undefined) update.content = patch.content;
    if (patch.question_type !== undefined)
      (update as any).question_type = patch.question_type;
    if (patch.meta !== undefined) update.meta = patch.meta;
    return update;
  }

  async findById(id: string | number): Promise<QuestionEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async createEntity(entity: QuestionEntity): Promise<QuestionEntity> {
    const row = await super.create({
      examId: entity.examId ?? null,
      subjectId: entity.subjectId ?? null,
      content: entity.content,
      question_type: entity.questionType as any,
      meta: entity.meta ?? {},
    } as any);
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<QuestionProps>
  ): Promise<QuestionEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  /**
   * Find questions by exam ID
   */
  async findByExamId(examId: string): Promise<QuestionEntity[]> {
    const rows = await this.db
      .select()
      .from(questionsTable)
      .where(eq(questionsTable.examId, examId));
    return rows.map(row => this.toEntity(row)!);
  }

  /**
   * Count questions by exam ID
   */
  async countByExamId(examId: string): Promise<number> {
    const [result] = await this.db
      .select({ count: count() })
      .from(questionsTable)
      .where(eq(questionsTable.examId, examId));
    return Number(result.count);
  }

  /**
   * Find questions by subject ID
   */
  async findBySubjectId(subjectId: string): Promise<QuestionEntity[]> {
    const rows = await this.db
      .select()
      .from(questionsTable)
      .where(eq(questionsTable.subjectId, subjectId));
    return rows.map(row => this.toEntity(row)!);
  }

  /**
   * Find all questions with filters and pagination
   */
  async findAll(filters: {
    exam_id?: string;
    subject_id?: string;
    type?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: QuestionEntity[]; total: number }> {
    const conditions = [];

    if (filters.exam_id) {
      conditions.push(eq(questionsTable.examId, filters.exam_id));
    }
    if (filters.subject_id) {
      conditions.push(eq(questionsTable.subjectId, filters.subject_id));
    }
    if (filters.type) {
      conditions.push(
        eq(questionsTable.question_type, filters.type as QuestionType)
      );
    }

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    const [totalResult] = await this.db
      .select({ count: count() })
      .from(questionsTable)
      .where(and(...conditions));

    const data = await this.db
      .select()
      .from(questionsTable)
      .where(and(...conditions))
      .limit(limit)
      .offset(offset);

    return {
      data: data.map(row => this.toEntity(row)!),
      total: Number(totalResult.count),
    };
  }

  /**
   * Find questions with pagination, filters, search, sort
   */
  async findQuestionsWithPagination({
    page = 1,
    limit = 10,
    filters = {},
    search,
    sort = { createdAt: "desc" },
  }: {
    page?: number;
    limit?: number;
    filters?: Record<string, any>;
    search?: { or: Array<Record<string, any>> };
    sort?: Record<string, "asc" | "desc">;
  }): Promise<{
    items: QuestionWithOptionsResponse[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    const conditions: SQL[] = [];
    const tableColumns = getTableColumns(questionsTable);

    const toCamelKey = (key: string) =>
      key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());

    const searchableColumns = {
      ...tableColumns,
      examTitle: examsTable.title,
      subjectName: subjectsTable.subjectName,
    };

    // Apply filters
    for (const [rawKey, value] of Object.entries(filters)) {
      const column =
        (searchableColumns[rawKey as keyof typeof searchableColumns] ??
          searchableColumns[
            toCamelKey(rawKey) as keyof typeof searchableColumns
          ]) as any;
      if (!column) continue;
      if (value === null) {
        conditions.push(isNull(column));
      } else {
        conditions.push(eq(column, value));
      }
    }

    // Apply search
    if (search?.or) {
      const orClauses = search.or
        .map(cond => {
          const [field, val] = Object.entries(cond)[0];
          if (field === "content") {
            // content is jsonb, searching in content->>'text'
            return sql`${questionsTable.content}->>'text' ilike ${`%${val}%`}`;
          }
          const column =
            (searchableColumns[field as keyof typeof searchableColumns] ??
              searchableColumns[
                toCamelKey(field) as keyof typeof searchableColumns
              ]) as any;
          if (column) {
            return ilike(column as any, `%${val}%`);
          }
          return undefined;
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
      .from(questionsTable)
      .leftJoin(examsTable, eq(questionsTable.examId, examsTable.id))
      .leftJoin(subjectsTable, eq(questionsTable.subjectId, subjectsTable.id))
      .where(whereClause);

    // Apply sort
    const sortClauses: SQL[] = [];
    for (const [rawKey, direction] of Object.entries(sort)) {
      const column =
        (tableColumns[rawKey as keyof typeof tableColumns] ??
          tableColumns[toCamelKey(rawKey) as keyof typeof tableColumns]) as any;
      if (column) {
        sortClauses.push(direction === "asc" ? asc(column) : desc(column));
      }
    }

    const baseQuery = this.db
      .select({
        ...tableColumns,
        exam_title: examsTable.title,
        subject_name: subjectsTable.subjectName,
      })
      .from(questionsTable)
      .leftJoin(examsTable, eq(questionsTable.examId, examsTable.id))
      .leftJoin(subjectsTable, eq(questionsTable.subjectId, subjectsTable.id))
      .where(whereClause);

    const query =
      sortClauses.length > 0 ? baseQuery.orderBy(...sortClauses) : baseQuery;

    const offset = (page - 1) * limit;
    const items = await query.limit(limit).offset(offset).execute();

    return {
      items: items.map(row => {
        const entity = this.toEntity(row as Question);
        if (!entity) {
          return row as unknown as QuestionWithOptionsResponse;
        }
        return {
          ...(entity.toJSON() as QuestionWithOptionsResponse),
          exam_title: (row as any).exam_title ?? null,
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
}
