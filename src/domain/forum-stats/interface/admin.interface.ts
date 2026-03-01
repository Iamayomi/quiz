export interface ForumTopContributor {
  user_id: string;
  full_name: string | null;
  username: string | null;
  helpful_posts_count: number;
}

export interface ForumStatsResponse {
  total_posts: number;
  active_today: number;
  reports: number;
  total_contributions: number;
  total_categories: number;
}

export interface ForumModerationStatsResponse {
  posts_today: number;
  posts_this_week: number;
  avg_response_time_seconds: number;
  active_moderators: number;
  resolved_reports: number;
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
