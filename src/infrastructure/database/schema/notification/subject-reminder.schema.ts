import { PgTableName, SubjectReminderColumn } from "@/common";
import {
  boolean,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const subjectRemindersTable = pgTable(PgTableName.SUBJECT_REMINDERS, {
  id: uuid(SubjectReminderColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(SubjectReminderColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  subject: varchar(SubjectReminderColumn.SUBJECT, { length: 50 }).notNull(),

  daysOfWeek: varchar(SubjectReminderColumn.DAYS_OF_WEEK, { length: 20 }),

  active: boolean(SubjectReminderColumn.ACTIVE).default(true).notNull(),

  createdAt: timestamp(SubjectReminderColumn.CREATED_AT, {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});
