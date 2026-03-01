export interface UserStreakSnapshotProps {
    id?: string;
    user_id: string;
    current_streak: number;
    longest_streak: number;
    last_activity_date: string | null;
    is_active: boolean;
}

export interface UserStreakProps extends UserStreakSnapshotProps {
    created_at?: Date;
    updated_at?: Date;
}

export interface UserStreakResponse {
    id: string;
    user_id: string;
    current_streak: number;
    longest_streak: number;
    last_activity_date: string | null;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
