export interface UserBadgeSnapshotProps {
  id?: string;
  user_id: string;
  badge_id: string;
  earned_at: Date;
}

export interface UserBadgeProps extends UserBadgeSnapshotProps {
  created_at?: Date;
}

export interface UserBadgeResponse {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: Date;
  created_at: Date;
}
