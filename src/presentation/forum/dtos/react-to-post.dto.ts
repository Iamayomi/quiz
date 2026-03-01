import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsUUID } from "class-validator";
import { ForumPostReactionType } from "@/common";

export class ReactToPostDto {
  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @ApiProperty({
    description: "Post ID (optional when provided via URL)",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  post_id: string;

  @ApiProperty({
    description: "Reaction type",
    enum: ForumPostReactionType,
    example: ForumPostReactionType.LIKE,
  })
  @IsEnum(ForumPostReactionType)
  reaction_type: ForumPostReactionType;
}
