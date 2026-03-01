import { ForumPostColumn, PgTableName } from "@/common";
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { forumThreadsTable } from "./forum-thread.schema";
import { usersTable } from "../user/user.schema";

export const forumPostsTable = pgTable(PgTableName.FORUM_POSTS, {
  // Primary key generation using UUID
  id: uuid(ForumPostColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to forum threads table
  threadId: uuid(ForumPostColumn.THREAD_ID)
    .notNull()
    .references(() => forumThreadsTable.id, { onDelete: "cascade" }),

  // Foreign key to users table
  authorId: uuid(ForumPostColumn.AUTHOR_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  // Self-referencing foreign key for parent post (null for top-level posts)
  parentPostId: uuid(ForumPostColumn.PARENT_POST_ID).references(
    () => forumPostsTable.id,
    { onDelete: "set null" }
  ),

  // Post content and tags
  content: text(ForumPostColumn.CONTENT).notNull(),
  tags: text(ForumPostColumn.TAGS).array().default([]).notNull(),

  //  Timestamps
  createdAt: timestamp(ForumPostColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(ForumPostColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
