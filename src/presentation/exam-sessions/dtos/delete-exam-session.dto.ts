import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class DeleteExamSessionDto {
  @ApiProperty({
    description: "Session ID",
    example: "123e4567-e89b-12d3-a456-426614174222",
  })
  @IsUUID()
  session_id: string;

  @ApiProperty({
    description: "User ID (admin only)",
    example: "123e4567-e89b-12d3-a456-426614174111",
  })
  @IsUUID()
  user_id: string;
}
