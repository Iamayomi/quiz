import { ChallengeColumn, PgTableName } from "@/common";
import {
  boolean,
  date,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { badgesTable } from "./badge.schema";

export const challengesTable = pgTable(PgTableName.CHALLENGES, {
  id: uuid(ChallengeColumn.ID).primaryKey().defaultRandom(),

  title: text(ChallengeColumn.TITLE).notNull(),
  description: text(ChallengeColumn.DESCRIPTION),
  startDate: date(ChallengeColumn.START_DATE).notNull(),
  endDate: date(ChallengeColumn.END_DATE).notNull(),
  xpMultiplier: numeric(ChallengeColumn.XP_MULTIPLIER, {
    precision: 5,
    scale: 2,
    mode: "number",
  })
    .default(1)
    .notNull(),
  badgeId: uuid(ChallengeColumn.BADGE_ID).references(() => badgesTable.id, {
    onDelete: "set null",
  }),
  isActive: boolean(ChallengeColumn.IS_ACTIVE).default(true).notNull(),

  createdAt: timestamp(ChallengeColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(ChallengeColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
