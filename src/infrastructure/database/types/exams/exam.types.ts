import { InferSelectModel, InferInsertModel } from "drizzle-orm";
import { examsTable } from "@/infrastructure/database/schema";

export type Exam = InferSelectModel<typeof examsTable>;
export type NewExam = InferInsertModel<typeof examsTable>;
