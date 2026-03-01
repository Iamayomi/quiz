export interface UserAnswerSnapshotProps {
  id?: string;
  session_id: string;
  question_id: string;
  option_id?: string | null;
  answer_text?: string | null;
  is_correct?: boolean | null;
  answered_at: Date;
}

export interface UserAnswerProps extends UserAnswerSnapshotProps {}

export interface UserAnswerResponse {
  id: string;
  session_id: string;
  question_id: string;
  option_id?: string | null;
  answer_text?: string | null;
  is_correct?: boolean | null;
  answered_at: Date;
}

export interface UserAnswerListResponse {
  answers: UserAnswerResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  request?: Record<string, any>;
}

export interface SubmitUserAnswerResponse {
  answers: UserAnswerResponse[];
  progress: {
    answered: number;
    total: number;
  };
}

export interface DeleteUserAnswerResponse {
  success: boolean;
  deleted_at: Date;
}
