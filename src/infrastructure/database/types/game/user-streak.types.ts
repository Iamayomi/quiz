import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { userStreaksTable } from "@/infrastructure/database/schema";

export type UserStreak = InferSelectModel<typeof userStreaksTable>;
export type NewUserStreak = InferInsertModel<typeof userStreaksTable>;
