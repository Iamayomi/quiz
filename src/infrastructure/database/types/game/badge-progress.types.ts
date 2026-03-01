import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { badgeProgressTable } from "@/infrastructure/database/schema";

export type BadgeProgress = InferSelectModel<typeof badgeProgressTable>;
export type NewBadgeProgress = InferInsertModel<typeof badgeProgressTable>;
