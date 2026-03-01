import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  AsistantAssetType,
  // AsistantKbEntryStatus,
  AsistantMessageRole,
  AsistantSessionStatus,
} from "@/common";

const UUID_EXAMPLE = "123e4567-e89b-12d3-a456-426614174000";
const DATE_EXAMPLE = "2026-02-09T15:16:33.740Z";

export class AsistantSessionResponseDto {
  @ApiProperty({ description: "Session ID", example: UUID_EXAMPLE })
  id: string;

  @ApiProperty({ description: "User ID", example: UUID_EXAMPLE })
  user_id: string;

  @ApiPropertyOptional({
    description: "Subject ID",
    example: UUID_EXAMPLE,
    nullable: true,
  })
  subject_id?: string | null;

  @ApiProperty({ description: "Session title", example: "New Chat" })
  title: string;

  @ApiProperty({
    description: "Session status",
    enum: AsistantSessionStatus,
    example: AsistantSessionStatus.ACTIVE,
  })
  status: AsistantSessionStatus;

  @ApiProperty({ description: "Model name", example: "gemini-1.5-flash" })
  model: string;

  @ApiProperty({ description: "Message count", example: 12 })
  message_count: number;

  @ApiProperty({ description: "Total tokens used", example: 1530 })
  total_tokens: number;

  @ApiPropertyOptional({
    type: String,
    format: "date-time",
    example: DATE_EXAMPLE,
  })
  last_message_at?: Date | null;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  created_at: Date;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  updated_at: Date;
}

export class AsistantMessageResponseDto {
  @ApiProperty({ description: "Message ID", example: UUID_EXAMPLE })
  id: string;

  @ApiProperty({ description: "Session ID", example: UUID_EXAMPLE })
  session_id: string;

  @ApiPropertyOptional({
    description: "User ID (null for asistant messages)",
    example: UUID_EXAMPLE,
    nullable: true,
  })
  user_id?: string | null;

  @ApiProperty({
    description: "Message role",
    enum: AsistantMessageRole,
    example: AsistantMessageRole.USER,
  })
  role: AsistantMessageRole;

  @ApiProperty({
    description: "Message content",
    example: "Here is the answer...",
  })
  content: string;

  @ApiPropertyOptional({ description: "Raw provider payload", type: Object })
  raw?: Record<string, any>;

  @ApiPropertyOptional({
    description: "Model name",
    example: "gemini-1.5-flash",
  })
  model?: string | null;

  @ApiPropertyOptional({ description: "Tokens used", example: 321 })
  tokens?: number | null;

  @ApiPropertyOptional({ description: "Latency (ms)", example: 480 })
  latency_ms?: number | null;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  created_at: Date;
}

export class AsistantAssetResponseDto {
  @ApiProperty({ description: "Asset ID", example: UUID_EXAMPLE })
  id: string;

  @ApiPropertyOptional({
    description: "Session ID",
    example: UUID_EXAMPLE,
    nullable: true,
  })
  session_id?: string | null;

  @ApiProperty({ description: "User ID", example: UUID_EXAMPLE })
  user_id: string;

  @ApiProperty({
    description: "Asset type",
    enum: AsistantAssetType,
    example: AsistantAssetType.IMAGE,
  })
  type: AsistantAssetType;

  @ApiProperty({
    description: "Asset URL",
    example: "https://cdn.example.com/assets/sample.png",
  })
  url: string;

  @ApiPropertyOptional({
    description: "MIME type",
    example: "image/png",
    nullable: true,
  })
  mime_type?: string | null;

  @ApiPropertyOptional({ description: "Size in bytes", example: 245678 })
  size_bytes?: number | null;

  @ApiPropertyOptional({
    description: "Original filename",
    example: "upload.png",
    nullable: true,
  })
  original_name?: string | null;

  @ApiPropertyOptional({
    description: "Storage provider",
    example: "cloudinary",
    nullable: true,
  })
  provider?: string | null;

  @ApiPropertyOptional({
    description: "Provider asset ID",
    example: "asistant-assets/abcd1234",
    nullable: true,
  })
  provider_id?: string | null;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  created_at: Date;
}

export class AsistantFeedbackResponseDto {
  @ApiProperty({ description: "Feedback ID", example: UUID_EXAMPLE })
  id: string;

  @ApiProperty({ description: "Message ID", example: UUID_EXAMPLE })
  message_id: string;

  @ApiProperty({ description: "User ID", example: UUID_EXAMPLE })
  user_id: string;

  @ApiProperty({ description: "Rating", example: 5 })
  rating: number;

  @ApiPropertyOptional({
    description: "Optional feedback comment",
    example: "Great explanation!",
    nullable: true,
  })
  comment?: string | null;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  created_at: Date;
}

export class AsistantSettingsResponseDto {
  @ApiProperty({ description: "Settings ID", example: UUID_EXAMPLE })
  id: string;

  @ApiProperty({ description: "User ID", example: UUID_EXAMPLE })
  user_id: string;

  @ApiProperty({ description: "Auto learn enabled", example: true })
  auto_learn: boolean;

  @ApiProperty({ description: "Collect feedback enabled", example: true })
  collect_feedback: boolean;

  @ApiProperty({ description: "Confidence threshold", example: 85 })
  confidence_threshold: number;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  created_at: Date;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  updated_at: Date;
}

export class AsistantSessionSummaryResponseDto extends AsistantSessionResponseDto {
  @ApiPropertyOptional({
    description: "Last message in session",
    type: AsistantMessageResponseDto,
    nullable: true,
  })
  last_message?: AsistantMessageResponseDto | null;
}

