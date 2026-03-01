import { ForumThreadViewColumn, PgTableName } from "@/common";
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { forumThreadsTable } from "./forum-thread.schema";
import { usersTable } from "../user/user.schema";

export const forumThreadViewsTable = pgTable(PgTableName.FORUM_THREAD_VIEWS, {
  // Primary key generation using UUID
  id: uuid(ForumThreadViewColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to forum threads table
  threadId: uuid(ForumThreadViewColumn.THREAD_ID)
    .notNull()
    .references(() => forumThreadsTable.id, { onDelete: "cascade" }),

  // Foreign key to users table (nullable for anonymous views)
  userId: uuid(ForumThreadViewColumn.USER_ID).references(() => usersTable.id, {
    onDelete: "set null",
  }),

  // IP address of the viewer (for anonymous views)
  ipAddress: text(ForumThreadViewColumn.IP_ADDRESS),

  // Timestamp of when the thread was viewed
  viewedAt: timestamp(ForumThreadViewColumn.VIEWED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
