import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { userXpTable } from "@/infrastructure/database/schema";

export type UserXp = InferSelectModel<typeof userXpTable>;
export type NewUserXp = InferInsertModel<typeof userXpTable>;
