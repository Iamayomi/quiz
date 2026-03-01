import {
  PgTableName,
  ExamColumn,
  ExamType,
  PgEnumName,
  ExamStatus,
  ExamAudience,
  ExamDifficulty,
  ExamBoard,
  ExamPassPercentage,
} from "@/common";
import {
  pgTable,
  text,
  uuid,
  timestamp,
  smallint,
  pgEnum,
  jsonb,
} from "drizzle-orm/pg-core";
import { subjectsTable } from "../subject/subject.schema";

export const examAudienceEnum = pgEnum(PgEnumName.EXAM_AUDIENCE, ExamAudience);

export const examTypeEnum = pgEnum(PgEnumName.EXAM_TYPE, ExamType);

export const examStatusEnum = pgEnum(PgEnumName.EXAM_STATUS, ExamStatus);

export const examBoardEnum = pgEnum(PgEnumName.EXAM_BOARD, ExamBoard);

export const examPassPercentageEnum = pgEnum(
  PgEnumName.EXAM_PASS_PERCENTAGE,
  ExamPassPercentage
);

export const examDifficultyEnum = pgEnum(
  PgEnumName.EXAM_DIFFICULTY,
  ExamDifficulty
);

export const examsTable = pgTable(PgTableName.EXAMINATIONS, {
  // Primary key generation using UUID
  id: uuid(ExamColumn.ID).primaryKey().defaultRandom(),

  // Core identity
  title: text(ExamColumn.TITLE).notNull(),

  // Exam description
  description: text(ExamColumn.DESCRIPTION),

  // Exam type
  examType: examTypeEnum(ExamColumn.EXAM_TYPE).notNull(),

  // Subject
  subjectId: uuid(ExamColumn.SUBJECT_ID).references(() => subjectsTable.id, {
    onDelete: "set null",
  }),

  // Total questions
  totalQuestions: smallint(ExamColumn.TOTAL_QUESTIONS).notNull().default(0),

  // Duration in minutes
  durationMinutes: smallint(ExamColumn.DURATION_MINUTES).notNull().default(0),

  // Release date
  releaseDate: timestamp(ExamColumn.RELEASE_DATE, { withTimezone: true }),

  // Exam Tags
  examTags: jsonb(ExamColumn.EXAM_TAGS).$type<string[]>().default([]),

  // total Mark
  totalMark: smallint(ExamColumn.TOTAL_MARK).notNull().default(0),

  // Exam board
  examBoard: examBoardEnum(ExamColumn.EXAM_BOARD)
    .notNull()
    .default(ExamBoard.BOTH),

  // Exam difficulty
  examDifficulty: examDifficultyEnum(ExamColumn.EXAM_DIFFICULTY)
    .notNull()
    .default(ExamDifficulty.EASY),

  // Pass Percentage
  passPercentage: examPassPercentageEnum(ExamColumn.PASS_PERCENTAGE)
    .notNull()
    .default(ExamPassPercentage.ZERO),

  // Exam audience
  examAudience: examAudienceEnum(ExamColumn.EXAM_AUDIENCE)
    .notNull()
    .default(ExamAudience.STUDENTS),

  // Exam status
  status: examStatusEnum(ExamColumn.STATUS).notNull().default(ExamStatus.DRAFT),

  // Timestamps
  createdAt: timestamp(ExamColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(ExamColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
