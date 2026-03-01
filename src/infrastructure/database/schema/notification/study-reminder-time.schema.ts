import { PgTableName, StudyReminderTimeColumn } from "@/common";
import {
  boolean,
  pgTable,
  time,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const studyReminderTimesTable = pgTable(
  PgTableName.STUDY_REMINDER_TIMES,
  {
    id: uuid(StudyReminderTimeColumn.ID).primaryKey().defaultRandom(),

    userId: uuid(StudyReminderTimeColumn.USER_ID)
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    label: varchar(StudyReminderTimeColumn.LABEL, { length: 50 }),

    reminderTime: time(StudyReminderTimeColumn.REMINDER_TIME).notNull(),

    active: boolean(StudyReminderTimeColumn.ACTIVE).default(true).notNull(),

    createdAt: timestamp(StudyReminderTimeColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  }
);
