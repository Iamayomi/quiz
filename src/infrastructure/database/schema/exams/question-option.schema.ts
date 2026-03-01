import { pgTable, uuid, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { questionsTable } from "./question.schema";
import { PgTableName, QuestionOptColumn } from "@/common";

export interface OptionContent {
  text?: string;
  image?: string;
  [key: string]: any;
}

export const optionsTable = pgTable(PgTableName.QUESTION_OPTIONS, {
  // Primary key with UUID and default random generation
  id: uuid(QuestionOptColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to questions table with cascade on delete
  questionId: uuid(QuestionOptColumn.QUESTION_ID)
    .references(() => questionsTable.id, { onDelete: "cascade" })
    .notNull(),

  // Content can be text, image URL, or structured JSON for complex options
  content: jsonb(QuestionOptColumn.CONTENT).$type<OptionContent>().notNull(),

  // Indicates if this option is the correct answer
  isCorrect: boolean(QuestionOptColumn.IS_CORRECT).notNull().default(false),

  // Timestamps for record keeping
  createdAt: timestamp(QuestionOptColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  // UpdatedAt can be automatically set to current time on update using triggers or application logic
  updatedAt: timestamp(QuestionOptColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
