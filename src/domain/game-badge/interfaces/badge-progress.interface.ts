export interface BadgeProgressSnapshotProps {
  id?: string;
  user_id: string;
  badge_id: string;
  progress_value: number;
  completed: boolean;
}

export interface BadgeProgressProps extends BadgeProgressSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface BadgeProgressResponse {
  id: string;
  user_id: string;
  badge_id: string;
  progress_value: number;
  completed: boolean;
  created_at: Date;
  updated_at: Date;
}
