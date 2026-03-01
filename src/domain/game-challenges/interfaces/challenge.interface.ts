export interface ChallengeSnapshotProps {
  id?: string;
  title: string;
  description?: string | null;
  start_date: string;
  end_date: string;
  xp_multiplier: number;
  badge_id?: string | null;
  is_active: boolean;
}

export interface ChallengeProps extends ChallengeSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface ChallengeResponse {
  id: string;
  title: string;
  description?: string | null;
  start_date: string;
  end_date: string;
  xp_multiplier: number;
  badge_id?: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}
