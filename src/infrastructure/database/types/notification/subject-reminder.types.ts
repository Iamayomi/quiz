import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { subjectRemindersTable } from "@/infrastructure/database/schema";

export type SubjectReminder = InferSelectModel<typeof subjectRemindersTable>;

export type NewSubjectReminder = InferInsertModel<typeof subjectRemindersTable>;
