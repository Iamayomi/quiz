/* eslint-disable @typescript-eslint/no-empty-object-type */
import { ForumBookmarkEntityType, response } from "@/common";

export interface ForumBookmarkSnapshotProps {
  id?: string;
  user_id: string;
  entity_type: ForumBookmarkEntityType;
  entity_id: string;
}

export interface ForumBookmarkProps extends ForumBookmarkSnapshotProps {
  created_at?: Date;
}

export interface ForumBookmarkResponse {
  id: string;
  userId: string;
  entityType: ForumBookmarkEntityType;
  entityId: string;
  createdAt: Date;
}

export interface ForumBookmarkRes extends response<ForumBookmarkResponse> {
  // ForumBookmarkResponse: ForumBookmarkResponse;
  id: string;
  userId: string;
  entityType: ForumBookmarkEntityType;
  entityId: string;
  createdAt: Date;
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
