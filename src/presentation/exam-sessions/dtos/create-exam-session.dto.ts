import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class CreateExamSessionDto {
  @ApiProperty({
    description: "The ID of the exam",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  exam_id: string;

  @ApiProperty({
    description: "User ID of the exam session owner",
    example: "123e4567-e89b-12d3-a456-426614174111",
  })
  @IsUUID()
  user_id: string;
}
