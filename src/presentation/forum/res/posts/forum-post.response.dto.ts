import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ForumPostResponseDto {
  @ApiProperty({
    description: "Post ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Thread ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  threadId: string;

  @ApiProperty({
    description: "Author ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  authorId: string;

  @ApiPropertyOptional({
    description: "Parent post ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
    nullable: true,
  })
  parentPostId?: string | null;

  @ApiProperty({ description: "Post content" })
  content: string;

  @ApiProperty({ description: "Post tags", type: [String] })
  tags: string[];

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;

  @ApiProperty({ type: String, format: "date-time" })
  updatedAt: Date;
}
