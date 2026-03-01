import { ForumReportStatus } from "@/common";

export interface ForumReportSnapshotProps {
  id?: string;
  reported_by: string;
  post_id: string;
  reason: string;
  status: ForumReportStatus;
  resolved_by?: string | null;
  resolved_at?: Date | null;
}

export interface ForumReportProps extends ForumReportSnapshotProps {
  created_at?: Date;
}

export interface ForumReportResponse {
  id: string;
  reported_by: string;
  post_id: string;
  reason: string;
  status: string;
  resolved_by?: string | null;
  resolved_at?: Date | null;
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
