export interface ForumPostSnapshotProps {
  id?: string;
  thread_id: string;
  author_id: string;
  parent_post_id?: string | null;
  content: string;
  tags: string[];
}

export interface ForumPostProps extends ForumPostSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface ForumPostResponse {
  id: string;
  thread_id: string;
  author_id: string;
  parent_post_id?: string | null;
  content: string;
  tags: string[];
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
