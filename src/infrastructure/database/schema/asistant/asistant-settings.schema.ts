import { AsistantSettingsColumn, PgTableName } from "@/common";
import { boolean, integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const asistantSettingsTable = pgTable(PgTableName.ASISTANT_SETTINGS, {
  id: uuid(AsistantSettingsColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(AsistantSettingsColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  autoLearn: boolean(AsistantSettingsColumn.AUTO_LEARN).default(true).notNull(),

  collectFeedback: boolean(AsistantSettingsColumn.COLLECT_FEEDBACK)
    .default(true)
    .notNull(),

  confidenceThreshold: integer(AsistantSettingsColumn.CONFIDENCE_THRESHOLD)
    .default(85)
    .notNull(),

  createdAt: timestamp(AsistantSettingsColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp(AsistantSettingsColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
