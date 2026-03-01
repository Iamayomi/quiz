import { ForumCategoryColumn, PgTableName } from "@/common";
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const forumCategoriesTable = pgTable(PgTableName.FORUM_CATEGORIES, {
  // Primary key generation using UUID
  id: uuid(ForumCategoryColumn.ID).primaryKey().defaultRandom(),

  // Category name, description, and slug
  name: text(ForumCategoryColumn.NAME).notNull(),
  description: text(ForumCategoryColumn.DESCRIPTION),
  slug: text(ForumCategoryColumn.SLUG).notNull().unique(),

  // Timestamp for when the category was created
  createdAt: timestamp(ForumCategoryColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
