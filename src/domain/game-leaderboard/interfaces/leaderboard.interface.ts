import { LeaderboardPeriod } from "@/common";
import { LeaderboardEntryResponse } from "./leaderboard-entry.interface";

export interface LeaderboardSnapshotProps {
  id?: string;
  period: LeaderboardPeriod;
  generated_at: Date;
}

export interface LeaderboardProps extends LeaderboardSnapshotProps {
  created_at?: Date;
}

export interface LeaderboardResponse {
  id: string;
  period: LeaderboardPeriod;
  generated_at: Date;
  created_at: Date;
}

export interface LeaderboardDetailResponse {
  leaderboard: LeaderboardResponse | null;
  entries: LeaderboardEntryResponse[];
}
