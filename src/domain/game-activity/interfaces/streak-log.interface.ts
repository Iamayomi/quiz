export interface StreakLogSnapshotProps {
  id?: string;
  user_id: string;
  streak_day: number;
  activity_date: string;
}

export interface StreakLogProps extends StreakLogSnapshotProps {
  created_at?: Date;
}

export interface StreakLogResponse {
  id: string;
  user_id: string;
  streak_day: number;
  activity_date: string;
  created_at: Date;
}
