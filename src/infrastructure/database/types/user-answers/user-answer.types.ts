import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { userAnswersTable } from "@/infrastructure/database/schema";

export type UserAnswer = InferSelectModel<typeof userAnswersTable>;
export type NewUserAnswer = InferInsertModel<typeof userAnswersTable>;
