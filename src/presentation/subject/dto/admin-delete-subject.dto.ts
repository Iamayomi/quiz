import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class AdminDeleteSubjectDto {
  @ApiProperty({
    description: "The ID of the subject",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  subject_id: string;
}
