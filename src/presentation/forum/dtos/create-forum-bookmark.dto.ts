import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsUUID } from "class-validator";
import { ForumBookmarkEntityType } from "@/common";

export class CreateForumBookmarkDto {
  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @ApiProperty({
    description: "Entity type",
    enum: ForumBookmarkEntityType,
    example: ForumBookmarkEntityType.THREAD,
  })
  @IsEnum(ForumBookmarkEntityType)
  entity_type: ForumBookmarkEntityType;

  @ApiProperty({
    description: "Entity ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  entity_id: string;
}
