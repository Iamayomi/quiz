import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { and, eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumCommentReactionsTable } from "@/infrastructure/database/schema";
import {
  ForumCommentReaction,
  NewForumCommentReaction,
} from "@/infrastructure/database/types";
import { ForumCommentReaction as ForumCommentReactionEntity } from "@/domain/forum-reactions/entities/forum-comment-reaction.entity";
import { ForumCommentReactionProps } from "@/domain/forum-reactions/interfaces/forum-comment-reaction.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumCommentReactionRepository extends BaseRepository<
  typeof forumCommentReactionsTable,
  ForumCommentReaction,
  NewForumCommentReaction
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumCommentReactionsTable);
  }

  private toEntity(
    row: ForumCommentReaction | null
  ): ForumCommentReactionEntity | null {
    if (!row) return null;
    const props: ForumCommentReactionProps = {
      id: row.id,
      comment_id: row.commentId,
      user_id: row.userId,
      reaction_type: row.reaction_type,
      created_at: row.createdAt,
    };
    return ForumCommentReactionEntity.fromPersistence(props);
  }

  async upsertReaction(
    data: NewForumCommentReaction
  ): Promise<ForumCommentReactionEntity> {
    const [row] = await this.db
      .insert(forumCommentReactionsTable)
      .values(data)
      .onConflictDoUpdate({
        target: [
          forumCommentReactionsTable.commentId,
          forumCommentReactionsTable.userId,
        ],
        set: {
          reaction_type: data.reaction_type,
          createdAt: new Date(),
        },
      })
      .returning();

    return this.toEntity(row as ForumCommentReaction)!;
  }

  async deleteReaction(
    commentId: string,
    userId: string
  ): Promise<ForumCommentReactionEntity | null> {
    const [row] = await this.db
      .delete(forumCommentReactionsTable)
      .where(
        and(
          eq(forumCommentReactionsTable.commentId, commentId),
          eq(forumCommentReactionsTable.userId, userId)
        )
      )
      .returning();

    return this.toEntity((row ?? null) as ForumCommentReaction | null);
  }
}
