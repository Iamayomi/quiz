import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class DeleteUserAnswerDto {
  @ApiProperty({
    description: "Answer ID",
    example: "123e4567-e89b-12d3-a456-426614174555",
  })
  @IsUUID()
  answer_id: string;
}
