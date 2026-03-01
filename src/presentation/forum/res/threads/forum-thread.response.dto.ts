import { ApiProperty } from "@nestjs/swagger";

export class ForumThreadResponseDto {
  @ApiProperty({
    description: "Thread ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Category ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  categoryId: string;

  @ApiProperty({
    description: "Author ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  authorId: string;

  @ApiProperty({ description: "Thread title", example: "How to study math" })
  title: string;

  @ApiProperty({ description: "Is locked" })
  isLocked: boolean;

  @ApiProperty({ description: "Is pinned" })
  isPinned: boolean;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;

  @ApiProperty({ type: String, format: "date-time" })
  updatedAt: Date;
}
