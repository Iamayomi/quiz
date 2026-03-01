import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { studyReminderTimesTable } from "@/infrastructure/database/schema";

export type StudyReminderTime = InferSelectModel<
  typeof studyReminderTimesTable
>;

export type NewStudyReminderTime = InferInsertModel<
  typeof studyReminderTimesTable
>;
