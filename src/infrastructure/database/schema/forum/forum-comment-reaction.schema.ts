import {
  ForumCommentReactionColumn,
  ForumCommentReactionType,
  PgEnumName,
  PgTableName,
} from "@/common";
import {
  pgEnum,
  pgTable,
  timestamp,
  uuid,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { forumCommentsTable } from "./forum-comment.schema";
import { usersTable } from "../user/user.schema";

export const forumCommentReactionTypeEnum = pgEnum(
  PgEnumName.FORUM_COMMENT_REACTION_TYPE,
  ForumCommentReactionType
);

export const forumCommentReactionsTable = pgTable(
  PgTableName.FORUM_COMMENT_REACTIONS,
  {
    // Primary key generation using UUID
    id: uuid(ForumCommentReactionColumn.ID).primaryKey().defaultRandom(),

    // Foreign key to forum comments table
    commentId: uuid(ForumCommentReactionColumn.COMMENT_ID)
      .notNull()
      .references(() => forumCommentsTable.id, { onDelete: "cascade" }),

    // Foreign key to users table
    userId: uuid(ForumCommentReactionColumn.USER_ID)
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    // Reaction type (like, dislike, etc.)
    reaction_type: forumCommentReactionTypeEnum(
      ForumCommentReactionColumn.REACTION_TYPE
    ).notNull(),

    // Timestamp of when the reaction was created
    createdAt: timestamp(ForumCommentReactionColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => ({
    commentUserUnique: uniqueIndex("comment_reactions_comment_user_unique").on(
      table.commentId,
      table.userId
    ),
  })
);
