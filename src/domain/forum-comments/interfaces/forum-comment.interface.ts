export interface ForumCommentSnapshotProps {
  id?: string;
  post_id: string;
  author_id: string;
  parent_comment_id?: string | null;
  content: string;
  is_edited: boolean;
}

export interface ForumCommentProps extends ForumCommentSnapshotProps {
  deleted_at?: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface ForumCommentResponse {
  id: string;
  post_id: string;
  author_id: string;
  parent_comment_id?: string | null;
  content: string;
  is_edited: boolean;
  deleted_at?: Date | null;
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
