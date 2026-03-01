import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { leaderboardsTable } from "@/infrastructure/database/schema";

export type Leaderboard = InferSelectModel<typeof leaderboardsTable>;
export type NewLeaderboard = InferInsertModel<typeof leaderboardsTable>;
