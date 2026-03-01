export const RealtimeEvent = {
  THREAD_CREATED: "forum.thread.created",
  THREAD_VIEWED: "forum.thread.viewed",
  POST_CREATED: "forum.post.created",
  COMMENT_CREATED: "forum.comment.created",
  POST_REACTION_UPDATED: "forum.post.reaction.updated",
  POST_REACTION_REMOVED: "forum.post.reaction.removed",
  COMMENT_REACTION_UPDATED: "forum.comment.reaction.updated",
  COMMENT_REACTION_REMOVED: "forum.comment.reaction.removed",
  BOOKMARK_CREATED: "forum.bookmark.created",
  BOOKMARK_REMOVED: "forum.bookmark.removed",
  REPORT_CREATED: "forum.report.created",
  REPORT_RESOLVED: "forum.report.resolved",
  TYPING: "forum.typing",
  PRESENCE: "forum.presence",
} as const;

export type RealtimeEventName =
  (typeof RealtimeEvent)[keyof typeof RealtimeEvent];

export const RealtimeSubscriberMessage = {
  JOIN_THREADS: "forum.join.threads",
  LEAVE_THREADS: "forum.leave.threads",
  JOIN_CATEGORY: "forum.join.category",
  LEAVE_CATEGORY: "forum.leave.category",
  JOIN_THREAD: "forum.join.thread",
  LEAVE_THREAD: "forum.leave.thread",
  JOIN_POST: "forum.join.post",
  LEAVE_POST: "forum.leave.post",
  TYPING: "forum.typing",
} as const;

export type RealtimeSubscriberMessageName =
  (typeof RealtimeSubscriberMessage)[keyof typeof RealtimeSubscriberMessage];

export const RealtimeRoom = {
  THREADS: "forum:threads",
  CATEGORY: (categoryId: string) => `forum:category:${categoryId}`,
  THREAD: (threadId: string) => `forum:thread:${threadId}`,
  POST: (postId: string) => `forum:post:${postId}`,
  USER: (userId: string) => `forum:user:${userId}`,
  ADMIN: "forum:admin",
} as const;
