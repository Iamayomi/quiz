import {
  ForumReportColumn,
  ForumReportStatus,
  PgEnumName,
  PgTableName,
} from "@/common";
import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { forumPostsTable } from "./forum-post.schema";
import { usersTable } from "../user/user.schema";

export const forumReportStatusEnum = pgEnum(
  PgEnumName.FORUM_REPORT_STATUS,
  ForumReportStatus
);

export const forumReportsTable = pgTable(PgTableName.FORUM_REPORTS, {
  //  Primary key generation using UUID
  id: uuid(ForumReportColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to users table for the user who reported the post
  reportedBy: uuid(ForumReportColumn.REPORTED_BY)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  // Foreign key to forum posts table for the reported post
  postId: uuid(ForumReportColumn.POST_ID)
    .notNull()
    .references(() => forumPostsTable.id, { onDelete: "cascade" }),

  // Reason for reporting the post
  reason: text(ForumReportColumn.REASON).notNull(),

  // Report status with default value
  status: forumReportStatusEnum(ForumReportColumn.STATUS)
    .default(ForumReportStatus.OPEN)
    .notNull(),

  // Moderator who resolved the report (nullable)
  resolvedBy: uuid(ForumReportColumn.RESOLVED_BY).references(
    () => usersTable.id,
    { onDelete: "set null" }
  ),

  // Timestamp of when the report was resolved (nullable)
  resolvedAt: timestamp(ForumReportColumn.RESOLVED_AT, {
    withTimezone: true,
  }),

  // Timestamp of when the report was created
  createdAt: timestamp(ForumReportColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
