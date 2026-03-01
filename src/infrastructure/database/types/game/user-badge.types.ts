import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { userBadgesTable } from "@/infrastructure/database/schema";

export type UserBadge = InferSelectModel<typeof userBadgesTable>;
export type NewUserBadge = InferInsertModel<typeof userBadgesTable>;
