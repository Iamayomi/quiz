import { response } from "@/common";

export interface ForumCategorySnapshotProps {
  id?: string;
  name: string;
  description?: string | null;
  slug: string;
}

export interface ForumCategoryProps extends ForumCategorySnapshotProps {
  created_at?: Date;
}

export type ForumCategoryResponse = ForumCategoryProps;

export interface ForumCategory {
  id: string;
  name: string;
  description?: string | null;
  slug: string;
  created_at: Date;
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

export interface DeleteForumCategory extends response<{ category_id: string }> {
  id: string;
}
