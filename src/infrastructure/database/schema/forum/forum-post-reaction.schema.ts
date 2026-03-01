import {
  ForumPostReactionColumn,
  ForumPostReactionType,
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
import { forumPostsTable } from "./forum-post.schema";
import { usersTable } from "../user/user.schema";

export const forumPostReactionTypeEnum = pgEnum(
  PgEnumName.FORUM_POST_REACTION_TYPE,
  ForumPostReactionType
);

export const forumPostReactionsTable = pgTable(
  PgTableName.FORUM_POST_REACTIONS,
  {
    // Primary key generation using UUID
    id: uuid(ForumPostReactionColumn.ID).primaryKey().defaultRandom(),

    // Foreign key to forum posts table
    postId: uuid(ForumPostReactionColumn.POST_ID)
      .notNull()
      .references(() => forumPostsTable.id, { onDelete: "cascade" }),

    // Foreign key to users table
    userId: uuid(ForumPostReactionColumn.USER_ID)
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    // Reaction type (like, dislike, etc.)
    reaction_type: forumPostReactionTypeEnum(
      ForumPostReactionColumn.REACTION_TYPE
    ).notNull(),

    // Timestamp of when the reaction was created
    createdAt: timestamp(ForumPostReactionColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => ({
    postUserUnique: uniqueIndex("post_reactions_post_user_unique").on(
      table.postId,
      table.userId
    ),
  })
);