export class SendAsistantMessageResponseDto {
  @ApiProperty({ type: AsistantSessionResponseDto })
  session: AsistantSessionResponseDto;

  @ApiProperty({ type: AsistantMessageResponseDto })
  user_message: AsistantMessageResponseDto;

  @ApiProperty({ type: AsistantMessageResponseDto })
  asistant_message: AsistantMessageResponseDto;
}

export class GetAsistantSessionsResponseDto {
  @ApiProperty({ type: [AsistantSessionSummaryResponseDto] })
  sessions: AsistantSessionSummaryResponseDto[];

  @ApiProperty({ description: "Total sessions count", example: 42 })
  total_count: number;

  @ApiProperty({ description: "Current page", example: 1 })
  page: number;

  @ApiProperty({ description: "Page size", example: 10 })
  limit: number;

  @ApiProperty({ description: "Total pages", example: 5 })
  total_pages: number;

  @ApiProperty({ description: "Has next page", example: true })
  has_next_page: boolean;

  @ApiProperty({ description: "Has previous page", example: false })
  has_previous_page: boolean;
}

export class GetAsistantSessionMessagesResponseDto {
  @ApiProperty({ type: AsistantSessionResponseDto })
  session: AsistantSessionResponseDto;

  @ApiProperty({ type: [AsistantMessageResponseDto] })
  messages: AsistantMessageResponseDto[];

  @ApiProperty({ description: "Total messages count", example: 120 })
  total_count: number;

  @ApiProperty({ description: "Current page", example: 1 })
  page: number;

  @ApiProperty({ description: "Page size", example: 20 })
  limit: number;

  @ApiProperty({ description: "Total pages", example: 6 })
  total_pages: number;

  @ApiProperty({ description: "Has next page", example: true })
  has_next_page: boolean;

  @ApiProperty({ description: "Has previous page", example: false })
  has_previous_page: boolean;
}

export class UploadAsistantAssetResponseDto {
  @ApiProperty({ type: AsistantAssetResponseDto })
  asset: AsistantAssetResponseDto;
}

export class GetAsistantSettingsResponseDto {
  @ApiProperty({ type: AsistantSettingsResponseDto })
  settings: AsistantSettingsResponseDto;
}

export class UpdateAsistantSettingsResponseDto {
  @ApiProperty({ type: AsistantSettingsResponseDto })
  settings: AsistantSettingsResponseDto;
}

export class SubmitAsistantFeedbackResponseDto {
  @ApiProperty({ type: AsistantFeedbackResponseDto })
  feedback: AsistantFeedbackResponseDto;
}

export class AsistantDashboardSummaryResponseDto {
  @ApiProperty({ description: "Questions today", example: 34 })
  questions_today: number;

  @ApiProperty({ description: "Accuracy rate (%)", example: 92.5 })
  accuracy_rate: number;

  @ApiProperty({ description: "Knowledge base entries", example: 128 })
  knowledge_base_entries: number;

  @ApiProperty({ description: "Average response time (ms)", example: 420 })
  avg_response_time: number;
}

export class AsistantKnowledgeBaseSubjectResponseDto {
  @ApiProperty({ description: "Subject ID", example: UUID_EXAMPLE })
  id: string;

  @ApiProperty({ description: "Subject name", example: "Mathematics" })
  name: string;

  @ApiProperty({ description: "Subject slug", example: "mathematics" })
  slug: string;

  @ApiPropertyOptional({
    description: "Icon URL",
    example: "https://cdn.example.com/icons/math.svg",
    nullable: true,
  })
  icon?: string | null;

  @ApiPropertyOptional({
    description: "Description",
    example: "Mathematics knowledge base entries",
    nullable: true,
  })
  description?: string | null;

  @ApiProperty({ description: "Is active", example: true })
  is_active: boolean;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  created_at: Date;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  updated_at: Date;
}

export class AsistantKnowledgeBaseSubjectSummaryResponseDto extends AsistantKnowledgeBaseSubjectResponseDto {
  @ApiProperty({ description: "Entry count", example: 24 })
  entry_count: number;
}

export class AsistantRecentQueryResponseDto {
  @ApiProperty({ description: "Message ID", example: UUID_EXAMPLE })
  id: string;

  @ApiProperty({
    description: "Question text",
    example: "Solve x + 2 = 10",
  })
  question: string;

  @ApiPropertyOptional({
    description: "Subject name",
    example: "Mathematics",
    nullable: true,
  })
  subject?: string | null;

  @ApiProperty({ type: String, format: "date-time", example: DATE_EXAMPLE })
  created_at: Date;

  @ApiPropertyOptional({ description: "Rating", example: 5, nullable: true })
  rating?: number | null;
}

export class AsistantTopContributorResponseDto {
  @ApiProperty({ description: "User ID", example: UUID_EXAMPLE })
  user_id: string;

  @ApiProperty({ description: "Full name", example: "Ada Lovelace" })
  full_name: string;

  @ApiProperty({ description: "Total entries", example: 12 })
  total_entries: number;
}

export class AdminAsistantDashboardResponseDto {
  @ApiProperty({ type: AsistantDashboardSummaryResponseDto })
  summary: AsistantDashboardSummaryResponseDto;

  @ApiProperty({ type: [AsistantKnowledgeBaseSubjectSummaryResponseDto] })
  knowledge_base: AsistantKnowledgeBaseSubjectSummaryResponseDto[];

  @ApiProperty({ type: [AsistantRecentQueryResponseDto] })
  recent_queries: AsistantRecentQueryResponseDto[];

  @ApiProperty({ type: [AsistantTopContributorResponseDto] })
  top_contributors: AsistantTopContributorResponseDto[];
}
