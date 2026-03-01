import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { SQL, eq, sql } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumPostsTable } from "@/infrastructure/database/schema";
import { ForumPost, NewForumPost } from "@/infrastructure/database/types";
import { ForumPostReactionType, ForumReportStatus, UserStatus } from "@/common";
import { ForumPost as ForumPostEntity } from "@/domain/forum-post/entities/forum-post.entity";
import { ForumPostProps } from "@/domain/forum-post/interfaces/forum-post.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumPostRepository extends BaseRepository<
  typeof forumPostsTable,
  ForumPost,
  NewForumPost
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumPostsTable);
  }

  private toEntity(row: ForumPost | null): ForumPostEntity | null {
    if (!row) return null;
    const props: ForumPostProps = {
      id: row.id,
      thread_id: row.threadId,
      author_id: row.authorId,
      parent_post_id: row.parentPostId,
      content: row.content,
      tags: row.tags ?? [],
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return ForumPostEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<ForumPostProps>
  ): Partial<NewForumPost> {
    const update: Partial<NewForumPost> = {};
    if (patch.thread_id !== undefined) update.threadId = patch.thread_id;
    if (patch.author_id !== undefined) update.authorId = patch.author_id;
    if (patch.parent_post_id !== undefined)
      update.parentPostId = patch.parent_post_id;
    if (patch.content !== undefined) update.content = patch.content;
    if (patch.tags !== undefined) update.tags = patch.tags;
    return update;
  }

  async findById(id: string | number): Promise<ForumPostEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByThreadId(threadId: string): Promise<ForumPostEntity[]> {
    const rows = await super.findMany(eq(forumPostsTable.threadId, threadId), {
      orderBy: [{ column: "createdAt", direction: "asc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: ForumPostEntity): Promise<ForumPostEntity> {
    const row = await super.create({
      threadId: entity.threadId,
      authorId: entity.authorId,
      parentPostId: entity.parentPostId ?? null,
      content: entity.content,
      tags: entity.tags,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<ForumPostProps>
  ): Promise<ForumPostEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async paginateByThreadId(threadId: string, page = 1, limit = 20) {
    const result = await super.paginate({
      page,
      limit,
      where: eq(forumPostsTable.threadId, threadId),
      orderBy: [{ column: "createdAt", direction: "asc" }],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }

  async paginateAdminList(
    filter: "all" | "pinned" | "reported" | "banned" = "all",
    page = 1,
    limit = 20
  ) {
    let where: SQL | undefined;

    if (filter === "pinned") {
      where = sql`EXISTS (
        SELECT 1
        FROM "threads" t
        WHERE t.id = ${forumPostsTable.threadId}
          AND t.is_pinned = true
      )`;
    }

    if (filter === "reported") {
      where = sql`EXISTS (
        SELECT 1
        FROM "reports" r
        WHERE r.post_id = ${forumPostsTable.id}
          AND r.status = ${ForumReportStatus.OPEN}
      )`;
    }

    if (filter === "banned") {
      where = sql`EXISTS (
        SELECT 1
        FROM "users" u
        WHERE u.id = ${forumPostsTable.authorId}
          AND u.status = ${UserStatus.SUSPENDED}
      )`;
    }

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

  async countActiveAuthorsToday(): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT COUNT(DISTINCT p.author_id)::int AS count
      FROM "posts" p
      WHERE p.created_at >= CURRENT_DATE
        AND p.created_at < (CURRENT_DATE + INTERVAL '1 day')
    `);

    return Number((result.rows[0] as any)?.count ?? 0);
  }

  async countPostsToday(): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT COUNT(*)::int AS count
      FROM "posts" p
      WHERE p.created_at >= CURRENT_DATE
        AND p.created_at < (CURRENT_DATE + INTERVAL '1 day')
    `);

    return Number((result.rows[0] as any)?.count ?? 0);
  }

  async countPostsThisWeek(): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT COUNT(*)::int AS count
      FROM "posts" p
      WHERE p.created_at >= DATE_TRUNC('week', NOW())
        AND p.created_at < (DATE_TRUNC('week', NOW()) + INTERVAL '1 week')
    `);

    return Number((result.rows[0] as any)?.count ?? 0);
  }

  async listTopContributors(limit = 5): Promise<
    Array<{
      user_id: string;
      full_name: string | null;
      username: string | null;
      helpful_posts_count: number;
    }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        u.id AS user_id,
        u.full_name AS full_name,
        u.username AS username,
        COUNT(DISTINCT pr.post_id)::int AS helpful_posts_count
      FROM "posts" p
      JOIN "users" u ON u.id = p.author_id
      LEFT JOIN "post_reactions" pr
        ON pr.post_id = p.id
       AND pr.reaction_type = ${ForumPostReactionType.LIKE}
      GROUP BY u.id, u.full_name, u.username
      ORDER BY helpful_posts_count DESC, u.id ASC
      LIMIT ${limit}
    `);

    return result.rows.map(row => ({
      user_id: String((row as any).user_id),
      full_name: (row as any).full_name ?? null,
      username: (row as any).username ?? null,
      helpful_posts_count: Number((row as any).helpful_posts_count ?? 0),
    }));
  }

  async listAllTopContributors(): Promise<
    Array<{
      user_id: string;
      full_name: string | null;
      username: string | null;
      helpful_posts_count: number;
    }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        u.id AS user_id,
        u.full_name AS full_name,
        u.username AS username,
        COUNT(DISTINCT pr.post_id)::int AS helpful_posts_count
      FROM "posts" p
      JOIN "users" u ON u.id = p.author_id
      LEFT JOIN "post_reactions" pr
        ON pr.post_id = p.id
       AND pr.reaction_type = ${ForumPostReactionType.LIKE}
      GROUP BY u.id, u.full_name, u.username
      ORDER BY helpful_posts_count DESC, u.id ASC
    `);

    return result.rows.map(row => ({
      user_id: String((row as any).user_id),
      full_name: (row as any).full_name ?? null,
      username: (row as any).username ?? null,
      helpful_posts_count: Number((row as any).helpful_posts_count ?? 0),
    }));
  }

  async countTotalContributions(): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT COUNT(*)::int AS count
      FROM "post_reactions" pr
      WHERE pr.reaction_type = ${ForumPostReactionType.LIKE}
    `);

    return Number((result.rows[0] as any)?.count ?? 0);
  }
}
