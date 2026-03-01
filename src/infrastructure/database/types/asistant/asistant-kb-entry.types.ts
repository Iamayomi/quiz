import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { asistantKbEntriesTable } from "@/infrastructure/database/schema";

export type AsistantKbEntry = InferSelectModel<typeof asistantKbEntriesTable>;
export type NewAsistantKbEntry = InferInsertModel<typeof asistantKbEntriesTable>;
