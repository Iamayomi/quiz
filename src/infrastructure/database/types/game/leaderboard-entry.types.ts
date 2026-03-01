import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { leaderboardEntriesTable } from "@/infrastructure/database/schema";

export type LeaderboardEntry = InferSelectModel<typeof leaderboardEntriesTable>;
export type NewLeaderboardEntry = InferInsertModel<typeof leaderboardEntriesTable>;
