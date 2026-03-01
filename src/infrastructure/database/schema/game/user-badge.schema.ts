import { PgTableName, UserBadgeColumn } from "@/common";
import { pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { badgesTable } from "./badge.schema";

export const userBadgesTable = pgTable(PgTableName.USER_BADGES, {
  id: uuid(UserBadgeColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(UserBadgeColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  badgeId: uuid(UserBadgeColumn.BADGE_ID)
    .notNull()
    .references(() => badgesTable.id, { onDelete: "cascade" }),

  earnedAt: timestamp(UserBadgeColumn.EARNED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  createdAt: timestamp(UserBadgeColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
