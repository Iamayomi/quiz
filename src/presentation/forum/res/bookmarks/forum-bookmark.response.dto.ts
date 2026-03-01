import { ApiProperty } from "@nestjs/swagger";

export class ForumBookmarkResponseDto {
  @ApiProperty({
    description: "Bookmark ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  userId: string;

  @ApiProperty({ description: "Entity type", example: "thread" })
  entityType: string;

  @ApiProperty({
    description: "Entity ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  entityId: string;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;
}
