import { InferSelectModel, InferInsertModel } from "drizzle-orm";
import { optionsTable } from "@/infrastructure/database/schema";

export type QuestionOption = InferSelectModel<typeof optionsTable>;
export type NewQuestionOption = InferInsertModel<typeof optionsTable>;
