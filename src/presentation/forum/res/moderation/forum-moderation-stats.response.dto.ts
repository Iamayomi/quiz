import { ApiProperty } from "@nestjs/swagger";

export class ForumModerationStatsResponseDto {
  @ApiProperty({ description: "Posts created today", example: 12 })
  posts_today: number;

  @ApiProperty({ description: "Posts created this week", example: 80 })
  posts_this_week: number;

  @ApiProperty({
    description: "Average response time in seconds",
    example: 3600,
  })
  avg_response_time_seconds: number;

  @ApiProperty({ description: "Active moderators (last 7 days)", example: 4 })
  active_moderators: number;

  @ApiProperty({ description: "Resolved reports", example: 25 })
  resolved_reports: number;
}
