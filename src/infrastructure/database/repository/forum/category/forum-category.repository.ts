import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq, ilike, or, sql } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumCategoriesTable } from "@/infrastructure/database/schema";
import {
  ForumCategory,
  NewForumCategory,
} from "@/infrastructure/database/types";
import { ForumCategory as ForumCategoryEntity } from "@/domain/forum-categories/entities/forum-category.entity";
import { ForumCategoryProps } from "@/domain/forum-categories/interface/category.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumCategoryRepository extends BaseRepository<
  typeof forumCategoriesTable,
  ForumCategory,
  NewForumCategory
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumCategoriesTable);
  }

  private toEntity(row: ForumCategory | null): ForumCategoryEntity | null {
    if (!row) return null;
    const props: ForumCategoryProps = {
      id: row.id,
      name: row.name,
      description: row.description,
      slug: row.slug,
      created_at: row.createdAt,
    };
    return ForumCategoryEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<ForumCategoryProps>
  ): Partial<NewForumCategory> {
    const update: Partial<NewForumCategory> = {};
    if (patch.name !== undefined) update.name = patch.name;
    if (patch.description !== undefined) update.description = patch.description;
    if (patch.slug !== undefined) update.slug = patch.slug;
    return update;
  }

  async findById(id: string | number): Promise<ForumCategoryEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findBySlug(slug: string): Promise<ForumCategoryEntity | null> {
    return this.toEntity(await super.findOne(eq(forumCategoriesTable.slug, slug)));
  }

  async findByName(name: string): Promise<ForumCategoryEntity | null> {
    return this.toEntity(await super.findOne(eq(forumCategoriesTable.name, name)));
  }

  async createEntity(entity: ForumCategoryEntity): Promise<ForumCategoryEntity> {
    const row = await super.create({
      name: entity.name,
      description: entity.description,
      slug: entity.slug,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<ForumCategoryProps>
  ): Promise<ForumCategoryEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async listCategoryStats(): Promise<
    Array<{
      id: string;
      name: string | null;
      slug: string | null;
      threads_count: number;
      posts_count: number;
    }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        c.id,
        c.name,
        c.slug,
        COALESCE(COUNT(DISTINCT t.id), 0)::int AS threads_count,
        COALESCE(COUNT(p.id), 0)::int AS posts_count
      FROM "categories" c
      LEFT JOIN "threads" t ON t.category_id = c.id
      LEFT JOIN "posts" p ON p.thread_id = t.id
      GROUP BY c.id, c.name, c.slug
      ORDER BY c.name ASC
    `);

    return result.rows.map(row => ({
      id: String((row as any).id),
      name: (row as any).name ?? null,
      slug: (row as any).slug ?? null,
      threads_count: Number((row as any).threads_count ?? 0),
      posts_count: Number((row as any).posts_count ?? 0),
    }));
  }

  async paginateSearch(search?: string, page = 1, limit = 20) {
    const where = search
      ? or(
          ilike(forumCategoriesTable.name, `%${search}%`),
          ilike(forumCategoriesTable.slug, `%${search}%`)
        )
      : undefined;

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
}
