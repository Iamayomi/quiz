import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { and, eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumPostReactionsTable } from "@/infrastructure/database/schema";
import {
  ForumPostReaction,
  NewForumPostReaction,
} from "@/infrastructure/database/types";
import { ForumPostReaction as ForumPostReactionEntity } from "@/domain/forum-reactions/entities/forum-post-reaction.entity";
import { ForumPostReactionProps } from "@/domain/forum-reactions/interfaces/forum-post-reaction.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumPostReactionRepository extends BaseRepository<
  typeof forumPostReactionsTable,
  ForumPostReaction,
  NewForumPostReaction
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumPostReactionsTable);
  }

  private toEntity(
    row: ForumPostReaction | null
  ): ForumPostReactionEntity | null {
    if (!row) return null;
    const props: ForumPostReactionProps = {
      id: row.id,
      post_id: row.postId,
      user_id: row.userId,
      reaction_type: row.reaction_type,
      created_at: row.createdAt,
    };
    return ForumPostReactionEntity.fromPersistence(props);
  }

  async upsertReaction(
    data: NewForumPostReaction
  ): Promise<ForumPostReactionEntity> {
    const [row] = await this.db
      .insert(forumPostReactionsTable)
      .values(data)
      .onConflictDoUpdate({
        target: [
          forumPostReactionsTable.postId,
          forumPostReactionsTable.userId,
        ],
        set: {
          reaction_type: data.reaction_type,
          createdAt: new Date(),
        },
      })
      .returning();

    return this.toEntity(row as ForumPostReaction)!;
  }

  async deleteReaction(
    postId: string,
    userId: string
  ): Promise<ForumPostReactionEntity | null> {
    const [row] = await this.db
      .delete(forumPostReactionsTable)
      .where(
        and(
          eq(forumPostReactionsTable.postId, postId),
          eq(forumPostReactionsTable.userId, userId)
        )
      )
      .returning();

    return this.toEntity((row ?? null) as ForumPostReaction | null);
  }
}
