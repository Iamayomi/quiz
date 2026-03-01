import { AsistantKbSubjectColumn, PgTableName } from "@/common";
import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const asistantKbSubjectsTable = pgTable(PgTableName.ASISTANT_KB_SUBJECTS, {
  id: uuid(AsistantKbSubjectColumn.ID).primaryKey().defaultRandom(),

  name: text(AsistantKbSubjectColumn.NAME).notNull(),

  slug: text(AsistantKbSubjectColumn.SLUG).notNull(),

  icon: text(AsistantKbSubjectColumn.ICON),

  description: text(AsistantKbSubjectColumn.DESCRIPTION),

  isActive: boolean(AsistantKbSubjectColumn.IS_ACTIVE).default(true).notNull(),

  createdAt: timestamp(AsistantKbSubjectColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp(AsistantKbSubjectColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
