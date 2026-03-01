import { ForumThreadColumn, PgTableName } from "@/common";
import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { forumCategoriesTable } from "./forum-category.schema";
import { usersTable } from "../user/user.schema";

export const forumThreadsTable = pgTable(PgTableName.FORUM_THREADS, {
  // Primary key generation using UUID
  id: uuid(ForumThreadColumn.ID).primaryKey().defaultRandom(),
  // Foreign key to forum categories table
  categoryId: uuid(ForumThreadColumn.CATEGORY_ID)
    .notNull()
    .references(() => forumCategoriesTable.id, { onDelete: "cascade" }),

  // Foreign key to users table for thread author
  authorId: uuid(ForumThreadColumn.AUTHOR_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  // Thread title
  title: text(ForumThreadColumn.TITLE).notNull(),

  // Thread status flags
  isLocked: boolean(ForumThreadColumn.IS_LOCKED).default(false).notNull(),
  isPinned: boolean(ForumThreadColumn.IS_PINNED).default(false).notNull(),

  // Timestamps
  createdAt: timestamp(ForumThreadColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(ForumThreadColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
