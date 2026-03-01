export interface ForumThreadSnapshotProps {
  id?: string;
  category_id: string;
  author_id: string;
  title: string;
  is_locked: boolean;
  is_pinned: boolean;
}

export interface ForumThreadProps extends ForumThreadSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface ForumThreadResponse {
  id: string;
  category_id: string;
  author_id: string;
  title: string;
  is_locked: boolean;
  is_pinned: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ForumPaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
