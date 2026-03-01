import { PgTableName, UserAnswerColumn } from "@/common";
import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { examSessionsTable } from "./exam-session.schema";
import { questionsTable } from "./question.schema";
import { optionsTable } from "./question-option.schema";

export const userAnswersTable = pgTable(PgTableName.USER_ANSWERS, {
  id: uuid(UserAnswerColumn.ID).primaryKey().defaultRandom(),

  sessionId: uuid(UserAnswerColumn.SESSION_ID)
    .notNull()
    .references(() => examSessionsTable.id, { onDelete: "cascade" }),

  questionId: uuid(UserAnswerColumn.QUESTION_ID)
    .notNull()
    .references(() => questionsTable.id, { onDelete: "cascade" }),

  optionId: uuid(UserAnswerColumn.OPTION_ID).references(() => optionsTable.id, {
    onDelete: "set null",
  }),

  answerText: text(UserAnswerColumn.ANSWER_TEXT),

  isCorrect: boolean(UserAnswerColumn.IS_CORRECT),

  answeredAt: timestamp(UserAnswerColumn.ANSWERED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
