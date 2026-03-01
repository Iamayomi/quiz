import {
  PgTableName,
  QuestionColumn,
  PgEnumName,
  QuestionType,
} from "@/common";
import { pgTable, uuid, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { examsTable } from "./exam.schema";
import { subjectsTable } from "../subject/subject.schema";
import { QuestionContent, QuestionMeta } from "../../types";

export const questionTypeEnum = pgEnum(PgEnumName.QUESTION_TYPE, QuestionType);

export const questionsTable = pgTable(PgTableName.QUESTIONS, {
  // Primary key with UUID and default random generation
  id: uuid(QuestionColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to exams table with cascade on delete
  examId: uuid(QuestionColumn.EXAM_ID).references(() => examsTable.id, {
    onDelete: "cascade",
  }),

  // Foreign key to subjects table with set null on delete
  subjectId: uuid(QuestionColumn.SUBJECT_ID).references(
    () => subjectsTable.id,
    { onDelete: "set null" }
  ),

  // Content can be text, image URL, or structured JSON for complex questions
  content: jsonb(QuestionColumn.CONTENT).$type<QuestionContent>().notNull(), // {"text":"...", "images":[...]}

  // Question type (e.g., MCQ, True/False, etc.)
  question_type: questionTypeEnum(QuestionColumn.QUESTION_TYPE)
    .notNull()
    .default(QuestionType.MCQ),

  // Meta can store additional tags, time_estimate, attachments, hints
  meta: jsonb(QuestionColumn.META).$type<QuestionMeta>().default({}),

  // CreatedAt and UpdatedAt timestamps for record keeping
  createdAt: timestamp(QuestionColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  // UpdatedAt can be automatically set to current time on update using triggers or application logic
  updatedAt: timestamp(QuestionColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
