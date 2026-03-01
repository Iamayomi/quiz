import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { asistantMessagesTable } from "@/infrastructure/database/schema";

export type AsistantMessage = InferSelectModel<typeof asistantMessagesTable>;
export type NewAsistantMessage = InferInsertModel<typeof asistantMessagesTable>;
