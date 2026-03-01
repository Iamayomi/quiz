import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsOptional, IsString, IsUUID } from "class-validator";

export class SubmitUserAnswerDto {
  @ApiProperty({
    description: "Session ID",
    example: "123e4567-e89b-12d3-a456-426614174222",
  })
  @IsUUID()
  session_id: string;

  @ApiProperty({
    description: "Question ID",
    example: "123e4567-e89b-12d3-a456-426614174333",
  })
  @IsUUID()
  question_id: string;

  @ApiPropertyOptional({
    description: "Selected option ID",
    example: "123e4567-e89b-12d3-a456-426614174444",
  })
  @IsOptional()
  @IsUUID()
  option_id?: string;

  @ApiPropertyOptional({
    description: "Selected option IDs (for multi-select)",
    example: ["123e4567-e89b-12d3-a456-426614174444"],
  })
  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  option_ids?: string[];

  @ApiPropertyOptional({
    description: "Answer text for short/long/boolean",
    example: "true",
  })
  @IsOptional()
  @IsString()
  answer_text?: string;
}
