import { BadgeProgressColumn, PgTableName } from "@/common";
import { boolean, integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { badgesTable } from "./badge.schema";

export const badgeProgressTable = pgTable(PgTableName.BADGE_PROGRESS, {
  id: uuid(BadgeProgressColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(BadgeProgressColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  badgeId: uuid(BadgeProgressColumn.BADGE_ID)
    .notNull()
    .references(() => badgesTable.id, { onDelete: "cascade" }),

  progressValue: integer(BadgeProgressColumn.PROGRESS_VALUE)
    .default(0)
    .notNull(),
  completed: boolean(BadgeProgressColumn.COMPLETED).default(false).notNull(),

  createdAt: timestamp(BadgeProgressColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(BadgeProgressColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
