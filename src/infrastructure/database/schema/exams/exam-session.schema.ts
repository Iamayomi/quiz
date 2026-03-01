import {
  ExamSessionColumn,
  ExamSessionStatus,
  PgEnumName,
  PgTableName,
} from "@/common";
import {
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { examsTable } from "./exam.schema";

export interface ExamSessionProgress {
  answered?: number;
  total?: number;
  [key: string]: any;
}

export const examSessionStatusEnum = pgEnum(
  PgEnumName.EXAM_SESSION_STATUS,
  ExamSessionStatus
);

export const examSessionsTable = pgTable(PgTableName.EXAM_SESSIONS, {
  // Primary key generation using UUID
  id: uuid(ExamSessionColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to users table for the user taking the exam
  userId: uuid(ExamSessionColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  // Foreign key to exams table (nullable for sessions not tied to a specific exam)
  examId: uuid(ExamSessionColumn.EXAM_ID).references(() => examsTable.id, {
    onDelete: "set null",
  }),

  // Timestamp of when the session was started
  startedAt: timestamp(ExamSessionColumn.STARTED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  // Timestamp of when the session was finished (nullable for in-progress sessions)
  finishedAt: timestamp(ExamSessionColumn.FINISHED_AT, {
    withTimezone: true,
  }),

  // Duration of the exam session in seconds, with a default value of 0
  durationSeconds: integer(ExamSessionColumn.DURATION_SECONDS)
    .default(0)
    .notNull(),

  // Exam session status with default value
  status: examSessionStatusEnum(ExamSessionColumn.STATUS)
    .default(ExamSessionStatus.IN_PROGRESS)
    .notNull(),

  // Final score for the exam session, with precision for decimal values
  score: numeric(ExamSessionColumn.SCORE, { precision: 5, scale: 2 }).default(
    "0"
  ),

  // JSONB column to store progress details (e.g., answered questions, time spent, etc.)
  progress: jsonb(ExamSessionColumn.PROGRESS)
    .$type<ExamSessionProgress>()
    .default({})
    .notNull(),

  // Timestamp of when the session was created
  createdAt: timestamp(ExamSessionColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
