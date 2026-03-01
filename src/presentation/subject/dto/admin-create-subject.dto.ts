import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class AdminCreateSubjectDto {
  @ApiProperty({
    description: "The name of the subject",
    example: "Mathematics",
  })
  @IsString()
  @IsNotEmpty()
  subject_name: string;
}
