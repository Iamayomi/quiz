import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { challengesTable } from "@/infrastructure/database/schema";

export type Challenge = InferSelectModel<typeof challengesTable>;
export type NewChallenge = InferInsertModel<typeof challengesTable>;
