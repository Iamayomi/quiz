import { ApiProperty } from "@nestjs/swagger";

export class ForumPostReactionResponseDto {
  @ApiProperty({
    description: "Reaction ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Post ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  postId: string;

  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  userId: string;

  @ApiProperty({ description: "Reaction type", example: "like" })
  reaction_type: string;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;
}

export class ForumCommentReactionResponseDto {
  @ApiProperty({
    description: "Reaction ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Comment ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  commentId: string;

  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  userId: string;

  @ApiProperty({ description: "Reaction type", example: "like" })
  reaction_type: string;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;
}
