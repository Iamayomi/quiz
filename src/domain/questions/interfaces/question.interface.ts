import type { QuestionType } from "@/common";

export interface QuestionContent {
  text: string;
  images?: string[];
  answer?: string | string[] | boolean | number;
  explanation?: string;
  hint?: string;
}

export interface QuestionMeta {
  tags?: string[];
  time_estimate?: number;
  attachments?: string[];
  hints?: string[];
  [key: string]: any;
}

export interface QuestionOptionContent {
  text?: string;
  image?: string;
  [key: string]: any;
}

export interface QuestionSnapshotProps {
  id?: string;
  exam_id?: string | null;
  subject_id?: string | null;
  content: QuestionContent;
  question_type: QuestionType;
  meta?: QuestionMeta;
}

export interface QuestionProps extends QuestionSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface QuestionResponse {
  id: string;
  exam_id?: string | null;
  subject_id?: string | null;
  content: QuestionContent;
  question_type: QuestionType;
  meta?: QuestionMeta;
  created_at: Date;
  updated_at: Date;
}

export interface QuestionOptionSnapshotProps {
  id?: string;
  question_id: string;
  content: QuestionOptionContent;
  is_correct: boolean;
}

export interface QuestionOptionProps extends QuestionOptionSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface QuestionOptionResponse {
  id: string;
  question_id: string;
  content: QuestionOptionContent;
  is_correct: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface QuestionWithOptionsResponse extends QuestionResponse {
  options: QuestionOptionResponse[];
  exam_title?: string | null;
  subject_name?: string | null;
}

export interface QuestionsListResponse {
  questions: QuestionWithOptionsResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  request?: Record<string, any>;
}

export interface DeleteQuestionResponse {
  success: boolean;
}
