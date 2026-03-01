import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { asistantSessionsTable } from "@/infrastructure/database/schema";

export type AsistantSession = InferSelectModel<typeof asistantSessionsTable>;
export type NewAsistantSession = InferInsertModel<typeof asistantSessionsTable>;
