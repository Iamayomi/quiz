import {
  AsistantMessageColumn,
  AsistantMessageRole,
  PgEnumName,
  PgTableName,
} from "@/common";
import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { asistantSessionsTable } from "./asistant-session.schema";

export const asistantMessageRoleEnum = pgEnum(
  PgEnumName.ASISTANT_MESSAGE_ROLE,
  AsistantMessageRole
);

export const asistantMessagesTable = pgTable(PgTableName.ASISTANT_MESSAGES, {
  id: uuid(AsistantMessageColumn.ID).primaryKey().defaultRandom(),

  sessionId: uuid(AsistantMessageColumn.SESSION_ID)
    .notNull()
    .references(() => asistantSessionsTable.id, { onDelete: "cascade" }),

  userId: uuid(AsistantMessageColumn.USER_ID).references(() => usersTable.id, {
    onDelete: "set null",
  }),

  role: asistantMessageRoleEnum(AsistantMessageColumn.ROLE).notNull(),

  content: text(AsistantMessageColumn.CONTENT).notNull(),

  raw: jsonb(AsistantMessageColumn.RAW)
    .$type<Record<string, any>>()
    .default({}),

  model: text(AsistantMessageColumn.MODEL),

  tokens: integer(AsistantMessageColumn.TOKENS),

  latencyMs: integer(AsistantMessageColumn.LATENCY_MS),

  createdAt: timestamp(AsistantMessageColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
