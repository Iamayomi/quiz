// src/repositories/base.repository.ts
import { Injectable, Logger } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  InferInsertModel,
  InferSelectModel,
  SQL,
  and,
  asc,
  desc,
  eq,
  inArray,
  sql,
  isNull,
  ilike,
  count,
  avg,
  sum,
  max,
  min,
  or,
  type Placeholder,
} from 'drizzle-orm';
import { PgTable, PgTableWithColumns } from 'drizzle-orm/pg-core';

export type OrderBy<T> = { column: keyof T; direction: 'asc' | 'desc' }[];

export interface PaginateResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface CursorPaginateResult<T> {
  items: T[];
  hasNext: boolean;
  nextCursor?: string | number;
  endCursor?: string | number;
}

@Injectable()
export class BaseRepository<
  TTable extends PgTableWithColumns<any>,
  TSelect = InferSelectModel<TTable>,
  TInsert = InferInsertModel<TTable>,
> {
  private readonly logger = new Logger(BaseRepository.name);

  constructor(
    protected readonly db: NodePgDatabase<Record<string, unknown>>,
    protected readonly table: TTable,
    protected readonly tableName: string = (table as any)._?.name ?? 'unknown',
  ) {}

  // ===================== AUDIT & SOFT DELETE =====================
  private withAudit(data: Partial<TInsert>): Partial<TInsert> {
    const now = new Date();
    const result = { ...data } as any;

    if ('updatedAt' in this.table) {
      result.updatedAt = now;
    }
    if ('createdAt' in this.table && !('id' in data)) {
      result.createdAt = now;
    }

    return result;
  }

  private activeFilter(): SQL | undefined {
    const conditions: SQL[] = [];

    if ('deletedAt' in this.table) {
      conditions.push(isNull((this.table as any).deletedAt));
    }
    if ('isActive' in this.table) {
      conditions.push(eq((this.table as any).isActive, true));
    }

    return conditions.length > 0 ? and(...conditions) : undefined;
  }

  // ===================== CORE CRUD =====================
  async findById(id: number | string): Promise<TSelect | null> {
    const rows = await this.db
      .select()
      .from(this.table as PgTableWithColumns<any>)
      .where(and(eq((this.table as any).id, id), this.activeFilter()))
      .limit(1);

    return rows[0] ?? null;
  }

  async findOne(where: SQL): Promise<TSelect | null> {
    const rows = await this.db
      .select()
      .from(this.table as PgTableWithColumns<any>)
      .where(and(where, this.activeFilter()))
      .limit(1);

    return rows[0] ?? null;
  }

  async findMany(
    where?: SQL,
    options?: {
      orderBy?: OrderBy<TSelect>;
      limit?: number;
      offset?: number;
    },
  ): Promise<TSelect[]> {
    let query: any = this.db.select().from(this.table as PgTableWithColumns<any>);

    const filter = and(where, this.activeFilter());
    if (filter) query = query.where(filter);

    if (options?.orderBy?.length) {
      const orders = options.orderBy.map(({ column, direction }) => {
        const col = (this.table as any)[column];
        return direction === 'asc' ? asc(col) : desc(col);
      });
      query = query.orderBy(...orders);
    }

    if (options?.limit !== undefined) query = query.limit(options.limit);
    if (options?.offset !== undefined) query = query.offset(options.offset);

    return query;
  }

  async create(data: TInsert): Promise<TSelect> {
    const audited = this.withAudit(data);
    const rows = await this.db
      .insert(this.table)
      .values(audited as TInsert)
      .returning();

    return (rows as unknown as TSelect[])[0];
  }

  async createMany(data: TInsert[]): Promise<TSelect[]> {
    if (data.length === 0) return [];
    const audited = data.map((d) => this.withAudit(d));
    const rows = await this.db.insert(this.table).values(audited as TInsert[]).returning();
    return rows as unknown as TSelect[];
  }

  async updateById(id: number | string, data: Partial<TInsert>): Promise<TSelect | null> {
    const audited = this.withAudit(data);
    const rows = await this.db
      .update(this.table)
      .set(audited)
      .where(and(eq((this.table as any).id, id), this.activeFilter()))
      .returning();

    return (rows as unknown as TSelect[])[0] ?? null;
  }

  async updateWhere(where: SQL, data: Partial<TInsert>): Promise<TSelect[]> {
    const audited = this.withAudit(data);
    const rows = await this.db
      .update(this.table)
      .set(audited)
      .where(and(where, this.activeFilter()))
      .returning();
    
    return rows as unknown as TSelect[];
  }

  async upsert(
    data: TInsert & { id?: number | string },
    conflictTarget: keyof TSelect | (keyof TSelect)[] = 'id' as keyof TSelect,
  ): Promise<TSelect> {
    const audited = this.withAudit(data);
    const target = Array.isArray(conflictTarget)
      ? conflictTarget.map((c) => (this.table as any)[c])
      : (this.table as any)[conflictTarget];

    const rows = await this.db
      .insert(this.table)
      .values(audited as TInsert)
      .onConflictDoUpdate({
        target,
        set: audited,
      })
      .returning();

    return (rows as unknown as TSelect[])[0];
  }

  async softDelete(id: number | string): Promise<TSelect | null> {
    const updates: Partial<TInsert> = {} as any;
    if ('deletedAt' in this.table) (updates as any).deletedAt = new Date();
    if ('isActive' in this.table) (updates as any).isActive = false;

    return this.updateById(id, updates);
  }

  async hardDelete(id: number | string): Promise<TSelect | null> {
    const rows = await this.db
      .delete(this.table)
      .where(eq((this.table as any).id, id))
      .returning();

    return (rows as unknown as TSelect[])[0] ?? null;
  }

  async restore(id: number | string): Promise<TSelect | null> {
    const updates: Partial<TInsert> = {} as any;
    if ('deletedAt' in this.table) (updates as any).deletedAt = null;
    if ('isActive' in this.table) (updates as any).isActive = true;

    return this.updateById(id, updates);
  }

  // ===================== PAGINATION =====================
  async paginate(options: {
    page?: number;
    limit?: number;
    where?: SQL;
    orderBy?: OrderBy<TSelect>;
  } = {}): Promise<PaginateResult<TSelect>> {
    const page = options.page ?? 1;
    const limit = options.limit ?? 20;
    const offset = (page - 1) * limit;

    const orderBy = options.orderBy ?? [{ column: 'id' as keyof TSelect, direction: 'desc' }];

    const orders = orderBy.map(({ column, direction }) => {
      const col = (this.table as any)[column];
      return direction === 'asc' ? asc(col) : desc(col);
    });

    const [items, countResult] = await Promise.all([
      this.db
        .select()
        .from(this.table as PgTableWithColumns<any>)
        .where(and(options.where, this.activeFilter()))
        .orderBy(...orders)
        .limit(limit)
        .offset(offset),

      this.db
        .select({ total: count() })
        .from(this.table as PgTableWithColumns<any>)
        .where(and(options.where, this.activeFilter())),
    ]);

    const total = Number(countResult[0]?.total ?? 0);
    const totalPages = Math.ceil(total / limit);

    return {
      items,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  async cursorPaginate(options: {
    limit: number;
    cursor?: string | number;
    where?: SQL;
    orderBy?: OrderBy<TSelect>;
    cursorColumn?: keyof TSelect;
  }): Promise<CursorPaginateResult<TSelect>> {
    const {
      limit,
      cursor,
      where,
      orderBy = [{ column: 'id' as keyof TSelect, direction: 'desc' }],
      cursorColumn = 'id' as keyof TSelect,
    } = options;

    const orders = orderBy.map(({ column, direction }) => {
      const col = (this.table as any)[column];
      return direction === 'asc' ? asc(col) : desc(col);
    });

    let query: any = this.db.select().from(this.table as PgTableWithColumns<any>);

    const filter = and(where, this.activeFilter());
    if (filter) query = query.where(filter);

    if (cursor !== undefined) {
      const op = orderBy[0].direction === 'desc' ? sql`<` : sql`>`;
      query = query.where(sql`${(this.table as any)[cursorColumn]} ${op} ${cursor}`);
    }

    query = query.orderBy(...orders).limit(limit + 1);

    const items = await query;
    const hasNext = items.length > limit;
    if (hasNext) items.pop();

    const nextCursor = items.length > 0 ? (items[items.length - 1] as any)[cursorColumn] : undefined;
    const endCursor = items.length > 0 ? (items[items.length - 1] as any)[cursorColumn] : undefined;

    return { items, hasNext, nextCursor, endCursor };
  }

  // ===================== SEARCH =====================
  async searchText(search: string, fields: (keyof TSelect)[]): Promise<TSelect[]> {
    const conditions = fields.map((field) =>
      ilike((this.table as any)[field], `%${search}%`),
    );
    return this.findMany(or(...conditions));
  }

  async fullTextSearch(query: string, fields: (keyof TSelect)[]): Promise<TSelect[]> {
    const vectorParts = fields.map((f) => sql`${(this.table as any)[f]}::text`);
    const vector = vectorParts.length > 1
      ? sql.join(vectorParts, sql` || ' ' || `)
      : vectorParts[0] ?? sql``;

    const tsquery = sql`plainto_tsquery('english', ${query})`;
    const tsvector = sql`to_tsvector('english', ${vector})`;

    return this.db
      .select()
      .from(this.table as PgTableWithColumns<any>)
      .where(sql`${tsvector} @@ ${tsquery}`)
      .orderBy(sql`ts_rank(${tsvector}, ${tsquery}) DESC`);
  }

  async fuzzySearch(field: keyof TSelect, value: string, threshold = 0.3): Promise<TSelect[]> {
    const col = (this.table as any)[field];
    return this.db
      .select()
      .from(this.table as PgTableWithColumns<any>)
      .where(sql`similarity(${col}, ${value}) > ${threshold}`)
      .orderBy(sql`similarity(${col}, ${value}) DESC`);
  }

  // ===================== JSONB =====================
  jsonContains(field: keyof TSelect, value: any): Promise<TSelect[]> {
    return this.findMany(sql`${(this.table as any)[field]} @> ${value}::jsonb`);
  }

  jsonPathEquals(field: keyof TSelect, path: string[], value: any): Promise<TSelect[]> {
    return this.findMany(sql`${(this.table as any)[field]} #>> ${`{${path.join(',')}}`} = ${value}`);
  }

  // ===================== AGGREGATIONS =====================
  async count(where?: SQL): Promise<number> {
    const result = await this.db
      .select({ value: count() })
      .from(this.table as PgTableWithColumns<any>)
      .where(and(where, this.activeFilter()));

    return Number(result[0]?.value ?? 0);
  }

  async exists(where: SQL): Promise<boolean> {
    return (await this.count(where)) > 0;
  }

  // ===================== TRANSACTION =====================
  async transaction<R>(cb: (tx: NodePgDatabase<Record<string, unknown>>) => Promise<R>): Promise<R> {
    return this.db.transaction(cb);
  }
}