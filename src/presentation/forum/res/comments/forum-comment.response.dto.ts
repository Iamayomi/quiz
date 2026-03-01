import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ForumCommentResponseDto {
  @ApiProperty({
    description: "Comment ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Post ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  postId: string;

  @ApiProperty({
    description: "Author ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  authorId: string;

  @ApiPropertyOptional({
    description: "Parent comment ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
    nullable: true,
  })
  parentCommentId?: string | null;

  @ApiProperty({ description: "Comment content" })
  content: string;

  @ApiProperty({ description: "Is edited" })
  isEdited: boolean;

  @ApiPropertyOptional({ type: String, format: "date-time", nullable: true })
  deletedAt?: Date | null;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;

  @ApiProperty({ type: String, format: "date-time" })
  updatedAt: Date;
}
