import { PgTableName, UserStreakColumn } from "@/common";
import {
  boolean,
  date,
  integer,
  pgTable,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const userStreaksTable = pgTable(PgTableName.USER_STREAKS, {
  id: uuid(UserStreakColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(UserStreakColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  currentStreak: integer(UserStreakColumn.CURRENT_STREAK).default(0).notNull(),
  longestStreak: integer(UserStreakColumn.LONGEST_STREAK).default(0).notNull(),
  lastActivityDate: date(UserStreakColumn.LAST_ACTIVITY_DATE),
  isActive: boolean(UserStreakColumn.IS_ACTIVE).default(true).notNull(),

  createdAt: timestamp(UserStreakColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(UserStreakColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
