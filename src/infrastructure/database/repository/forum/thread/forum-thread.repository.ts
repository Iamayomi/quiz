import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { and, eq, ilike } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumThreadsTable } from "@/infrastructure/database/schema";
import { ForumThread, NewForumThread } from "@/infrastructure/database/types";
import { ForumThread as ForumThreadEntity } from "@/domain/forum-threads/entities/forum-thread.entity";
import { ForumThreadProps } from "@/domain/forum-threads/interfaces/forum-threads.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumThreadRepository extends BaseRepository<
  typeof forumThreadsTable,
  ForumThread,
  NewForumThread
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumThreadsTable);
  }

  private toEntity(row: ForumThread | null): ForumThreadEntity | null {
    if (!row) return null;
    const props: ForumThreadProps = {
      id: row.id,
      category_id: row.categoryId,
      author_id: row.authorId,
      title: row.title,
      is_locked: row.isLocked,
      is_pinned: row.isPinned,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return ForumThreadEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<ForumThreadProps>
  ): Partial<NewForumThread> {
    const update: Partial<NewForumThread> = {};
    if (patch.category_id !== undefined) update.categoryId = patch.category_id;
    if (patch.author_id !== undefined) update.authorId = patch.author_id;
    if (patch.title !== undefined) update.title = patch.title;
    if (patch.is_locked !== undefined) update.isLocked = patch.is_locked;
    if (patch.is_pinned !== undefined) update.isPinned = patch.is_pinned;
    return update;
  }

  async findById(id: string | number): Promise<ForumThreadEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByCategoryId(categoryId: string): Promise<ForumThreadEntity[]> {
    const rows = await super.findMany(eq(forumThreadsTable.categoryId, categoryId), {
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async findByAuthorId(authorId: string): Promise<ForumThreadEntity[]> {
    const rows = await super.findMany(eq(forumThreadsTable.authorId, authorId), {
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: ForumThreadEntity): Promise<ForumThreadEntity> {
    const row = await super.create({
      categoryId: entity.categoryId,
      authorId: entity.authorId,
      title: entity.title,
      isLocked: entity.isLocked,
      isPinned: entity.isPinned,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<ForumThreadProps>
  ): Promise<ForumThreadEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async findByIdAndAuthor(
    threadId: string,
    authorId: string
  ): Promise<ForumThreadEntity | null> {
    const row = await super.findOne(
      and(
        eq(forumThreadsTable.id, threadId),
        eq(forumThreadsTable.authorId, authorId)
      )
    );
    return this.toEntity(row);
  }

  async paginateFiltered(params: {
    categoryId?: string;
    authorId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const conditions: any[] = [];

    if (params.categoryId) {
      conditions.push(eq(forumThreadsTable.categoryId, params.categoryId));
    }
    if (params.authorId) {
      conditions.push(eq(forumThreadsTable.authorId, params.authorId));
    }
    if (params.search) {
      conditions.push(ilike(forumThreadsTable.title, `%${params.search}%`));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const result = await super.paginate({
      page: params.page,
      limit: params.limit,
      where,
      orderBy: [
        { column: "isPinned", direction: "desc" },
        { column: "createdAt", direction: "desc" },
      ],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }
}
