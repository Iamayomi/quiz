import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { streakLogsTable } from "@/infrastructure/database/schema";

export type StreakLog = InferSelectModel<typeof streakLogsTable>;
export type NewStreakLog = InferInsertModel<typeof streakLogsTable>;
