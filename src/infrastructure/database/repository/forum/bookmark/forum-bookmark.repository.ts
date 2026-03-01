import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { and, eq } from "drizzle-orm";
import { ForumBookmarkEntityType } from "@/common";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumBookmarksTable } from "@/infrastructure/database/schema";
import {
  ForumBookmark,
  NewForumBookmark,
} from "@/infrastructure/database/types";
import { ForumBookmark as ForumBookmarkEntity } from "@/domain/forum-bookmark/entities/forum-bookmark.entity";
import { ForumBookmarkProps } from "@/domain/forum-bookmark/interfaces/bookmark.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumBookmarkRepository extends BaseRepository<
  typeof forumBookmarksTable,
  ForumBookmark,
  NewForumBookmark
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumBookmarksTable);
  }

  private toEntity(row: ForumBookmark | null): ForumBookmarkEntity | null {
    if (!row) return null;
    const props: ForumBookmarkProps = {
      id: row.id,
      user_id: row.userId,
      entity_type: row.entityType,
      entity_id: row.entityId,
      created_at: row.createdAt,
    };
    return ForumBookmarkEntity.fromPersistence(props);
  }

  async upsertBookmark(data: NewForumBookmark): Promise<ForumBookmarkEntity> {
    const [row] = await this.db
      .insert(forumBookmarksTable)
      .values(data)
      .onConflictDoUpdate({
        target: [
          forumBookmarksTable.userId,
          forumBookmarksTable.entityType,
          forumBookmarksTable.entityId,
        ],
        set: { createdAt: new Date() },
      })
      .returning();

    return this.toEntity(row as ForumBookmark)!;
  }

  async deleteBookmark(
    userId: string,
    entityType: ForumBookmarkEntityType,
    entityId: string
  ) {
    const [row] = await this.db
      .delete(forumBookmarksTable)
      .where(
        and(
          eq(forumBookmarksTable.userId, userId),
          eq(forumBookmarksTable.entityType, entityType),
          eq(forumBookmarksTable.entityId, entityId)
        )
      )
      .returning();

    return this.toEntity((row ?? null) as ForumBookmark | null);
  }

  async paginateByUserId(userId: string, page = 1, limit = 20) {
    const result = await super.paginate({
      page,
      limit,
      where: eq(forumBookmarksTable.userId, userId),
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }
}
