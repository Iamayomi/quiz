import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumThreadViewsTable } from "@/infrastructure/database/schema";
import {
  ForumThreadView,
  NewForumThreadView,
} from "@/infrastructure/database/types";
import { ForumThreadView as ForumThreadViewEntity } from "@/domain/forum-threads/entities/forum-thread-view.entity";
import { ForumThreadViewProps } from "@/domain/forum-threads/interfaces/forum-thread-view.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumThreadViewRepository extends BaseRepository<
  typeof forumThreadViewsTable,
  ForumThreadView,
  NewForumThreadView
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumThreadViewsTable);
  }

  private toEntity(row: ForumThreadView | null): ForumThreadViewEntity | null {
    if (!row) return null;
    const props: ForumThreadViewProps = {
      id: row.id,
      thread_id: row.threadId,
      user_id: row.userId,
      ip_address: row.ipAddress,
      viewed_at: row.viewedAt,
    };
    return ForumThreadViewEntity.fromPersistence(props);
  }

  async createEntity(
    entity: ForumThreadViewEntity
  ): Promise<ForumThreadViewEntity> {
    const row = await super.create({
      threadId: entity.threadId,
      userId: entity.userId ?? null,
      ipAddress: entity.ipAddress ?? null,
      viewedAt: entity.viewedAt,
    });
    return this.toEntity(row)!;
  }
}
