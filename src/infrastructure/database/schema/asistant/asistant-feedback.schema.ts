import { AsistantFeedbackColumn, PgTableName } from "@/common";
import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { asistantMessagesTable } from "./asistant-message.schema";

export const asistantFeedbackTable = pgTable(PgTableName.ASISTANT_FEEDBACK, {
  id: uuid(AsistantFeedbackColumn.ID).primaryKey().defaultRandom(),

  messageId: uuid(AsistantFeedbackColumn.MESSAGE_ID)
    .notNull()
    .references(() => asistantMessagesTable.id, { onDelete: "cascade" }),

  userId: uuid(AsistantFeedbackColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  rating: integer(AsistantFeedbackColumn.RATING).notNull(),

  comment: text(AsistantFeedbackColumn.COMMENT),

  createdAt: timestamp(AsistantFeedbackColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
