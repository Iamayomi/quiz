export interface DailyMetricSnapshotProps {
  id?: string;
  date: string;
  active_users: number;
  xp_distributed: number;
  badges_awarded: number;
  engagement_rate: number;
}

export interface DailyMetricProps extends DailyMetricSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface DailyMetricResponse {
  id: string;
  date: string;
  active_users: number;
  xp_distributed: number;
  badges_awarded: number;
  engagement_rate: number;
  created_at: Date;
  updated_at: Date;
}
