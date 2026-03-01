import { PgTableName, SubjectColumn } from "@/common";
import { pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";

export const subjectsTable = pgTable(PgTableName.SUBJECTS, {
  id: uuid(SubjectColumn.ID).primaryKey().defaultRandom(),

  subjectName: text(SubjectColumn.SUBJECT_NAME).unique(),

  // Timestamps
  createdAt: timestamp(SubjectColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(SubjectColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
