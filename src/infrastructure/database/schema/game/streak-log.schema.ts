import { PgTableName, StreakLogColumn } from "@/common";
import { date, integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const streakLogsTable = pgTable(PgTableName.STREAK_LOGS, {
  // Primary key and unique identifier for each streak log entry
  id: uuid(StreakLogColumn.ID).primaryKey().defaultRandom(),

  // Foreign key referencing the user associated with the streak log entry
  userId: uuid(StreakLogColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  // The day of the streak, representing how many consecutive days the user has maintained their streak
  streakDay: integer(StreakLogColumn.STREAK_DAY).notNull(),
  activityDate: date(StreakLogColumn.ACTIVITY_DATE).notNull(),

  // Timestamp for when the streak log entry was created, with timezone information
  createdAt: timestamp(StreakLogColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
