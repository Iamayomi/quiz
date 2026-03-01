export interface UserXpSnapshotProps {
    id?: string;
    user_id: string;
    total_xp: number;
    level: number;
}

export interface UserXpProps extends UserXpSnapshotProps {
    created_at?: Date;
    updated_at?: Date;
}

export interface UserXpResponse {
    id: string;
    user_id: string;
    total_xp: number;
    level: number;
    created_at: Date;
    updated_at: Date;
}
