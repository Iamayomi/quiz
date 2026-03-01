import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ForumReportResponseDto {
  @ApiProperty({
    description: "Report ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Reported by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  reportedBy: string;

  @ApiProperty({
    description: "Post ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  postId: string;

  @ApiProperty({ description: "Report reason" })
  reason: string;

  @ApiProperty({ description: "Report status", example: "open" })
  status: string;

  @ApiPropertyOptional({
    description: "Resolved by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
    nullable: true,
  })
  resolvedBy?: string | null;

  @ApiPropertyOptional({ type: String, format: "date-time", nullable: true })
  resolvedAt?: Date | null;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;
}
