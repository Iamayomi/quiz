import type {
  AsistantAssetType,
  AsistantFeedbackRating,
  AsistantKbEntryStatus,
  AsistantMessageRole,
  AsistantSessionStatus,
} from "@/common";

export interface AsistantSessionSnapshotProps {
  id?: string;
  user_id: string;
  subject_id?: string | null;
  title: string;
  status: AsistantSessionStatus;
  model: string;
  message_count?: number;
  total_tokens?: number;
  last_message_at?: Date | null;
}

export interface AsistantSessionProps extends AsistantSessionSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface AsistantSessionResponse {
  id: string;
  user_id: string;
  subject_id?: string | null;
  title: string;
  status: AsistantSessionStatus;
  model: string;
  message_count: number;
  total_tokens: number;
  last_message_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface AsistantMessageSnapshotProps {
  id?: string;
  session_id: string;
  user_id?: string | null;
  role: AsistantMessageRole;
  content: string;
  raw?: Record<string, any>;
  model?: string | null;
  tokens?: number | null;
  latency_ms?: number | null;
}

export interface AsistantMessageProps extends AsistantMessageSnapshotProps {
  created_at?: Date;
}

export interface AsistantMessageResponse {
  id: string;
  session_id: string;
  user_id?: string | null;
  role: AsistantMessageRole;
  content: string;
  raw?: Record<string, any>;
  model?: string | null;
  tokens?: number | null;
  latency_ms?: number | null;
  created_at: Date;
}

export interface AsistantAssetSnapshotProps {
  id?: string;
  session_id?: string | null;
  user_id: string;
  type: AsistantAssetType;
  url: string;
  mime_type?: string | null;
  size_bytes?: number | null;
  original_name?: string | null;
  provider?: string | null;
  provider_id?: string | null;
}

export interface AsistantAssetProps extends AsistantAssetSnapshotProps {
  created_at?: Date;
}

export interface AsistantAssetResponse {
  id: string;
  session_id?: string | null;
  user_id: string;
  type: AsistantAssetType;
  url: string;
  mime_type?: string | null;
  size_bytes?: number | null;
  original_name?: string | null;
  provider?: string | null;
  provider_id?: string | null;
  created_at: Date;
}

export interface AsistantFeedbackSnapshotProps {
  id?: string;
  message_id: string;
  user_id: string;
  rating: AsistantFeedbackRating | number;
  comment?: string | null;
}

export interface AsistantFeedbackProps extends AsistantFeedbackSnapshotProps {
  created_at?: Date;
}

export interface AsistantFeedbackResponse {
  id: string;
  message_id: string;
  user_id: string;
  rating: AsistantFeedbackRating | number;
  comment?: string | null;
  created_at: Date;
}

export interface AsistantSettingsSnapshotProps {
  id?: string;
  user_id: string;
  auto_learn: boolean;
  collect_feedback: boolean;
  confidence_threshold: number;
}

export interface AsistantSettingsProps extends AsistantSettingsSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface AsistantSettingsResponse {
  id: string;
  user_id: string;
  auto_learn: boolean;
  collect_feedback: boolean;
  confidence_threshold: number;
  created_at: Date;
  updated_at: Date;
}

export interface AsistantKbSubjectSnapshotProps {
  id?: string;
  name: string;
  slug: string;
  icon?: string | null;
  description?: string | null;
  is_active: boolean;
}

export interface AsistantKbSubjectProps extends AsistantKbSubjectSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface AsistantKbSubjectResponse {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  description?: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface AsistantKbEntrySnapshotProps {
  id?: string;
  subject_id: string;
  created_by?: string | null;
  title: string;
  content: string;
  tags?: string[];
  source?: string | null;
  status: AsistantKbEntryStatus;
}

export interface AsistantKbEntryProps extends AsistantKbEntrySnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface AsistantKbEntryResponse {
  id: string;
  subject_id: string;
  created_by?: string | null;
  title: string;
  content: string;
  tags: string[];
  source?: string | null;
  status: AsistantKbEntryStatus;
  created_at: Date;
  updated_at: Date;
}

export interface SendAsistantMessageRequest {
  user_id: string;
  session_id?: string;
  subject_id?: string | null;
  message: string;
  attachments?: string[];
  model?: string;
  temperature?: number;
}

export interface SendAsistantMessageResponse {
  session: AsistantSessionResponse;
  user_message: AsistantMessageResponse;
  asistant_message: AsistantMessageResponse;
}

export interface GetAsistantSessionsRequest {
  user_id: string;
  page?: number;
  limit?: number;
}

export interface AsistantSessionSummaryResponse extends AsistantSessionResponse {
  last_message?: AsistantMessageResponse | null;
}

export interface GetAsistantSessionsResponse {
  sessions: AsistantSessionSummaryResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
}

export interface GetAsistantSessionMessagesRequest {
  user_id: string;
  session_id: string;
  page?: number;
  limit?: number;
}

export interface GetAsistantSessionMessagesResponse {
  session: AsistantSessionResponse;
  messages: AsistantMessageResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
}

export interface UploadAsistantAssetResponse {
  asset: AsistantAssetResponse;
}

export interface UpdateAsistantSettingsRequest {
  user_id: string;
  auto_learn?: boolean;
  collect_feedback?: boolean;
  confidence_threshold?: number;
}

export interface UpdateAsistantSettingsResponse {
  settings: AsistantSettingsResponse;
}

export interface GetAsistantSettingsResponse {
  settings: AsistantSettingsResponse;
}

export interface SubmitAsistantFeedbackRequest {
  user_id: string;
  message_id: string;
  rating: number;
  comment?: string;
}

export interface SubmitAsistantFeedbackResponse {
  feedback: AsistantFeedbackResponse;
}

export interface AsistantDashboardSummary {
  questions_today: number;
  accuracy_rate: number;
  knowledge_base_entries: number;
  avg_response_time: number;
}

export interface AsistantKnowledgeBaseSubjectSummary extends AsistantKbSubjectResponse {
  entry_count: number;
}

export interface AsistantRecentQuerySummary {
  id: string;
  question: string;
  subject?: string | null;
  created_at: Date;
  rating?: number | null;
}

export interface AsistantTopContributorSummary {
  user_id: string;
  full_name: string;
  total_entries: number;
}

export interface AdminAsistantDashboardResponse {
  summary: AsistantDashboardSummary;
  knowledge_base: AsistantKnowledgeBaseSubjectSummary[];
  recent_queries: AsistantRecentQuerySummary[];
  top_contributors: AsistantTopContributorSummary[];
}
