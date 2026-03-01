import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { asistantKbSubjectsTable } from "@/infrastructure/database/schema";

export type AsistantKbSubject = InferSelectModel<typeof asistantKbSubjectsTable>;
export type NewAsistantKbSubject = InferInsertModel<typeof asistantKbSubjectsTable>;
