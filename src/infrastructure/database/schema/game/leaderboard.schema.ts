import {
  LeaderboardColumn,
  LeaderboardPeriod,
  PgEnumName,
  PgTableName,
} from "@/common";
import { pgEnum, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";

export const leaderboardPeriodEnum = pgEnum(
  PgEnumName.LEADERBOARD_PERIOD,
  LeaderboardPeriod
);

export const leaderboardsTable = pgTable(PgTableName.LEADERBOARDS, {
  id: uuid(LeaderboardColumn.ID).primaryKey().defaultRandom(),
  period: leaderboardPeriodEnum(LeaderboardColumn.PERIOD).notNull(),
  generatedAt: timestamp(LeaderboardColumn.GENERATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  createdAt: timestamp(LeaderboardColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
