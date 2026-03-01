import {
  AsistantSessionColumn,
  AsistantSessionStatus,
  PgEnumName,
  PgTableName,
} from "@/common";
import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { subjectsTable } from "../subject/subject.schema";

export const asistantSessionStatusEnum = pgEnum(
  PgEnumName.ASISTANT_SESSION_STATUS,
  AsistantSessionStatus
);

export const asistantSessionsTable = pgTable(PgTableName.ASISTANT_SESSIONS, {
  id: uuid(AsistantSessionColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(AsistantSessionColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  subjectId: uuid(AsistantSessionColumn.SUBJECT_ID).references(
    () => subjectsTable.id,
    {
      onDelete: "set null",
    }
  ),

  title: text(AsistantSessionColumn.TITLE).notNull(),

  status: asistantSessionStatusEnum(AsistantSessionColumn.STATUS)
    .default(AsistantSessionStatus.ACTIVE)
    .notNull(),

  model: text(AsistantSessionColumn.MODEL)
    .default("gemini-1.5-flash")
    .notNull(),

  messageCount: integer(AsistantSessionColumn.MESSAGE_COUNT)
    .default(0)
    .notNull(),

  totalTokens: integer(AsistantSessionColumn.TOTAL_TOKENS).default(0).notNull(),

  lastMessageAt: timestamp(AsistantSessionColumn.LAST_MESSAGE_AT, {
    withTimezone: true,
  }),

  createdAt: timestamp(AsistantSessionColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp(AsistantSessionColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
