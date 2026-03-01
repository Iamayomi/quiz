import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { asistantFeedbackTable } from "@/infrastructure/database/schema";

export type AsistantFeedback = InferSelectModel<typeof asistantFeedbackTable>;
export type NewAsistantFeedback = InferInsertModel<typeof asistantFeedbackTable>;
