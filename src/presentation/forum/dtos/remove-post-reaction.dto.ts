import { ApiProperty  } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class RemovePostReactionDto {
  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @ApiProperty({
    description: "Post ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  post_id: string;
}
