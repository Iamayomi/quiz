import {
  ExamAudience,
  ExamBoard,
  ExamDifficulty,
  ExamPassPercentage,
  ExamStatus,
  ExamType,
} from "@/common";

export interface ExamsSnapshotProps {
  id?: string;
  title: string;
  description?: string | null;
  exam_type: ExamType;
  subject_id?: string | null;
  total_questions: number;
  duration_minutes: number;
  release_date?: Date;
  exam_tags?: string[];
  total_mark: number;
  exam_board: ExamBoard;
  exam_difficulty: ExamDifficulty;
  pass_percentage: ExamPassPercentage;
  exam_audience: ExamAudience;
  status: ExamStatus;
}

export interface ExamsProps extends ExamsSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface ExamResponse {
  id: string;
  title: string;
  description?: string | null;
  exam_type: ExamType;
  subject_id?: string | null;
  total_questions: number;
  duration_minutes: number;
  release_date?: Date;
  exam_tags?: string[];
  total_mark: number;
  exam_board: ExamBoard;
  exam_difficulty: ExamDifficulty;
  pass_percentage: ExamPassPercentage;
  exam_audience: ExamAudience;
  status: ExamStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ExamListItemResponse extends ExamResponse {
  subject_name?: string | null;
}

export interface ExamStatsResponse {
  exams_created: number;
  total_exams_created: number;
  active_exams: number;
  exams_taken: number;
  student_taken_exams: number;
  avg_completion_rate_percent: number;
}

export interface AdminGetExamsResponse {
  exams: ExamListItemResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  request?: Record<string, any>;
}

export interface ExamMutationResponse {
  exam: ExamResponse;
}

export interface ExamDeleteResponse {
  success: boolean;
}
