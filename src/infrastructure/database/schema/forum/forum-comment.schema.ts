import { ForumCommentColumn, PgTableName } from "@/common";
import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { forumPostsTable } from "./forum-post.schema";
import { usersTable } from "../user/user.schema";

export const forumCommentsTable = pgTable(PgTableName.FORUM_COMMENTS, {
  // Primary key generation using UUID
  id: uuid(ForumCommentColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to forum posts table
  postId: uuid(ForumCommentColumn.POST_ID)
    .notNull()
    .references(() => forumPostsTable.id, { onDelete: "cascade" }),

  // Foreign key to users table for comment author
  authorId: uuid(ForumCommentColumn.AUTHOR_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  // Self-referencing foreign key for parent comment (null for top-level comments)
  parentCommentId: uuid(ForumCommentColumn.PARENT_COMMENT_ID).references(
    () => forumCommentsTable.id,
    { onDelete: "set null" }
  ),
  // Comment content and edit status
  content: text(ForumCommentColumn.CONTENT).notNull(),

  // Timestamps and deletion status
  isEdited: boolean(ForumCommentColumn.IS_EDITED).default(false).notNull(),
  deletedAt: timestamp(ForumCommentColumn.DELETED_AT, {
    withTimezone: true,
  }),

  // Timestamps for creation and last update
  createdAt: timestamp(ForumCommentColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(ForumCommentColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
