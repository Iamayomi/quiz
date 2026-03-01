export interface LeaderboardEntrySnapshotProps {
  id?: string;
  leaderboard_id: string;
  user_id: string;
  rank: number;
  xp: number;
}

export interface LeaderboardEntryProps extends LeaderboardEntrySnapshotProps {
  created_at?: Date;
}

export interface LeaderboardEntryResponse {
  id: string;
  leaderboard_id: string;
  user_id: string;
  rank: number;
  xp: number;
  created_at: Date;
}
