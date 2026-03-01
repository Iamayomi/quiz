import { InferSelectModel, InferInsertModel } from "drizzle-orm";
import { subjectsTable } from "@/infrastructure/database/schema";

export type Subject = InferSelectModel<typeof subjectsTable>;
export type NewSubject = InferInsertModel<typeof subjectsTable>;
