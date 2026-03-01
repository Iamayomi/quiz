import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";

export class AdminUpdateSubjectDto {
  @ApiProperty({
    description: "The ID of the subject",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  subject_id: string;

  @ApiPropertyOptional({
    description: "The new name of the subject",
    example: "Advanced Mathematics",
  })
  @IsString()
  @IsOptional()
  subject_name?: string;
}
