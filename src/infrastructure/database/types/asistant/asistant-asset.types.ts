import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { asistantAssetsTable } from "@/infrastructure/database/schema";

export type AsistantAsset = InferSelectModel<typeof asistantAssetsTable>;
export type NewAsistantAsset = InferInsertModel<typeof asistantAssetsTable>;
