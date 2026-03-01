import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { badgesTable } from "@/infrastructure/database/schema";

export type Badge = InferSelectModel<typeof badgesTable>;
export type NewBadge = InferInsertModel<typeof badgesTable>;
