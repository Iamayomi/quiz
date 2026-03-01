import { LeaderboardEntryColumn, PgTableName } from "@/common";
import { integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { leaderboardsTable } from "./leaderboard.schema";
import { usersTable } from "../user/user.schema";

export const leaderboardEntriesTable = pgTable(
  PgTableName.LEADERBOARD_ENTRIES,
  {
    id: uuid(LeaderboardEntryColumn.ID).primaryKey().defaultRandom(),

    leaderboardId: uuid(LeaderboardEntryColumn.LEADERBOARD_ID)
      .notNull()
      .references(() => leaderboardsTable.id, { onDelete: "cascade" }),

    userId: uuid(LeaderboardEntryColumn.USER_ID)
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    rank: integer(LeaderboardEntryColumn.RANK).notNull(),
    xp: integer(LeaderboardEntryColumn.XP).notNull(),

    createdAt: timestamp(LeaderboardEntryColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  }
);
