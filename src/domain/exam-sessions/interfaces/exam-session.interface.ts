import type { ExamSessionStatus } from "@/common";

export interface ExamSessionProgress {
  answered?: number;
  total?: number;
  [key: string]: any;
}

export interface ExamSessionSnapshotProps {
  id?: string;
  user_id: string;
  exam_id?: string | null;
  started_at: Date;
  finished_at?: Date | null;
  duration_seconds: number;
  status: ExamSessionStatus;
  score?: number | null;
  progress: ExamSessionProgress;
}

export interface ExamSessionProps extends ExamSessionSnapshotProps {
  created_at?: Date;
}

export interface ExamSessionResponse {
  id: string;
  user_id: string;
  exam_id?: string | null;
  started_at: Date;
  finished_at?: Date | null;
  duration_seconds: number;
  status: ExamSessionStatus;
  score?: number | null;
  progress: ExamSessionProgress;
  created_at: Date;
}

export interface ExamSessionSummary {
  answered: number;
  correct: number;
  incorrect: number;
  ungraded: number;
  total?: number;
  score?: number;
}

export interface ExamSessionSummaryResponse {
  session: ExamSessionResponse;
  summary: ExamSessionSummary;
}

export interface ExamSessionListResponse {
  sessions: ExamSessionResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  request?: Record<string, any>;
}

export interface DeleteExamSessionResponse {
  success: boolean;
  deleted_at?: Date;
}
