export interface JoinThreadPayload {
  thread_id: string;
}

export interface JoinCategoryPayload {
  category_id: string;
}

export interface JoinPostPayload {
  post_id: string;
}

export interface TypingPayload {
  thread_id: string;
  is_typing: boolean;
  user_id?: string;
}

export interface ThreadViewedPayload {
  thread_id: string;
  viewer_id: string;
  viewed_at: Date;
}
