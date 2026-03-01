import {
  ForumBookmarkColumn,
  ForumBookmarkEntityType,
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
import { usersTable } from "../user/user.schema";

export const forumBookmarkEntityEnum = pgEnum(
  PgEnumName.FORUM_BOOKMARK_ENTITY,
  ForumBookmarkEntityType
);

export const forumBookmarksTable = pgTable(
  PgTableName.FORUM_BOOKMARKS,
  {
    // Primary key generation using UUID
    id: uuid(ForumBookmarkColumn.ID).primaryKey().defaultRandom(),

    // Foreign key to users table
    userId: uuid(ForumBookmarkColumn.USER_ID)
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    // Entity type (thread or post)
    entityType: forumBookmarkEntityEnum(
      ForumBookmarkColumn.ENTITY_TYPE
    ).notNull(),

    // ID of the thread or post being bookmarked
    entityId: uuid(ForumBookmarkColumn.ENTITY_ID).notNull(),

    // Timestamp of when the bookmark was created
    createdAt: timestamp(ForumBookmarkColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => ({
    bookmarkUnique: uniqueIndex("bookmarks_user_entity_unique").on(
      table.userId,
      table.entityType,
      table.entityId
    ),
  })
);
