import {
  AsistantKbEntryColumn,
  AsistantKbEntryStatus,
  PgEnumName,
  PgTableName,
} from "@/common";
import {
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { asistantKbSubjectsTable } from "./asistant-kb-subject.schema";
import { usersTable } from "../user/user.schema";

export const asistantKbEntryStatusEnum = pgEnum(
  PgEnumName.ASISTANT_KB_ENTRY_STATUS,
  AsistantKbEntryStatus
);

export const asistantKbEntriesTable = pgTable(PgTableName.ASISTANT_KB_ENTRIES, {
  id: uuid(AsistantKbEntryColumn.ID).primaryKey().defaultRandom(),

  subjectId: uuid(AsistantKbEntryColumn.SUBJECT_ID)
    .notNull()
    .references(() => asistantKbSubjectsTable.id, { onDelete: "cascade" }),

  createdBy: uuid(AsistantKbEntryColumn.CREATED_BY).references(() => usersTable.id, {
    onDelete: "set null",
  }),

  title: text(AsistantKbEntryColumn.TITLE).notNull(),

  content: text(AsistantKbEntryColumn.CONTENT).notNull(),

  tags: jsonb(AsistantKbEntryColumn.TAGS)
    .$type<string[]>()
    .default([]),

  source: text(AsistantKbEntryColumn.SOURCE),

  status: asistantKbEntryStatusEnum(AsistantKbEntryColumn.STATUS)
    .default(AsistantKbEntryStatus.PUBLISHED)
    .notNull(),

  createdAt: timestamp(AsistantKbEntryColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp(AsistantKbEntryColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
