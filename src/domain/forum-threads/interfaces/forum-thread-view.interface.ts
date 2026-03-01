export interface ForumThreadViewSnapshotProps {
  id?: string;
  thread_id: string;
  user_id?: string | null;
  ip_address?: string | null;
}

export interface ForumThreadViewProps extends ForumThreadViewSnapshotProps {
  viewed_at?: Date;
}

export interface ForumThreadViewResponse {
  id: string;
  thread_id: string;
  user_id?: string | null;
  ip_address?: string | null;
  viewed_at: Date;
}
