import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { asistantSettingsTable } from "@/infrastructure/database/schema";

export type AsistantSettings = InferSelectModel<typeof asistantSettingsTable>;
export type NewAsistantSettings = InferInsertModel<typeof asistantSettingsTable>;
