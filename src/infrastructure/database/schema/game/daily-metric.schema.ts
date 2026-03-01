import { DailyMetricColumn, PgTableName } from "@/common";
import {
  date,
  integer,
  numeric,
  pgTable,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const dailyMetricsTable = pgTable(PgTableName.DAILY_METRICS, {
  id: uuid(DailyMetricColumn.ID).primaryKey().defaultRandom(),

  date: date(DailyMetricColumn.DATE).notNull(),
  activeUsers: integer(DailyMetricColumn.ACTIVE_USERS).default(0).notNull(),
  xpDistributed: integer(DailyMetricColumn.XP_DISTRIBUTED).default(0).notNull(),
  badgesAwarded: integer(DailyMetricColumn.BADGES_AWARDED).default(0).notNull(),
  engagementRate: numeric(DailyMetricColumn.ENGAGEMENT_RATE, {
    precision: 5,
    scale: 2,
    mode: "number",
  })
    .default(0)
    .notNull(),

  createdAt: timestamp(DailyMetricColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(DailyMetricColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
