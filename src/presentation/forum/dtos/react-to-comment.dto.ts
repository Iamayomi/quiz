import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsUUID } from "class-validator";
import { ForumCommentReactionType } from "@/common";

export class ReactToCommentDto {
  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @ApiProperty({
    description: "Comment ID (optional when provided via URL)",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  comment_id: string;

  @ApiProperty({
    description: "Reaction type",
    enum: ForumCommentReactionType,
    example: ForumCommentReactionType.LIKE,
  })
  @IsEnum(ForumCommentReactionType)
  reaction_type: ForumCommentReactionType;
}
